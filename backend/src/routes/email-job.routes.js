import { equalTokens, tokenHash } from '../auth/security.js';
import { HttpError } from '../middleware/errors.js';
import { drainEmailQueue } from '../services/email-worker.js';

export function createEmailJob({ config, connect, drain = drainEmailQueue }) {
  const expected = config.cronSecret && tokenHash(`Bearer ${config.cronSecret}`);
  return async (req, res) => {
    res.set('Cache-Control', 'no-store');
    const authorization = req.get('Authorization');
    if (!expected || !authorization || !equalTokens(tokenHash(authorization), expected)) {
      throw new HttpError(401, 'UNAUTHORIZED_JOB', 'Scheduled job authorization required.');
    }
    if (config.emailEnabled) {
      await connect(config);
      await drain(config);
    }
    res.sendStatus(204);
  };
}
