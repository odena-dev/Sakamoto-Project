import { Schema, ref, integer, text, options, model, paymentStates, fulfilmentStates } from './shared.js';
const itemSchema = new Schema({
  cartLineId:{type:String,immutable:true},cartAdded:{...integer(),required:false,immutable:true},
  menuItem: { type: String, ref: 'MenuItem', required: true, immutable: true },
  name: { ...text, immutable: true },
  unitPriceKobo: { ...integer(), immutable: true },
  quantity: { ...integer(1), immutable: true },
}, { _id: false, strict: 'throw' });
const deliverySchema = new Schema({
  fullName: { ...text, immutable: true },
  email: { ...text, immutable: true },
  phone: { ...text, immutable: true },
  address: { ...text, immutable: true },
  city: { ...text, immutable: true },
  state: { ...text, immutable: true },
  notes: {type:String,immutable:true},
}, {_id:false,strict:'throw'});
const schema = new Schema({
  reference: {...text, immutable:true},
  user: {...ref('User'), immutable:true},
  items: {type:[itemSchema],required:true,immutable:true,validate:items=>items.length>0},
  delivery: {type:deliverySchema,required:true,immutable:true},
  subtotalKobo: {...integer(),immutable:true},
  deliveryFeeKobo: {...integer(),immutable:true},
  totalKobo: {...integer(),immutable:true},
  currency: {type:String,enum:['NGN'],default:'NGN',immutable:true},
  paymentStatus: {type:String,enum:paymentStates,default:'pending',required:true},
  fulfilmentStatus: {type:String,enum:fulfilmentStates,default:null},
  activePaymentReference:String,reconciliationIssue:String,
  checkoutKey: String,checkoutFingerprint:String,
  cartRevision: {...integer(),immutable:true},
  cartReconciledAt: Date,
}, options);
schema.pre('validate',function(){
  if ((this.paymentStatus==='paid') !== (this.fulfilmentStatus!==null)) this.invalidate('fulfilmentStatus','Only paid orders have fulfilment.');
  const subtotal=this.items.reduce((sum,item)=>sum+item.unitPriceKobo*item.quantity,0);
  if (!Number.isSafeInteger(subtotal) || subtotal!==this.subtotalKobo || this.totalKobo!==subtotal+this.deliveryFeeKobo) this.invalidate('totalKobo','Snapshot totals must agree.');
});
schema.index({user:1,checkoutKey:1},{unique:true,partialFilterExpression:{checkoutKey:{$type:'string'}}});
schema.index({reference:1},{unique:true});
schema.index({user:1,createdAt:-1});
export default model('Order',schema,'orders');
