import assert from 'node:assert/strict';
import { once } from 'node:events';
import { createHmac } from 'node:crypto';
import { createServer, request } from 'node:http';
import test from 'node:test';
import { createApp } from '../src/app.js';
import { validateEnv } from '../src/config/env.js';
import { cookieSettings } from '../src/auth/security.js';

const frontend = 'https://shop.example.test';
const cronSecret = 'fixture-only-scheduler-secret';
const paystackKey = 'sk_test_fixture';
const config = validateEnv({
  NODE_ENV: 'production', APP_ORIGINS: frontend,
  MONGODB_URI: 'mongodb://fixture', MONGODB_DB_NAME: 'fixture',
  CRON_SECRET: cronSecret, PAYSTACK_SECRET_KEY: paystackKey,
});

async function serve(t, server) {
  t.after(() => new Promise(resolve => server.close(resolve)));
  await once(server, 'listening');
  return `http://127.0.0.1:${server.address().port}`;
}

test('Vercel production requires explicit HTTPS origins and cannot inherit development cookies', async t => {
  const env = {
    VERCEL_ENV: 'production', NODE_ENV: 'development',
    MONGODB_URI: 'mongodb://fixture', MONGODB_DB_NAME: 'fixture',
  };
  const store = 'https://sakomoto-project-niit.vercel.app';
  const local = 'http://localhost:5173';
  const deployed = validateEnv({ ...env, APP_ORIGINS: store });
  assert.deepEqual(deployed.appOrigins, [store]);
  assert.throws(() => validateEnv({ ...env, NODE_ENV: undefined }), /APP_ORIGINS/);
  assert.throws(() => validateEnv({ ...env, APP_ORIGINS: local + ', ' + frontend }), /HTTPS/);
  assert.deepEqual(validateEnv({ ...env, APP_ORIGINS: store + ', ' + frontend }).appOrigins, [store, frontend]);
  assert.throws(() => validateEnv({ ...env, APP_ORIGINS: 'http://example.test' }), /HTTPS/);
  assert.throws(() => validateEnv({ ...env, VERCEL_ENV: 'preview' }), /APP_ORIGINS/);
  assert.equal(cookieSettings(deployed).sessionName, '__Host-sakamoto_session');
  assert.ok(validateEnv({}).appOrigins.includes(local));

  const url = await serve(t, createApp({
    config: deployed, connect: async () => {}, authOptions: { indexGuard: async () => {} },
  }).listen(0, '127.0.0.1'));
  const response = await fetch(url + '/api/auth/csrf');
  const cookie = response.headers.get('set-cookie');
  assert.match(cookie, /^__Host-sakamoto_csrf=.*; HttpOnly; Secure; SameSite=Lax/);
  const { csrfToken } = await response.json();
  const logout = Origin => fetch(url + '/api/auth/logout', {
    method: 'POST', headers: { Cookie: cookie.split(';')[0], 'X-CSRF-Token': csrfToken, Origin },
  });
  assert.equal((await logout(local)).status, 403);
  assert.equal((await logout(store + '.example.test')).status, 403);
  assert.equal((await logout(store)).status, 204);
});

test('deployment configuration requires complete production mail settings when enabled', () => {
  const env = {
    NODE_ENV: 'production', APP_ORIGINS: frontend,
    MONGODB_URI: 'mongodb://fixture', MONGODB_DB_NAME: 'fixture',
    EMAIL_DELIVERY_ENABLED: 'true',
  };
  assert.throws(() => validateEnv(env), /Production email delivery requires/);
  assert.throws(() => validateEnv({ ...env, CRON_SECRET: 'weak' }), /URL-safe/);
  const configured = {
    ...env, CRON_SECRET: cronSecret, BREVO_API_KEY: 'fixture',
    BREVO_SENDER_EMAIL: 'sender@example.test',
  };
  assert.equal(validateEnv(configured).emailEnabled, true);
  assert.equal(validateEnv({ ...configured, VERCEL_ENV: 'production' }).emailAudience, 'customers');
  assert.equal(validateEnv({ ...configured, VERCEL_ENV: 'preview' }).emailAudience, 'test');
  assert.equal(validateEnv({ NODE_ENV: 'development' }).emailAudience, 'test');
});

