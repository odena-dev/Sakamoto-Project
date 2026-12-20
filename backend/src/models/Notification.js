import { Schema, ref, integer, options, model } from './shared.js';
const schema=new Schema({
  order:ref('Order'), event:{type:String,enum:['receipt','dispatch','delivery'],required:true},
  state:{type:String,enum:['pending','sending','sent','failed','uncertain'],default:'pending',required:true},
  attempts:{...integer(),default:0}, claimedAt:Date, sentAt:Date,
  providerMessageId:String,
},options);
schema.index({state:1,createdAt:1});
schema.index({order:1,event:1},{unique:true});
export default model('Notification',schema,'notifications');
