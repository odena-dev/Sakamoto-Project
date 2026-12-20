import { loadEnvFile } from 'node:process';

export function loadLocalEnv() {
  try { loadEnvFile('.env'); } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
}

export function validateEnv(env = process.env) {
  const nodeEnv = env.NODE_ENV ?? 'development';
  if (!['development', 'test', 'production'].includes(nodeEnv)) throw new Error('NODE_ENV must be development, test or production.');
  const value = env.PORT ?? '3000';
  const port = Number(value);
  if (!/^\d+$/.test(value) || !Number.isSafeInteger(port) || port < 1 || port > 65535) throw new Error('PORT must be an integer between 1 and 65535.');
  const mongoUri = env.MONGODB_URI || undefined;
  const mongoDbName = env.MONGODB_DB_NAME || undefined;
  if (mongoUri && !/^mongodb(?:\+srv)?:\/\/[^\s]+$/.test(mongoUri)) throw new Error('MONGODB_URI must be a MongoDB connection string.');
  if (Boolean(mongoUri) !== Boolean(mongoDbName)) throw new Error('Set MONGODB_URI and MONGODB_DB_NAME together.');
  if (mongoDbName && !/^[a-zA-Z0-9_-]+$/.test(mongoDbName)) throw new Error('MONGODB_DB_NAME must contain letters, numbers, underscores or hyphens only.');
  if (nodeEnv === 'production' && !mongoUri) throw new Error('Production requires MONGODB_URI and MONGODB_DB_NAME.');
  const appOrigins = (env.APP_ORIGINS ?? (nodeEnv === 'production' ? '' : 'http://localhost:5173,http://127.0.0.1:5173')).split(',').filter(Boolean);
  if (!appOrigins.length || appOrigins.some(origin => {
    try { const url = new URL(origin); return url.origin !== origin || !['http:', 'https:'].includes(url.protocol) || (nodeEnv === 'production' && url.protocol !== 'https:'); } catch { return true; }
  })) throw new Error('APP_ORIGINS must list exact application origins; production requires HTTPS.');
  return Object.freeze({ nodeEnv, port, mongoUri, mongoDbName, appOrigins, requestTimings:env.REQUEST_TIMINGS==='true', emailEnabled: env.EMAIL_DELIVERY_ENABLED === 'true', verificationEmailEnabled: env.VERIFICATION_EMAIL_ENABLED === 'true', emailRecipients: env.EMAIL_TEST_RECIPIENTS || '', paystackKey: env.PAYSTACK_SECRET_KEY || undefined, brevoKey: env.BREVO_API_KEY || undefined, brevoSender: env.BREVO_SENDER_EMAIL || undefined, blobToken: env.BLOB_READ_WRITE_TOKEN || undefined, googleClientId: env.GOOGLE_CLIENT_ID || undefined });
}
