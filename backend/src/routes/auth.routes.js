import {verificationQueue} from '../services/email-worker.js';
import {verificationDelivery} from '../services/brevo.js';
import { authIndexGuard } from '../auth/indexes.js';
import { Router } from 'express';
import { createAuthService } from '../auth/service.js';
import { createGoogleVerifier } from '../auth/google.js';
import { authRateLimit } from '../auth/rateLimit.js';
import { randomToken, cookieSettings, protectMutation, validFields, publicUser } from '../auth/security.js';
import { requireSession, issueSession, revokeSession } from '../auth/sessions.js';
import User from '../models/User.js';

export function createAuthRouter({ config, connect, service, limiter = authRateLimit(), sessionGuard, sessionIssuer = issueSession, sessionRevoker = revokeSession, users = User, indexGuard = authIndexGuard() }) {
  config = { ...config, appOrigins: config.appOrigins ?? ['http://localhost:5173', 'http://127.0.0.1:5173'] };
  const router = Router();
  const auth = service ?? createAuthService({ verifyGoogle: createGoogleVerifier(config.googleClientId), origin: config.appOrigins[0], deliverVerification: verificationDelivery(config), queueVerification: verificationQueue(config) });
  const guard = sessionGuard ?? requireSession(config);
  router.use((req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });
  router.get('/auth/csrf', (req, res) => {
    const token = randomToken();
    const { csrfName, options } = cookieSettings(config);
    res.cookie(csrfName, token, { ...options, maxAge: 60 * 60 * 1000 });
    res.json({ csrfToken: token });
  });
  router.use(async (req, res, next) => { await connect(config); await indexGuard(); next(); });
  router.use((req, res, next) => ['POST','PATCH','PUT','DELETE'].includes(req.method) ? protectMutation(config)(req,res,next) : next());
  router.post('/auth/register', limiter, async (req, res) => {
    validFields(req.body, ['name','email','password'], ['name','email','password']);
    const result = await auth.register(req.body);
    await sessionRevoker(req, res, config);
    await sessionIssuer(result.user, res, config);
    res.status(201).json({ user: publicUser(result.user), verificationRequired: true, verificationDelivery: result.delivery.status });
  });
  router.post('/auth/login', limiter, async (req, res) => {
    validFields(req.body, ['email','password'], ['email','password']);
    const user = await auth.login(req.body);
    await sessionRevoker(req, res, config);
    await sessionIssuer(user, res, config);
    res.json({ user: publicUser(user) });
  });
  router.post('/auth/google', limiter, async (req, res) => {
    validFields(req.body, ['credential'], ['credential']);
    const user = await auth.google(req.body.credential);
    await sessionRevoker(req, res, config);
    await sessionIssuer(user, res, config);
    res.json({ user: publicUser(user) });
  });
  router.post('/auth/logout', async (req, res) => { await sessionRevoker(req, res, config); res.sendStatus(204); });
  router.post('/auth/verify-email', limiter, async (req, res) => {
    validFields(req.body, ['token'], ['token']);
    await auth.verifyEmail(req.body.token);
    res.json({ verified: true });
  });
  router.post('/auth/resend-verification', guard, limiter, async (req, res) => {
    const delivery = req.user.emailVerifiedAt ? { status: 'already_verified' } : await auth.verification(req.user);
    res.json({ verificationDelivery: delivery.status });
  });
  router.get('/me', guard, (req, res) => res.json({ user: publicUser(req.user) }));
  router.patch('/me', guard, async (req, res) => {
    validFields(req.body, ['name','phone']);
    const changes = Object.fromEntries(Object.entries(req.body).map(([key,value]) => [key,value.trim()]));
    const user = await users.findByIdAndUpdate(req.user._id, { $set: changes }, { returnDocument: 'after', runValidators: true });
    res.json({ user: publicUser(user) });
  });
  return router;
}
