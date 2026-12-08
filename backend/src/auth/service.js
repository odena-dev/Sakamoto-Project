import User from '../models/User.js';
import { HttpError } from '../middleware/errors.js';
import { hashPassword, checkPassword, randomToken, tokenHash } from './security.js';

// Raw verification tokens exist only while constructing a delivery link, never in storage/logs/responses.
export function createAuthService({ users = User, verifyGoogle, origin, deliverVerification = async () => ({ status: 'disabled' }) }) {
  let dummyHash;
  async function verification(user) {
    const token = randomToken();
    await users.updateOne({ _id: user._id }, { $set: {
      verificationTokenHash: tokenHash(token), verificationExpiresAt: new Date(Date.now() + 60 * 60 * 1000),
    } });
    try {
      return await deliverVerification({ email: user.email, link: `${origin}/verify-email#token=${token}` });
    } catch {
      return { status: 'failed' };
    }
  }
  return {
    async register({ name, email, password }) {
      const passwordHash = await hashPassword(password);
      const user = await users.create({ name: name.trim(), email: email.trim().toLowerCase(), passwordHash, role: 'consumer' });
      const delivery = await verification(user);
      return { user, delivery };
    },
    async login({ email, password }) {
      const user = await users.findOne({ email: email.trim().toLowerCase() }).select('+passwordHash');
      const fallbackHash = await (dummyHash ??= hashPassword('Dummy-Unused-Password-123!'));
      const valid = await checkPassword(password, user?.passwordHash || fallbackHash);
      if (!user?.passwordHash || !valid) throw new HttpError(401, 'INVALID_CREDENTIALS', 'Email or password is incorrect.');
      return user;
    },
    async google(credential) {
      const identity = await verifyGoogle(credential);
      const known = await users.findOne({ googleSubject: identity.subject });
      if (known) {
        if (known.email !== identity.email) throw new HttpError(409, 'IDENTITY_CHANGED', 'Your Google email changed. Account review is required.');
        return known;
      }
      if (await users.findOne({ email: identity.email })) throw new HttpError(409, 'ACCOUNT_EXISTS', 'Use your existing sign-in method. Accounts are not automatically linked.');
      try {
        const user = await users.create({ name: identity.name, email: identity.email, googleSubject: identity.subject, role: 'consumer', ...(identity.emailVerified ? { emailVerifiedAt: new Date() } : {}) });
        if (!identity.emailVerified) await verification(user);
        return user;
      } catch (error) {
        if (error.code === 11000) throw new HttpError(409, 'ACCOUNT_EXISTS', 'Use your existing sign-in method.');
        throw error;
      }
    },
    async verifyEmail(token) {
      if (!/^[a-f0-9]{64}$/.test(token)) throw new HttpError(400, 'VERIFICATION_INVALID', 'Verification link is invalid or expired.');
      const user = await users.findOneAndUpdate({ verificationTokenHash: tokenHash(token), verificationExpiresAt: { $gt: new Date() } }, {
        $set: { emailVerifiedAt: new Date() }, $unset: { verificationTokenHash: '', verificationExpiresAt: '' },
      }, { new: true, runValidators: true });
      if (!user) throw new HttpError(400, 'VERIFICATION_INVALID', 'Verification link is invalid or expired.');
      return user;
    },
    verification,
  };
}
