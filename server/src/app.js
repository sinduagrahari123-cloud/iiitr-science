import express from 'express';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { rateLimit } from 'express-rate-limit';
import { resolve } from 'node:path';
import { existsSync } from 'node:fs';
import { router } from './routes/api.js';
export const app = express();
app.set('trust proxy', 1);
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        imgSrc: ["'self'", 'data:', 'https://res.cloudinary.com'],
        styleSrc: ["'self'", "'unsafe-inline'"],
        scriptSrc: ["'self'"],
        connectSrc: ["'self'"],
      },
    },
  }),
);
app.use(express.json({ limit: '100kb' }), cookieParser());
app.use(
  '/api',
  rateLimit({ windowMs: 60000, limit: 180 }),
  (req, res, next) => {
    if (
      !['GET', 'HEAD', 'OPTIONS'].includes(req.method) &&
      req.get('origin') !== process.env.CLIENT_ORIGIN
    )
      return res.status(403).json({ error: 'Origin not allowed' });
    next();
  },
  router,
);
app.use('/api', (req, res) => res.status(404).json({ error: 'Not found' }));
const dist = resolve(import.meta.dirname, '../../client/dist');
if (existsSync(dist)) {
  app.use(express.static(dist));
  app.get('/{*path}', (req, res) => res.sendFile(resolve(dist, 'index.html')));
}
app.use((err, req, res, next) => {
  const status =
    err.name === 'ZodError' || err.name === 'CastError' || err.name === 'MulterError' ? 400 : 500;
  res.status(status).json({ error: status === 400 ? 'Invalid input or file' : 'Request failed' });
});
