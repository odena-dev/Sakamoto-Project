import mongoose from 'mongoose';
import {randomUUID} from 'node:crypto';
import Order from '../models/Order.js';
import Payment from '../models/Payment.js';
import Cart from '../models/Cart.js';
import MenuItem from '../models/MenuItem.js';
import Notification from '../models/Notification.js';
import {tokenHash} from '../auth/security.js';
import {HttpError} from '../middleware/errors.js';
import {createPaystack,validatePayment} from './paystack.js';
import { NIGERIAN_STATES } from '../data/nigerianStates.js';
export const states=['Confirmed','Preparing','Out for delivery','Delivered'];
export function nextState(current,next){return states.indexOf(current)>=0&&states[states.indexOf(current)+1]===next;}
export function deliveryInput(body){const fields=['fullName','email','phone','address','city','state','notes'];if(!body||Array.isArray(body)||Object.keys(body).some(k=>!fields.includes(k)))throw new HttpError(400,'VALIDATION_ERROR','Delivery fields invalid.');const out={};for(const key of fields){const value=body[key];if(key==='notes'&&value===undefined)continue;if(typeof value!=='string'||(!value.trim()&&key!=='notes')||value.length>500)throw new HttpError(400,'VALIDATION_ERROR','Complete the delivery fields.');out[key]=value.trim();}
 // The previous checkout sent this value. Preserve it for existing checkout fingerprints.
 if (!NIGERIAN_STATES.includes(out.state) && out.state !== 'Lagos State') {
  throw new HttpError(400, 'VALIDATION_ERROR', 'Select a Nigerian state or the Federal Capital Territory.');
 }
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(out.email)||!/^[+0-9 ()-]{7,30}$/.test(out.phone))throw new HttpError(400,'VALIDATION_ERROR','Email or phone invalid.');return out;}
export const orderDTO=o=>({id:String(o._id),reference:o.reference,paymentReference:o.activePaymentReference??o.reference,reconciliationIssue:o.reconciliationIssue,items:o.items,delivery:o.delivery,subtotalKobo:o.subtotalKobo,deliveryFeeKobo:o.deliveryFeeKobo,totalKobo:o.totalKobo,currency:o.currency,paymentStatus:o.paymentStatus,fulfilmentStatus:o.fulfilmentStatus,createdAt:o.createdAt,cartReconciledAt:o.cartReconciledAt});
export async function transaction(work){const session=await mongoose.startSession();try{return await session.withTransaction(()=>work(session));}finally{await session.endSession();}}
async function event(order,eventName,session){await Notification.updateOne({order:order._id,event:eventName},{$setOnInsert:{state:'pending',attempts:0}},{upsert:true,session});}
export function createCommerce(config,provider=createPaystack(config.paystackKey)){
 async function checkout(user,body,origin=config.appOrigins[0]){
  if(!config.appOrigins.includes(origin))throw new HttpError(400,'INVALID_ORIGIN','Checkout origin is not allowed.');
  if(!body||Object.keys(body).some(k=>!['checkoutId','cartRevision','delivery'].includes(k))||typeof body.checkoutId!=='string'||!/^[a-zA-Z0-9-]{8,128}$/.test(body.checkoutId)||!Number.isSafeInteger(body.cartRevision))throw new HttpError(400,'VALIDATION_ERROR','Checkout ID and cart revision required.');
  const delivery=deliveryInput(body.delivery);const fingerprint=tokenHash(JSON.stringify([body.cartRevision,delivery]));let order=await Order.findOne({user:user._id,checkoutKey:body.checkoutId});
  if(!order){try{order=await transaction(async session=>{
   const cart=await Cart.findOne({user:user._id}).session(session);if(!cart?.items.length||cart.revision!==body.cartRevision)throw new HttpError(409,'CART_CHANGED','Refresh and review your cart.');
   const menu=await MenuItem.find({_id:{$in:cart.items.map(i=>i.menuItem)},removedAt:null,available:true}).session(session);const items=cart.items.map(i=>{const dish=menu.find(d=>d._id===i.menuItem);if(!dish||dish.priceKobo!==i.unitPriceKobo)throw new HttpError(409,'CART_CHANGED','Availability or prices changed. Review your cart.');return {menuItem:dish._id,name:dish.name,quantity:i.quantity,unitPriceKobo:dish.priceKobo,cartLineId:i.lineId,cartAdded:i.addedTotal};});
   const subtotalKobo=items.reduce((s,i)=>s+i.quantity*i.unitPriceKobo,0);if(!Number.isSafeInteger(subtotalKobo+200000)||subtotalKobo<=0)throw new HttpError(400,'VALIDATION_ERROR','Invalid order total.');
   await Cart.updateOne({_id:cart._id,revision:cart.revision},{$inc:{revision:0}},{session});
   const [saved]=await Order.create([{user:user._id,checkoutKey:body.checkoutId,checkoutFingerprint:fingerprint,reference:`SKM-${randomUUID()}`,items,delivery,subtotalKobo,deliveryFeeKobo:200000,totalKobo:subtotalKobo+200000,cartRevision:cart.revision}],{session});
   await Payment.create([{reference:saved.reference,order:saved._id,expectedAmountKobo:saved.totalKobo}],{session});return saved;
  });}catch(error){if(error.code!==11000)throw error;order=await Order.findOne({user:user._id,checkoutKey:body.checkoutId});}}
  if(order.checkoutFingerprint&&order.checkoutFingerprint!==fingerprint)throw new HttpError(409,'CHECKOUT_ID_REUSED','This checkout already has a different saved snapshot. Open Orders to review it.');
  if(order.paymentStatus==='paid')return {order:orderDTO(order)};
  if(order.paymentStatus==='failed')throw new HttpError(409,'PAYMENT_FAILED','Open Orders to recheck and resume this failed payment.');
  const payment=await Payment.findOne({reference:order.activePaymentReference??order.reference});
  if(payment.initialization==='ready')return {order:orderDTO(order),payment:{authorizationUrl:payment.authorizationUrl,reference:payment.reference}};
  return initialize(order,payment,user,origin);
 }
 async function initialize(order,payment,user,origin=config.appOrigins[0]){
  if(payment.initialization==='ready')return {order:orderDTO(order),payment:{authorizationUrl:payment.authorizationUrl,reference:payment.reference}};
  const claim=await Payment.findOneAndUpdate({_id:payment._id,initialization:'new',status:'pending'},{$set:{initialization:'sending'}},{returnDocument:'after'});
  if(!claim)throw new HttpError(409,'PAYMENT_PENDING','Attempt exists. Open Orders to verify; do not create another payment.');
  try{const initialized=await provider.initialize({email:user.email,amount:order.totalKobo,currency:'NGN',reference:payment.reference,callback_url:`${origin}/confirmation`});const url=new URL(initialized.authorization_url);if(url.protocol!=='https:'||url.hostname!=='checkout.paystack.com'||initialized.reference!==payment.reference)throw new Error('Invalid provider URL');await Payment.updateOne({_id:payment._id},{$set:{initialization:'ready',authorizationUrl:url.href}});return {order:orderDTO(order),payment:{reference:payment.reference,authorizationUrl:url.href}};}
  catch{await Payment.updateOne({_id:payment._id},{$set:{initialization:'uncertain'}});throw new HttpError(503,'PAYMENT_UNAVAILABLE','Attempt saved. Check Orders before trying again.');}
 }
 async function verify(reference,user){
  const payment=await Payment.findOne({reference});if(!payment)throw new HttpError(404,'NOT_FOUND','Payment not found.');
  const order=await Order.findOne({_id:payment.order,...(user?{user:user._id}:{})});if(!order)throw new HttpError(404,'NOT_FOUND','Order not found.');
  if(payment.status==='paid'&&order.paymentStatus==='paid')return {order:orderDTO(order)};
  const data=await provider.verify(reference);const status=validatePayment(data,payment);
  if(status==='success')await transaction(async session=>{
   const current=await Order.findById(order._id).session(session);if(current.paymentStatus==='paid'){const recorded=await Payment.findById(payment._id).session(session);if(recorded.status!=='paid'){await Payment.updateOne({_id:payment._id},{$set:{status:'paid',verifiedAt:new Date()}},{session});await Order.updateOne({_id:order._id},{$set:{reconciliationIssue:'Additional successful payment reference; manual review required.'}},{session});}return;}
   await Payment.updateOne({_id:payment._id},{$set:{status:'paid',verifiedAt:new Date()}},{session});
   await Order.updateOne({_id:order._id,paymentStatus:{$ne:'paid'}},{$set:{paymentStatus:'paid',fulfilmentStatus:'Confirmed'}},{session});
   const cart=await Cart.findOne({user:order.user}).session(session);
   if(cart&&!cart.processedOrderIds.includes(String(order._id))){
    const purchased=new Map(order.items.map(i=>[i.menuItem,i]));
    cart.items=cart.items.map(i=>{const bought=purchased.get(i.menuItem);if(!bought||!bought.cartLineId||bought.cartLineId!==i.lineId)return i;const later=Math.max(0,(i.addedTotal??i.quantity)-bought.cartAdded);const remove=Math.min(bought.quantity,Math.max(0,i.quantity-later));return {...i.toObject(),quantity:i.quantity-remove};}).filter(i=>i.quantity>0);
    cart.revision++;cart.processedOrderIds.push(String(order._id));await cart.save({session});
   }
   await Order.updateOne({_id:order._id},{$set:{cartReconciledAt:new Date()}},{session});
   await event(order,'receipt',session);
  });
  else if(['failed','abandoned','reversed'].includes(status)){await transaction(async session=>{const current=await Order.findById(order._id).session(session);if(current.paymentStatus==='paid'||(current.activePaymentReference??current.reference)!==payment.reference)return;await Payment.updateOne({_id:payment._id},{$set:{status:'failed'}},{session});await Order.updateOne({_id:order._id},{$set:{paymentStatus:'failed'}},{session});});}
  return {order:orderDTO(await Order.findById(order._id))};
 }
 async function retry(id,user,origin=config.appOrigins[0]){
  let order=await Order.findOne({_id:id,user:user._id});if(!order)throw new HttpError(404,'NOT_FOUND','Order not found.');
  try{await verify(order.activePaymentReference??order.reference,user);}catch(error){
   if(error.code!=='PAYMENT_NOT_FOUND')throw error;
   // Explicit retry may reinitialize the SAME unique reference only after provider absence is confirmed.
   const recovered=await Payment.findOneAndUpdate({reference:order.activePaymentReference??order.reference,status:'pending',initialization:'uncertain'},{$set:{initialization:'new'}},{returnDocument:'after'});
   if(!recovered)throw new HttpError(409,'PAYMENT_PENDING','Attempt requires review before it can be resumed.');
   return initialize(order,recovered,user,origin);
  }
  order=await Order.findById(id);if(order.paymentStatus==='paid')return {order:orderDTO(order)};
  if(order.paymentStatus!=='failed'){const payment=await Payment.findOne({reference:order.activePaymentReference??order.reference});return initialize(order,payment,user,origin);}
  const payment=await transaction(async session=>{
   const current=await Order.findById(id).session(session);if(current.paymentStatus!=='failed')throw new HttpError(409,'PAYMENT_PENDING','Attempt changed; refresh Orders.');
   const cart=await Cart.findOne({user:user._id}).session(session);const menu=await MenuItem.find({_id:{$in:current.items.map(i=>i.menuItem)},available:true,removedAt:null}).session(session);
   if(!cart||cart.items.length!==current.items.length||current.items.some(i=>!cart.items.some(c=>c.menuItem===i.menuItem&&c.quantity===i.quantity&&c.lineId===i.cartLineId&&c.addedTotal===i.cartAdded)||!menu.some(m=>m._id===i.menuItem&&m.priceKobo===i.unitPriceKobo)))throw new HttpError(409,'CART_CHANGED','Review your changed cart and start a fresh checkout.');
   const reference=`SKM-${randomUUID()}`;const [created]=await Payment.create([{reference,order:id,expectedAmountKobo:current.totalKobo}],{session});await Order.updateOne({_id:id},{$set:{paymentStatus:'pending',activePaymentReference:reference}},{session});return created;
  });return initialize(await Order.findById(id),payment,user,origin);
 }

 async function advance(id,body){if(!body||Object.keys(body).some(k=>!['expectedStatus','nextStatus'].includes(k))||!nextState(body.expectedStatus,body.nextStatus))throw new HttpError(409,'STATUS_CONFLICT','Only the next fulfilment step is allowed.');const result=await transaction(async session=>{const order=await Order.findOneAndUpdate({_id:id,paymentStatus:'paid',fulfilmentStatus:body.expectedStatus},{$set:{fulfilmentStatus:body.nextStatus}},{returnDocument:'after',session});if(!order)throw new HttpError(409,'STATUS_CONFLICT','Order is unpaid or its status changed.');if(body.nextStatus==='Out for delivery')await event(order,'dispatch',session);if(body.nextStatus==='Delivered')await event(order,'delivery',session);return {order:orderDTO(order)};});return result;}
 return {checkout,verify,advance,retry};
}
