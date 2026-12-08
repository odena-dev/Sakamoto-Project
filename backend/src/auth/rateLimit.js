import AuthRateLimit from '../models/AuthRateLimit.js';
import { tokenHash } from './security.js';
import { HttpError } from '../middleware/errors.js';

// Atomic database counters are shared across serverless instances; TTL only cleans old buckets.
export function authRateLimit(Model = AuthRateLimit) {
  return async (req, res, next) => {
    const windowMs = 15 * 60 * 1000;
    const bucket = Math.floor(Date.now() / windowMs);
    const keys = [`ip:${req.ip}`];
    if (typeof req.body?.email === 'string') keys.push(`email:${req.body.email.trim().toLowerCase()}`);
    for (const key of keys) {
      const _id = tokenHash(`${bucket}:${key}`);
      let counter;
      try {
        counter = await Model.findOneAndUpdate({ _id }, {
          $inc: { count: 1 }, $setOnInsert: { expiresAt: new Date((bucket + 2) * windowMs) },
        }, { upsert: true, new: true });
      } catch (error) {
        if (error.code !== 11000) throw error;
        counter = await Model.findOneAndUpdate({ _id }, { $inc: { count: 1 } }, { new: true });
      }
      if (!counter || counter.count > 30) {
        res.set('Retry-After', String(Math.ceil(((bucket + 1) * windowMs - Date.now()) / 1000)));
        throw new HttpError(429, 'RATE_LIMITED', 'Too many authentication attempts. Try again later.');
      }
    }
    next();
  };
}
