import mongoose from 'mongoose';
import { loadLocalEnv, validateEnv } from '../src/config/env.js';
import { connectDatabase } from '../src/db/connect.js';
import { assertSeedTarget } from '../src/seed/menu.js';
import User from '../src/models/User.js';
import Session from '../src/models/Session.js';
import AuthRateLimit from '../src/models/AuthRateLimit.js';
try {
  loadLocalEnv(); const config = validateEnv();
  if (process.argv[2] !== '--database' || process.argv.length !== 4) throw new Error('Explicit development database required');
  assertSeedTarget(config, process.argv[3]);
  await connectDatabase(config);
  for (const Model of [User, Session, AuthRateLimit]) await Model.createIndexes();
  console.log('Auth unique/TTL indexes created without dropping existing indexes.');
} catch { console.error('Auth index setup failed. Check development target and database access.'); process.exitCode = 1; }
finally { await mongoose.disconnect(); }
