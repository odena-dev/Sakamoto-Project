import User from '../models/User.js';
import Session from '../models/Session.js';
import AuthRateLimit from '../models/AuthRateLimit.js';
import { HttpError } from '../middleware/errors.js';

export function authIndexGuard({ users: Users = User, sessions: Sessions = Session, limits: Limits = AuthRateLimit } = {}) {
  let ready;
  return async () => {
    ready ??= (async () => {
      const users = await Users.collection.listIndexes().toArray();
      const sessions = await Sessions.collection.listIndexes().toArray();
      const limits = await Limits.collection.listIndexes().toArray();
      const unique = (indexes, key) => indexes.some(index => index.unique && Object.keys(index.key).length === 1 && index.key[key] === 1);
      if (!unique(users, 'email') || !unique(users, 'googleSubject') || !unique(sessions, 'tokenHash') ||
          !sessions.some(index => index.key.expiresAt === 1 && index.expireAfterSeconds === 0) ||
          !limits.some(index => index.key.expiresAt === 1 && index.expireAfterSeconds === 0)) throw new Error('Missing index');
    })().catch(() => { ready = undefined; throw new HttpError(503, 'AUTH_NOT_READY', 'Authentication indexes require maintenance setup.'); });
    return ready;
  };
}
