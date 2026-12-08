import { Schema, ref, options, model } from './shared.js';
const schema=new Schema({
  user:ref('User'),
  tokenHash:{type:String,required:true,match:/^[a-f0-9]{64}$/,select:false},
  expiresAt:{type:Date,required:true},
},options);
schema.index({tokenHash:1},{unique:true});
schema.index({expiresAt:1},{expireAfterSeconds:0});
schema.index({user:1});
export default model('Session',schema,'sessions');
