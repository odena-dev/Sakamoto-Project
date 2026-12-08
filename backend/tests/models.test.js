import test from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import User from '../src/models/User.js';
import Session from '../src/models/Session.js';
import MenuItem from '../src/models/MenuItem.js';
import Cart from '../src/models/Cart.js';
import Order from '../src/models/Order.js';
import Payment from '../src/models/Payment.js';
import Notification from '../src/models/Notification.js';
const id=()=>new mongoose.Types.ObjectId();
const dish=()=>({_id:'salmon-sushi',name:'Test Dish',description:'Fixture',category:'Sushi',priceKobo:1850000,imageUrl:'https://example.test/food.png'});
const order=()=>({reference:'TEST-ORDER',user:id(),items:[{menuItem:'salmon-sushi',name:'Test Dish',unitPriceKobo:1850000,quantity:2}],delivery:{fullName:'Demo Customer',email:'demo@example.test',phone:'00000000000',address:'Fictional street',city:'Lagos',state:'Lagos'},subtotalKobo:3700000,deliveryFeeKobo:200000,totalKobo:3900000,cartRevision:0});
test('valid fixtures for all seven collections validate without a database',async()=>{
 const fixtures=[new User({email:'DEMO@example.test',name:'Demo'}),new Session({user:id(),tokenHash:'a'.repeat(64),expiresAt:new Date(Date.now()+1000)}),new MenuItem(dish()),new Cart({user:id(),items:[{menuItem:'salmon-sushi',quantity:2}]}),new Order(order()),new Payment({order:id(),reference:'TEST-PAYMENT',expectedAmountKobo:3900000}),new Notification({order:id(),event:'receipt'})];
 for(const doc of fixtures) await doc.validate();
 assert.equal(fixtures[0].email,'demo@example.test'); assert.equal(fixtures[2]._id,'salmon-sushi');
});
test('safe integer money and quantities, duplicate cart items and merges are rejected',async()=>{
 for(const price of [-1,1.5,Number.MAX_SAFE_INTEGER+1]) await assert.rejects(new MenuItem({...dish(),priceKobo:price}).validate());
 for(const quantity of [0,-1,1.5]) await assert.rejects(new Cart({user:id(),items:[{menuItem:'salmon-sushi',quantity}]}).validate());
 await assert.rejects(new Cart({user:id(),items:[{menuItem:'salmon-sushi',quantity:1},{menuItem:'salmon-sushi',quantity:1}]}).validate());
 await assert.rejects(new Cart({user:id(),processedMergeIds:['same','same']}).validate());
});
test('order totals and paid/fulfilment invariant reject invalid fixtures',async()=>{
 for(const patch of [{totalKobo:1},{paymentStatus:'pending',fulfilmentStatus:'Confirmed'},{paymentStatus:'paid'},{paymentStatus:'paid',fulfilmentStatus:'Skipped'},{items:[]}]) await assert.rejects(new Order({...order(),...patch}).validate());
 await new Order({...order(),paymentStatus:'paid',fulfilmentStatus:'Confirmed'}).validate();
});
test('snapshot fields reject mutation on hydrated saved documents',()=>{
 const doc=Order.hydrate({...order(),_id:id()});
 doc.totalKobo=1; doc.items[0].name='Changed'; doc.delivery.address='Changed';
 assert.equal(doc.totalKobo,3900000); assert.equal(doc.items[0].name,'Test Dish'); assert.equal(doc.delivery.address,'Fictional street');
});
test('state enums, secret hashes and roles validate',async()=>{
 await assert.rejects(new Session({user:id(),tokenHash:'plaintext',expiresAt:new Date()}).validate());
 await assert.rejects(new User({name:'Demo',email:'not-email',role:'owner'}).validate());
 await assert.rejects(new Payment({order:id(),reference:'fake',expectedAmountKobo:1,status:'refunded'}).validate());
 await assert.rejects(new Notification({order:id(),event:'refund'}).validate());
});
test('required unique and TTL index declarations exist (not database enforcement)',()=>{
 for(const [Model,key] of [[User,'email'],[Session,'tokenHash'],[Cart,'user'],[Order,'reference'],[Payment,'reference']]) assert.ok(Model.schema.indexes().some(([keys,opts])=>keys[key]===1&&opts.unique));
 assert.ok(Session.schema.indexes().some(([keys,opts])=>keys.expiresAt===1&&opts.expireAfterSeconds===0));
 assert.ok(Notification.schema.indexes().some(([keys,opts])=>keys.order===1&&keys.event===1&&opts.unique));
 assert.equal(MenuItem.schema.path('_id').instance,'String');
});
