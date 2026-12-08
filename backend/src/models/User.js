import { Schema, text, options, model } from './shared.js';
const schema=new Schema({
  email:{...text,lowercase:true,match:/^[^\s@]+@[^\s@]+\.[^\s@]+$/},
  name:text, phone:String,
  passwordHash:{type:String,select:false}, googleSubject:{type:String,trim:true},
  emailVerifiedAt:Date,
  verificationTokenHash:{type:String,select:false},
  verificationExpiresAt:{type:Date,select:false},
  role:{type:String,enum:['consumer','admin'],default:'consumer',required:true},
},options);
schema.index({email:1},{unique:true});
schema.index({googleSubject:1},{unique:true,partialFilterExpression:{googleSubject:{$type:'string'}}});
export default model('User',schema,'users');
