import User from '../models/User.js';
import Session from '../models/Session.js';
import { HttpError } from '../middleware/errors.js';
import { tokenHash, randomToken, readCookie, cookieSettings } from './security.js';

export const SESSION_DURATION_MS = 7 * 24 * 60 * 60 * 1000;
export async function issueSession(user, res, config, sessions = Session) {
  const token = randomToken();
  const expiresAt = new Date(Date.now() + SESSION_DURATION_MS);
  await sessions.create({ user: user._id, tokenHash: tokenHash(token), expiresAt });
  const { sessionName, options } = cookieSettings(config);
  res.cookie(sessionName, token, { ...options, expires: expiresAt });
}

export function requireSession(config, { users = User, sessions = Session } = {}) {
  return async (req, res, next) => {
    const token = readCookie(req, cookieSettings(config).sessionName);
    if (!token || !/^[a-f0-9]{64}$/.test(token)) throw new HttpError(401, 'UNAUTHENTICATED', 'Please sign in.');
    const session = await sessions.findOne({ tokenHash: tokenHash(token), expiresAt: { $gt: new Date() } });
    if (!session) throw new HttpError(401, 'UNAUTHENTICATED', 'Your session has expired. Please sign in.');
    const user = await users.findById(session.user);
    if (!user) throw new HttpError(401, 'UNAUTHENTICATED', 'Please sign in.');
    req.user = user;
    req.sessionTokenHash = tokenHash(token);
    next();
  };
}

export async function revokeSession(req, res, config, sessions = Session) {
  const { sessionName, options } = cookieSettings(config);
  const token = readCookie(req, sessionName);
  if (token && /^[a-f0-9]{64}$/.test(token)) await sessions.deleteOne({ tokenHash: tokenHash(token) });
  res.clearCookie(sessionName, options);
}

export function requireAdmin(req, res, next) {
  if (req.user?.role !== 'admin') return next(new HttpError(403, 'FORBIDDEN', 'Administrator access required.'));
  next();
}
export function requireVerifiedEmail(req, res, next) {
  if (!req.user?.emailVerifiedAt) return next(new HttpError(403, 'EMAIL_UNVERIFIED', 'Verify your email before checkout.'));
  next();
}
