import {Router} from 'express';
import mongoose from 'mongoose';
import Order from '../models/Order.js';
import Payment from '../models/Payment.js';
import Notification from '../models/Notification.js';
import {requireSession,requireAdmin,requireVerifiedEmail} from '../auth/sessions.js';
import {protectMutation} from '../auth/security.js';
import {HttpError} from '../middleware/errors.js';
import {createCommerce,orderDTO} from '../services/commerce.js';
import {validSignature} from '../services/paystack.js';
export function createCommerceRouter({config,connect,service=createCommerce(config),guard=requireSession(config),indexCheck}){
 const router=Router();let indexes;
 router.use((req,res,next)=>{res.set('Cache-Control','no-store');next();});
 async function prepareCommerce(req,res,next){
  await connect(config);
  if(indexCheck){await indexCheck();return next();}
  indexes??=Promise.all([Order,Payment,Notification].map(async Model=>{
   const list=await Model.collection.listIndexes().toArray();
   for(const [keys] of Model.schema.indexes().filter(([,options])=>options.unique)){
    if(!list.some(i=>i.unique&&JSON.stringify(i.key)===JSON.stringify(keys)))throw new Error('indexes');
   }
  })).catch(()=>{
   indexes=undefined;
   throw new HttpError(503,'COMMERCE_NOT_READY','Run commerce index setup.');
  });
  await indexes;
  next();
 }
 router.post('/webhooks/paystack', (req,res,next)=>{
  if(!config.paystackKey?.startsWith('sk_test_')||!validSignature(req.rawBody,req.get('x-paystack-signature'),config.paystackKey)){
   throw new HttpError(401,'INVALID_SIGNATURE','Invalid webhook signature.');
  }
  if(req.body?.event!=='charge.success')return res.sendStatus(200);
  if(typeof req.body.data?.reference!=='string'||!req.body.data.reference||req.body.data.reference.length>128){
   throw new HttpError(400,'VALIDATION_ERROR','Invalid payment reference.');
  }
  next();
 },prepareCommerce,async(req,res)=>{
  await service.verify(req.body.data.reference);
  res.sendStatus(200);
 });
 router.use(prepareCommerce);
 router.use(guard);
 router.post('/orders/checkout',protectMutation(config),requireVerifiedEmail,async(req,res)=>res.status(201).json(await service.checkout(req.user,req.body,req.get('Origin'))));
 router.post('/payments/verify',protectMutation(config),async(req,res)=>{if(typeof req.body?.reference!=='string'||req.body.reference.length>128||Object.keys(req.body).some(k=>k!=='reference'))throw new HttpError(400,'VALIDATION_ERROR','Payment reference required.');res.json(await service.verify(req.body.reference,req.user));});
 router.post('/orders/:id/retry',protectMutation(config),requireVerifiedEmail,async(req,res)=>{if(!mongoose.isValidObjectId(req.params.id))throw new HttpError(404,'NOT_FOUND','Order not found.');res.json(await service.retry(req.params.id,req.user,req.get('Origin')));});
 const list=admin=>async(req,res)=>{const orders=await Order.find(admin?{}:{user:req.user._id}).sort({createdAt:-1}).limit(100);res.json({orders:orders.map(orderDTO)});};
 const detail=admin=>async(req,res)=>{if(!mongoose.isValidObjectId(req.params.id))throw new HttpError(404,'NOT_FOUND','Order not found.');const order=await Order.findOne({_id:req.params.id,...(admin?{}:{user:req.user._id})});if(!order)throw new HttpError(404,'NOT_FOUND','Order not found.');const payment=await Payment.findOne({reference:order.activePaymentReference??order.reference});res.json({order:orderDTO(order),...(order.paymentStatus==='pending'&&payment?.authorizationUrl?{payment:{authorizationUrl:payment.authorizationUrl}}:{})});};
 router.get('/orders',list(false));router.get('/orders/:id',detail(false));
 router.use('/admin/orders',requireAdmin);
 router.get('/admin/orders',list(true));router.get('/admin/orders/:id',detail(true));
 router.patch('/admin/orders/:id/status',protectMutation(config),async(req,res)=>{if(!mongoose.isValidObjectId(req.params.id))throw new HttpError(404,'NOT_FOUND','Order not found.');res.json(await service.advance(req.params.id,req.body));});
 return router;
}
