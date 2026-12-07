import app from './app.js';
import { port } from './config/env.js';

// Only the local entry point opens a listener. Tests and Vercel import app.js.
const server = app.listen(port, () => {
  console.log(`Sakamoto API listening on port ${port}`);
});

server.on('error', () => {
  console.error('Unable to start Sakamoto API. Check that PORT is available.');
  process.exitCode = 1;
});
