import { Schema, ref, integer, text, options, model, paymentStates } from './shared.js';
const schema=new Schema({
  reference:{...text,immutable:true}, order:{...ref('Order'),immutable:true},
  expectedAmountKobo:{...integer(),immutable:true}, currency:{type:String,enum:['NGN'],default:'NGN',immutable:true},
  initialization:{type:String,enum:['new','sending','ready','uncertain'],default:'new'}, authorizationUrl:String,
  status:{type:String,enum:paymentStates,default:'pending',required:true}, verifiedAt:Date,
},options);
schema.index({reference:1},{unique:true});
schema.index({order:1,createdAt:-1});
export default model('Payment',schema,'payments');