test('scheduled handler fails closed and waits for the batch before responding', async t => {
  let connections = 0;
  let sends = 0;
  let enter, finish;
  const entered = new Promise(resolve => { enter = resolve; });
  const block = new Promise(resolve => { finish = resolve; });
  async function appUrl(options) {
    return serve(t, createApp({
      config: options,
      connect: async () => { connections++; },
      emailJobOptions: {
        drain: async received => {
          assert.equal(received, options);
          sends++;
          enter();
          await block;
        },
      },
    }).listen(0, '127.0.0.1'));
  }
  const secured = await appUrl({ ...config, emailEnabled: true });
  const disabled = await appUrl(config);
  const missing = await appUrl({ ...config, cronSecret: undefined, emailEnabled: true });
  const route = '/internal/jobs/email';
  const authorized = { method: 'POST', headers: { Authorization: `Bearer ${cronSecret}` } };

  assert.equal((await fetch(secured + route, { method: 'POST' })).status, 401);
  assert.equal((await fetch(secured + route, { method: 'POST', headers: { Authorization: 'Bearer bad' } })).status, 401);
  assert.equal((await fetch(secured + route)).status, 404);
  assert.equal((await fetch(missing + route, authorized)).status, 401);
  assert.equal((await fetch(disabled + route, authorized)).status, 204);
  assert.equal(connections, 0);
  assert.equal(sends, 0);

  let responded = false;
  const result = fetch(secured + route, authorized).then(response => { responded = true; return response; });
  await entered;
  assert.equal(responded, false);
  finish();
  const response = await result;
  assert.equal(response.status, 204);
  assert.equal(response.headers.get('Cache-Control'), 'no-store');
  assert.equal(connections, 1);
  assert.equal(sends, 1);
});

test('same-origin proxy preserves CSRF cookie, checkout Origin, roles and direct signed webhook', async t => {
  let checkoutOrigin, verifyCalls = 0;
  const backend = await serve(t, createApp({
    config,
    connect: async () => {},
    commerceOptions: {
      indexCheck: async () => {},
      guard(req, res, next) {
        req.user = { _id: 'fixture', role: 'consumer', emailVerifiedAt: new Date() };
        next();
      },
      service: {
        async checkout(user, body, origin) { checkoutOrigin = origin; return { order: { paymentStatus: 'pending' } }; },
        async verify(reference) { assert.equal(reference, 'fixture'); verifyCalls++; },
      },
    },
  }).listen(0, '127.0.0.1'));

  const proxy = await serve(t, createServer((req, res) => {
    const upstream = request(backend + req.url, {
      method: req.method,
      headers: { ...req.headers, host: new URL(backend).host },
    }, reply => {
      res.writeHead(reply.statusCode, reply.headers);
      reply.pipe(res);
    });
    req.pipe(upstream);
  }).listen(0, '127.0.0.1'));

  const csrf = await fetch(proxy + '/api/auth/csrf');
  assert.equal(csrf.status, 200);
  assert.equal(csrf.headers.get('Access-Control-Allow-Origin'), null);
  const cookie = csrf.headers.get('set-cookie');
  assert.match(cookie, /^__Host-sakamoto_csrf=/);
  assert.match(cookie, /; Path=\/.*; HttpOnly; Secure; SameSite=Lax/);
  assert.doesNotMatch(cookie, /; Domain=/i);
  const { csrfToken } = await csrf.json();
  const checkout = '/api/orders/checkout';
  const headers = { Cookie: cookie.split(';')[0], 'X-CSRF-Token': csrfToken, 'Content-Type': 'application/json' };
  const submit = Origin => fetch(proxy + checkout, { method: 'POST', headers: { ...headers, Origin }, body: '{}' });
  assert.equal((await submit('https://unapproved.example.test')).status, 403);
  assert.equal((await submit(frontend)).status, 201);
  assert.equal(checkoutOrigin, frontend);
  assert.equal((await fetch(proxy + '/api/admin/orders', { headers })).status, 403);

  const body = '{ "event": "charge.success", "data": { "reference": "fixture" } }';
  const signature = createHmac('sha512', paystackKey).update(body).digest('hex');
  const webhook = '/api/webhooks/paystack';
  assert.equal((await fetch(backend + webhook, {
    method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Paystack-Signature': signature }, body,
  })).status, 200);
  assert.equal(verifyCalls, 1);
});
