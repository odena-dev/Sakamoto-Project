import mongoose from 'mongoose';
import { HttpError } from '../middleware/errors.js';

// A shared promise coalesces concurrent connects in each warm process/invocation.
export function createDatabaseConnector(driver = mongoose) {
  let pending;
  return async function connectDatabase(config) {
    if (!config.mongoUri) throw new HttpError(503, 'DATABASE_UNAVAILABLE', 'Database is not configured.');
    if (driver.connection.readyState === 1) return driver.connection;
    if (!pending) {
      pending = driver.connect(config.mongoUri, {
        dbName: config.mongoDbName,
        maxPoolSize: 5,
        // Allow slow Atlas discovery on local networks while keeping failures bounded.
        serverSelectionTimeoutMS: 15000,
        bufferCommands: false,
        autoIndex: false,
        autoCreate: false,
      }).then(() => driver.connection).catch(() => {
        throw new HttpError(503, 'DATABASE_UNAVAILABLE', 'Database connection unavailable.');
      }).finally(() => { pending = undefined; });
    }
    return pending;
  };
}

export const connectDatabase = createDatabaseConnector();
