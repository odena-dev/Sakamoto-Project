import { Schema, options, model } from './shared.js';
const schema = new Schema({
  _id: { type: String, required: true },
  count: { type: Number, required: true, default: 0 },
  expiresAt: { type: Date, required: true },
}, options);
schema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
export default model('AuthRateLimit', schema, 'authRateLimits');
