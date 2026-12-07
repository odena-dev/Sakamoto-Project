import { loadEnvFile } from 'node:process';

// A local env file is optional; existing process environment values take priority.
try {
  loadEnvFile('.env');
} catch (error) {
  if (error.code !== 'ENOENT') throw error;
}

const configuredPort = process.env.PORT ?? '3000';
const port = Number(configuredPort);

if (!/^\d+$/.test(configuredPort) || !Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error('PORT must be an integer between 1 and 65535.');
}

export { port };
