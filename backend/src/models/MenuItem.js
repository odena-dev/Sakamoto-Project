import { Schema, text, integer, options, model } from './shared.js';
const schema=new Schema({
  _id:{...text,match:/^[a-z0-9]+(?:-[a-z0-9]+)*$/,immutable:true},
  name:text, japaneseName:String, description:text, category:text,
  displayOrder: { ...integer(), default: 0 },
  priceKobo:integer(), imageUrl:{...text,match:/^https:\/\//},
  ingredients:[String], prepTime:String, spicy:{type:Boolean,default:false},
  featured:{type:Boolean,default:false}, available:{type:Boolean,default:true},
  removedAt:{type:Date,default:null},
},options);
schema.index({removedAt:1,available:1,category:1});
export default model('MenuItem',schema,'menuItems');
