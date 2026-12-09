import jwt from 'jsonwebtoken';
import { Admin } from '../models/content.js';
export const cookieOptions = () => ({
  httpOnly: true,
  sameSite: 'strict',
  secure: process.env.NODE_ENV === 'production',
  path: '/',
});
export async function auth(req, res, next) {
  try {
    const payload = jwt.verify(req.cookies.session, process.env.JWT_SECRET, {
      algorithms: ['HS256'],
    });
    if (!(await Admin.exists({ _id: payload.sub }))) return res.sendStatus(401);
    next();
  } catch {
    return res.sendStatus(401);
  }
}
