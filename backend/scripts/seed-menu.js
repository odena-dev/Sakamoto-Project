import mongoose from 'mongoose';
import { loadLocalEnv, validateEnv } from '../src/config/env.js';
import { connectDatabase } from '../src/db/connect.js';
import { assertSeedTarget, seedMenu } from '../src/seed/menu.js';

try {
  loadLocalEnv();
  const config = validateEnv();
  const args = process.argv.slice(2);
  if (args.length !== 2 || args[0] !== '--database') throw new Error('Use npm run seed:menu -- --database DEVELOPMENT_DATABASE_NAME');
  assertSeedTarget(config, args[1]);
  await connectDatabase(config);
  const count = await seedMenu();
  console.log(`Catalogue seed completed: ${count} source dishes checked; existing documents preserved.`);
} catch {
  console.error('Catalogue seed failed. Check development mode, explicit database selection, configuration and database access. No collections were dropped.');
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
