import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { Admin } from '../src/models/content.js';
import { z } from 'zod';
const email = z.string().email().parse(process.env.ADMIN_EMAIL).toLowerCase();
const password = z.string().min(12).max(72).parse(process.env.ADMIN_PASSWORD);
await mongoose.connect(process.env.MONGODB_URI);
try {
  await Admin.create({ email, passwordHash: await bcrypt.hash(password, 12) });
  console.log('Administrator created');
} finally {
  await mongoose.disconnect();
}
