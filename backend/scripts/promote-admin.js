import mongoose from 'mongoose';
import { loadLocalEnv, validateEnv } from '../src/config/env.js';
import { connectDatabase } from '../src/db/connect.js';
import User from '../src/models/User.js';
try {
  loadLocalEnv(); const config = validateEnv();
  const args = process.argv.slice(2);
  if (args.length !== 4 || args[0] !== '--database' || args[1] !== config.mongoDbName || args[2] !== '--email') throw new Error('Explicit database and email required');
  await connectDatabase(config);
  const result = await User.updateOne({ email: args[3].trim().toLowerCase(), emailVerifiedAt: { $type: 'date' } }, { $set: { role: 'admin' } });
  if (result.matchedCount !== 1) throw new Error('No verified account');
  console.log('Verified account promoted by private maintenance command.');
} catch { console.error('Admin provisioning failed. Check explicit target and verified account.'); process.exitCode = 1; }
finally { await mongoose.disconnect(); }
