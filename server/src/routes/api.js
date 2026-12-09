import { randomUUID } from 'node:crypto';
import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { rateLimit } from 'express-rate-limit';
import { z } from 'zod';
import multer from 'multer';
import { v2 as cloudinary } from 'cloudinary';
import { Content, Admin, categories } from '../models/content.js';
import { auth, cookieOptions } from '../middleware/auth.js';
export const router = express.Router();
export const schema = z.object({
  category: z.enum(categories),
  title: z.string().trim().min(1).max(200),
  body: z.string().max(20000).default(''),
  semester: z.number().int().min(1).max(8).optional(),
  published: z.boolean().default(false),
});
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024, files: 1 },
});
router.get('/health', (req, res) => res.json({ ok: true }));
router.get('/content', async (req, res) => {
  const filter = { published: true };
  if (categories.includes(req.query.category)) filter.category = req.query.category;
  res.json(await Content.find(filter).sort({ createdAt: -1 }).limit(500).select('-mediaId').lean());
});
router.post('/login', rateLimit({ windowMs: 900000, limit: 10 }), async (req, res) => {
  const { email, password } = z
    .object({ email: z.string().email(), password: z.string().max(128) })
    .parse(req.body);
  const admin = await Admin.findOne({ email: email.toLowerCase() });
  if (!admin || !(await bcrypt.compare(password, admin.passwordHash)))
    return res.status(401).json({ error: 'Invalid credentials' });
  res
    .cookie(
      'session',
      jwt.sign({ sub: admin.id }, process.env.JWT_SECRET, { algorithm: 'HS256', expiresIn: '8h' }),
      { ...cookieOptions(), maxAge: 28800000 },
    )
    .json({ ok: true });
});
router.post('/logout', (req, res) =>
  res.clearCookie('session', cookieOptions()).json({ ok: true }),
);
router.get('/admin/session', auth, (req, res) => res.json({ ok: true }));
router.get('/admin/content', auth, async (req, res) =>
  res.json(await Content.find().sort({ createdAt: -1 }).limit(1000).lean()),
);
router.post('/admin/content', auth, async (req, res) =>
  res.status(201).json(await Content.create(schema.parse(req.body))),
);
router.put('/admin/content/:id', auth, async (req, res) => {
  const item = await Content.findByIdAndUpdate(
    req.params.id,
    { $set: schema.parse(req.body) },
    { new: true, runValidators: true },
  );
  res.status(item ? 200 : 404).json(item);
});
router.delete('/admin/content/:id', auth, async (req, res) => {
  const item = await Content.findById(req.params.id);
  if (!item) return res.sendStatus(404);
  if (item.mediaId)
    await cloudinary.uploader.destroy(item.mediaId, { resource_type: item.mediaType });
  await item.deleteOne();
  res.json({ ok: true });
});
router.post('/admin/content/:id/media', auth, upload.single('file'), async (req, res) => {
  const item = await Content.findById(req.params.id);
  if (!item) return res.sendStatus(404);
  const b = req.file?.buffer;
  if (!b) return res.status(400).json({ error: 'Choose a file' });
  const pdf = b.subarray(0, 5).toString() === '%PDF-';
  const jpg = b[0] === 255 && b[1] === 216 && b[2] === 255;
  const png = b.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
  if (!pdf && !jpg && !png)
    return res.status(400).json({ error: 'Only PDF, JPEG and PNG are supported' });
  if (!process.env.CLOUDINARY_CLOUD_NAME)
    return res.status(503).json({ error: 'Media storage not configured' });
  const type = pdf ? 'raw' : 'image';
  const result = await new Promise((resolve, reject) => {
    cloudinary.uploader
      .upload_stream(
        {
          resource_type: type,
          folder: 'iiitr-science',
          ...(pdf ? { public_id: randomUUID() + '.pdf' } : {}),
        },
        (err, data) => (err ? reject(err) : resolve(data)),
      )
      .end(b);
  });
  const old = { id: item.mediaId, type: item.mediaType };
  item.mediaUrl = result.secure_url;
  item.mediaId = result.public_id;
  item.mediaType = type;
  await item.save();
  if (old.id)
    await cloudinary.uploader.destroy(old.id, { resource_type: old.type }).catch(() => {});
  res.json(item);
});
