import { loadLocalEnv, validateEnv } from './config/env.js';

loadLocalEnv();
const config = validateEnv();
const { createApp } = await import('./app.js');
const app = createApp({ config });
const server = app.listen(config.port, () => {
  console.log(`Sakamoto API listening on port ${config.port}`);
});
server.on('error', () => {
  console.error('Unable to start Sakamoto API. Check that PORT is available.');
  process.exitCode = 1;
});

const {startLocalEmailWorker}=await import('./services/email-worker.js');
const {connectDatabase}=await import('./db/connect.js');
const stopWorker=startLocalEmailWorker(config,connectDatabase);
server.on('close',stopWorker);
process.once('exit',stopWorker); // Keep Node's default SIGTERM behavior for watch restarts.

if(config.requestTimings){const {default:mongoose}=await import('mongoose');const {countDatabaseQuery}=await import('./middleware/timings.js');mongoose.set('debug',()=>countDatabaseQuery());}
