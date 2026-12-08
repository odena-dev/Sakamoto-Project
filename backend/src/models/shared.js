import mongoose from 'mongoose';
export const { Schema } = mongoose;
export const ref = model => ({ type: Schema.Types.ObjectId, ref: model, required: true });
export const integer = (min = 0) => ({ type: Number, required: true, min, max: Number.MAX_SAFE_INTEGER, validate: Number.isSafeInteger });
export const text = { type: String, required: true, trim: true };
export const options = { timestamps: true, strict: 'throw', bufferCommands: false, autoIndex: false, autoCreate: false };
export const paymentStates = ['pending', 'paid', 'failed'];
export const fulfilmentStates = ['Confirmed', 'Preparing', 'Out for delivery', 'Delivered'];
export const model = (name, schema, collection) => mongoose.models[name] ?? mongoose.model(name, schema, collection);
