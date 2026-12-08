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
