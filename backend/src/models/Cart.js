import { Schema, ref, integer, options, model } from './shared.js';
const item=new Schema({
  lineId:String, addedTotal:{...integer(),required:false},
  menuItem:{type:String,ref:'MenuItem',required:true},quantity:{...integer(1),max:999},unitPriceKobo:{...integer(),required:false},
},{_id:false,strict:'throw'});
const schema=new Schema({
  user:ref('User'), items:{type:[item],default:[]},
  revision:{...integer(),default:0},
  processedOrderIds:{type:[String],default:[]},
  processedMerges: {type:[new Schema({id:{type:String,required:true},fingerprint:{type:String,required:true},adjustments:{type:[new Schema({menuItemId:String,reason:String,priceKobo:Number},{_id:false})],default:[]}},{_id:false})],default:[]},
  processedMergeIds:{type:[String],default:[],validate:ids=>ids.every(id=>id.trim().length>0)&&new Set(ids).size===ids.length},
},options);
schema.path('items').validate(items=>new Set(items.map(item=>item.menuItem)).size===items.length,'Duplicate dish in cart.');
schema.index({user:1},{unique:true});
export default model('Cart',schema,'carts');
