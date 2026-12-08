import mongoose from 'mongoose';
import { loadLocalEnv, validateEnv } from '../src/config/env.js';
import { connectDatabase } from '../src/db/connect.js';
import { assertSeedTarget } from '../src/seed/menu.js';
import Cart from '../src/models/Cart.js';
try {
  loadLocalEnv(); const config=validateEnv();
  if(process.argv[2]!=='--database'||process.argv.length!==4)throw new Error('Explicit development database required');
  assertSeedTarget(config,process.argv[3]);await connectDatabase(config);await Cart.createIndexes();
  console.log('Cart unique ownership index ready. No indexes dropped.');
}catch{console.error('Cart index setup failed. Check the selected development database and access.');process.exitCode=1;}
finally{await mongoose.disconnect();}
