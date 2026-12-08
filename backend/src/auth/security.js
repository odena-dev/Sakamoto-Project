import bcrypt from 'bcryptjs';
import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';
import { HttpError } from '../middleware/errors.js';

export const tokenHash = value => createHash('sha256').update(value).digest('hex');
export const randomToken = () => randomBytes(32).toString('hex');
export function equalTokens(a, b) {
  return typeof a === 'string' && typeof b === 'string' && /^[a-f0-9]{64}$/.test(a) && /^[a-f0-9]{64}$/.test(b) && timingSafeEqual(Buffer.from(a), Buffer.from(b));
}
export function validatePassword(password) {
  if (typeof password !== 'string' || password.length < 12 || Buffer.byteLength(password, 'utf8') > 72) {
    throw new HttpError(400, 'VALIDATION_ERROR', 'Use a password of at least 12 characters and at most 72 UTF-8 bytes.');
  }
}
export async function hashPassword(password) {
  validatePassword(password);
  return bcrypt.hash(password, 12);
}
export async function checkPassword(password, hash) {
  if (typeof password !== 'string' || Buffer.byteLength(password, 'utf8') > 72) return false;
  return bcrypt.compare(password, hash);
}
export function readCookie(req, name) {
  const values = (req.headers.cookie ?? '').split(';').map(part => part.trim()).filter(part => part.startsWith(`${name}=`));
  // Duplicate security cookies are ambiguous; fail closed.
  return values.length === 1 ? values[0].slice(name.length + 1) : undefined;
}
export function cookieSettings(config) {
  const secure = config.nodeEnv === 'production';
  return {
    sessionName: secure ? '__Host-sakamoto_session' : 'sakamoto_session',
    csrfName: secure ? '__Host-sakamoto_csrf' : 'sakamoto_csrf',
    options: { httpOnly: true, secure, sameSite: 'lax', path: '/' },
  };
}
export function protectMutation(config) {
  const { csrfName } = cookieSettings(config);
  return (req, res, next) => {
    if (!config.appOrigins.includes(req.get('Origin')) || !equalTokens(req.get('X-CSRF-Token'), readCookie(req, csrfName))) {
      return next(new HttpError(403, 'CSRF_FAILED', 'Request origin or CSRF token is invalid.'));
    }
    next();
  };
}
export function publicUser(user) {
  return { id: String(user._id), name: user.name, email: user.email, phone: user.phone ?? '', role: user.role, emailVerified: Boolean(user.emailVerifiedAt) };
}
export function validFields(body, allowed, required = []) {
  if (!body || Array.isArray(body) || typeof body !== 'object' || Object.keys(body).some(key => !allowed.includes(key)) || required.some(key => typeof body[key] !== 'string' || !body[key].trim())) {
    throw new HttpError(400, 'VALIDATION_ERROR', 'Request fields are invalid.');
  }
  for (const [key, value] of Object.entries(body)) if (typeof value !== 'string' || value.length > 4096) throw new HttpError(400, 'VALIDATION_ERROR', 'Request fields are invalid.');
  if (body.email && (body.email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email.trim()))) throw new HttpError(400, 'VALIDATION_ERROR', 'Email address is invalid.');
  if (body.name && body.name.trim().length > 100) throw new HttpError(400, 'VALIDATION_ERROR', 'Name is too long.');
  if (body.phone && !/^[+0-9 ()-]{7,30}$/.test(body.phone)) throw new HttpError(400, 'VALIDATION_ERROR', 'Phone number is invalid.');
}
