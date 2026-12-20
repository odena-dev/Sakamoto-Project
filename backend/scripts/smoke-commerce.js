// Explicit development-only fixture test. No provider calls or real users.
import mongoose from 'mongoose';import assert from 'node:assert/strict';import {randomUUID} from 'node:crypto';
import {loadLocalEnv,validateEnv} from '../src/config/env.js';import {connectDatabase} from '../src/db/connect.js';
import {deliverNotification} from '../src/services/notifications.js';
import Order from '../src/models/Order.js';import Payment from '../src/models/Payment.js';import Notification from '../src/models/Notification.js';import Cart from '../src/models/Cart.js';import MenuItem from '../src/models/MenuItem.js';import {createCommerce} from '../src/services/commerce.js';import {createCartService} from '../src/services/cart.service.js';
const owner=new mongoose.Types.ObjectId();let connected=false;let ids=[];
try{loadLocalEnv();const config={...validateEnv(),emailEnabled:false};if(config.nodeEnv!=='development'||process.argv[2]!=='--database'||process.argv[3]!==config.mongoDbName)throw new Error('Explicit dev target');await connectDatabase(config);connected=true;
 const {default:User}=await import('../src/models/User.js');console.log('Existing verified account count:',await User.countDocuments({emailVerifiedAt:{$type:'date'}}));console.log('Existing verified admin count:',await User.countDocuments({emailVerifiedAt:{$type:'date'},role:'admin'}));
 const dish=await MenuItem.findOne({removedAt:null,available:true});assert.ok(dish);const cartService=createCartService();const cart=await cartService.put(owner,{revision:0,items:[{menuItemId:dish._id,quantity:2}]});
 let providerMissing=false;let verifiedStatus='success';let mismatch=false;let initializations=0;
 const provider={initialize:async body=>{initializations++;assert.ok(config.appOrigins.some(origin=>body.callback_url===`${origin}/confirmation`));return {authorization_url:'https://checkout.paystack.com/fixture',reference:body.reference};},verify:async reference=>{if(providerMissing){const error=new Error('Missing fixture');error.code='PAYMENT_NOT_FOUND';throw error;}const payment=await Payment.findOne({reference});return {domain:'test',reference,amount:payment.expectedAmountKobo+(mismatch?1:0),currency:'NGN',status:verifiedStatus};}};
 const commerce=createCommerce(config,provider);const user={_id:owner,email:'fixture@example.test'};const body={checkoutId:randomUUID(),cartRevision:cart.cart.revision,delivery:{fullName:'Fixture only',email:'fixture@example.test',phone:'00000000000',address:'Test address',city:'Lagos',state:'Lagos'}};
 const created=await commerce.checkout(user,body,config.appOrigins[1]??config.appOrigins[0]);ids.push(created.order.id);assert.equal(created.order.paymentStatus,'pending');await commerce.checkout(user,body);assert.equal(initializations,1);await assert.rejects(commerce.checkout(user,{...body,delivery:{...body.delivery,address:'Different fixture address'}}),{code:'CHECKOUT_ID_REUSED'});
 await Payment.updateOne({reference:created.order.reference},{$set:{initialization:'uncertain'},$unset:{authorizationUrl:''}});providerMissing=true;
 const recovered=await commerce.retry(created.order.id,user);assert.equal(recovered.payment.reference,created.order.reference);assert.equal(initializations,2);providerMissing=false;
 verifiedStatus='failed';await commerce.verify(created.order.reference,user);assert.equal((await Order.findById(created.order.id)).paymentStatus,'failed');
 const resumed=await commerce.retry(created.order.id,user);assert.notEqual(resumed.payment.reference,created.order.reference);assert.equal(initializations,3);verifiedStatus='success';
 const paidReference=resumed.payment.reference;
 const before=await cartService.get(owner);await cartService.put(owner,{revision:before.cart.revision,items:[{menuItemId:dish._id,quantity:3}]});
 mismatch=true;await assert.rejects(commerce.verify(created.order.reference,user),{code:'PAYMENT_MISMATCH'});assert.equal((await Order.findById(created.order.id)).paymentStatus,'pending');mismatch=false;
 await assert.rejects(commerce.verify(created.order.reference,{_id:new mongoose.Types.ObjectId()}),{code:'NOT_FOUND'});
 await Promise.all([commerce.verify(paidReference,user),commerce.verify(paidReference)]);
 assert.equal((await Order.findById(created.order.id)).paymentStatus,'paid');assert.equal((await Cart.findOne({user:owner})).items[0].quantity,1);assert.equal(await Notification.countDocuments({order:created.order.id,event:'receipt'}),1);
 await assert.rejects(commerce.advance(created.order.id,{expectedStatus:'Confirmed',nextStatus:'Delivered'}),{code:'STATUS_CONFLICT'});
 const transitions=await Promise.allSettled([commerce.advance(created.order.id,{expectedStatus:'Confirmed',nextStatus:'Preparing'}),commerce.advance(created.order.id,{expectedStatus:'Confirmed',nextStatus:'Preparing'})]);assert.equal(transitions.filter(r=>r.status==='fulfilled').length,1);
 await commerce.advance(created.order.id,{expectedStatus:'Preparing',nextStatus:'Out for delivery'});await commerce.advance(created.order.id,{expectedStatus:'Out for delivery',nextStatus:'Delivered'});assert.equal(await Notification.countDocuments({order:created.order.id}),3);
 process.env.EMAIL_DELIVERY_ENABLED='true';process.env.EMAIL_TEST_RECIPIENTS='fixture@example.test';
 const emailConfig={brevoKey:'fixture-only',brevoSender:'sender@example.test'};const events=await Notification.find({order:created.order.id});let sends=0;
 assert.equal((await Order.findById(created.order.id)).reconciliationIssue,undefined);
 const receipt=events.find(e=>e.event==='receipt');assert.equal((await deliverNotification(receipt._id,emailConfig,async()=>{sends++;return {ok:true,status:201,json:async()=>({messageId:'fixture'})};})).state,'sent');
 assert.equal((await deliverNotification(receipt._id,emailConfig,async()=>{sends++;})).state,'not_claimed');assert.equal(sends,1);
 const dispatch=events.find(e=>e.event==='dispatch');assert.equal((await deliverNotification(dispatch._id,emailConfig,async()=>({ok:false,status:400}))).state,'failed');
 const delivery=events.find(e=>e.event==='delivery');assert.equal((await deliverNotification(delivery._id,emailConfig,async()=>{throw new Error('Timeout');})).state,'uncertain');
 console.log('PASS mock email: successful claim, repeat suppressed, definite failure recorded, timeout uncertain; no provider email calls.');
 console.log('PASS: real MongoDB transactions with mocked Paystack: pending/idempotent checkout, mismatch/ownership rejection, concurrent verification once, later cart addition preserved, sequential/admin concurrent conflicts, three unique events.');
}catch(error){console.error('Commerce fixture smoke failed:',error.code??error.name);process.exitCode=1;}
finally{if(connected){const orders=await Order.find({user:owner});ids=orders.map(o=>o._id);await Notification.deleteMany({order:{$in:ids}});await Payment.deleteMany({order:{$in:ids}});await Order.deleteMany({user:owner});await Cart.deleteMany({user:owner});console.log('Only this random-owner fixture data removed.');}await mongoose.disconnect();}
