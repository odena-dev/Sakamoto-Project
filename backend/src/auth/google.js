import { OAuth2Client } from 'google-auth-library';
import { HttpError } from '../middleware/errors.js';

export function createGoogleVerifier(clientId, client = new OAuth2Client(clientId)) {
  return async credential => {
    if (!clientId) throw new HttpError(503, 'GOOGLE_UNAVAILABLE', 'Google sign-in is not configured.');
    try {
      // Official library checks the certificate signature, audience, issuer and expiry.
      const ticket = await client.verifyIdToken({ idToken: credential, audience: clientId });
      const payload = ticket.getPayload();
      if (!payload || !payload.sub || !payload.email || payload.email_verified !== true ||
          !['accounts.google.com', 'https://accounts.google.com'].includes(payload.iss) ||
          payload.aud !== clientId || payload.exp * 1000 <= Date.now()) throw new Error('Invalid identity');
      return {
        subject: payload.sub,
        email: payload.email.trim().toLowerCase(),
        name: payload.name || payload.email.split('@')[0],
        // Google is not authoritative for arbitrary third-party email domains.
        emailVerified: payload.email.endsWith('@gmail.com') || Boolean(payload.hd),
      };
    } catch {
      throw new HttpError(401, 'GOOGLE_INVALID', 'Google sign-in could not be verified.');
    }
  };
}
