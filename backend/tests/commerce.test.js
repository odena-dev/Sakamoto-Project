import test from 'node:test';import assert from 'node:assert/strict';import {createHmac} from 'node:crypto';
import {validSignature,validatePayment,createPaystack} from '../src/services/paystack.js';import {nextState,deliveryInput} from '../src/services/commerce.js';import {deliverNotification} from '../src/services/notifications.js';
test('payment verification rejects amount/currency/reference/live mismatches and raw signatures',()=>{
 const payment={reference:'fixture-ref',expectedAmountKobo:10000};const data={reference:'fixture-ref',amount:10000,currency:'NGN',domain:'test',status:'success'};assert.equal(validatePayment(data,payment),'success');
 for(const change of [{amount:100},{currency:'USD'},{reference:'other'},{domain:'live'}])assert.throws(()=>validatePayment({...data,...change},payment),{code:'PAYMENT_MISMATCH'});
 const raw=Buffer.from('{"event":"fixture"}');const key='fixture-only';const sig=createHmac('sha512',key).update(raw).digest('hex');assert.equal(validSignature(raw,sig,key),true);assert.equal(validSignature(Buffer.from('{}'),sig,key),false);assert.equal(validSignature(raw,'invalid',key),false);
});
test('strict fulfilment progression rejects unpaid/null/skips/backwards/repeats',()=>{assert.equal(nextState('Confirmed','Preparing'),true);assert.equal(nextState('Preparing','Out for delivery'),true);assert.equal(nextState('Out for delivery','Delivered'),true);for(const pair of [[null,'Confirmed'],['Confirmed','Delivered'],['Delivered','Preparing'],['Preparing','Preparing']])assert.equal(nextState(...pair),false);});
test('delivery is bounded and whitelisted; missing payment configuration and email fail closed',async()=>{const delivery={fullName:'Fixture',email:'fixture@example.test',phone:'00000000000',address:'Test address',city:'Lagos',state:'Lagos'};assert.equal(deliveryInput(delivery).fullName,'Fixture');assert.throws(()=>deliveryInput({...delivery,role:'admin'}));assert.throws(()=>deliveryInput({...delivery,email:'invalid'}));await assert.rejects(createPaystack('sk_live_fixture').verify('fixture'),{code:'PAYMENT_NOT_CONFIGURED'});assert.equal((await deliverNotification('fixture',{})).state,'disabled');});

test('commerce HTTP denies consumer admin updates, unverified checkout, forged callbacks and invalid webhook',async t=>{
 const {createApp}=await import('../src/app.js');const {once}=await import('node:events');const {randomToken}=await import('../src/auth/security.js');let calls=0, connections=0;
 const config={nodeEnv:'test',appOrigins:['http://localhost:5173'],paystackKey:'sk_test_fixture'};
 const guard=(req,res,next)=>{if(!req.get('X-Fixture-Role'))return res.sendStatus(401);req.user={_id:'fixture',role:req.get('X-Fixture-Role'),emailVerifiedAt:req.get('X-Fixture-Verified')?new Date():undefined};next();};
 const app=createApp({config,connect:async()=>{connections++;return{};},commerceOptions:{guard,indexCheck:async()=>{},service:{checkout:async()=>{calls++;return{};},verify:async()=>{calls++;return{order:{paymentStatus:'pending'}};},advance:async()=>{calls++;return{};}}}});
 const server=app.listen(0,'127.0.0.1');t.after(()=>new Promise(r=>server.close(r)));await once(server,'listening');const base=`http://127.0.0.1:${server.address().port}/api`;
 assert.equal((await fetch(base+'/orders')).status,401);assert.equal((await fetch(base+'/admin/orders',{headers:{'X-Fixture-Role':'consumer'}})).status,403);
 const token=randomToken();const headers={'Content-Type':'application/json','X-Fixture-Role':'consumer',Origin:'http://localhost:5173','X-CSRF-Token':token,Cookie:`sakamoto_csrf=${token}`};
 assert.equal((await fetch(base+'/orders/checkout',{method:'POST',headers,body:'{}'})).status,403);
 assert.equal((await fetch(base+'/payments/verify',{method:'POST',headers:{'Content-Type':'application/json','X-Fixture-Role':'consumer'},body:JSON.stringify({reference:'fixture'})})).status,403);
 const beforeWebhook=connections;
 assert.equal((await fetch(base+'/webhooks/paystack',{method:'POST',headers:{'Content-Type':'application/json'},body:'{"event":"charge.success","data":{"reference":"fixture"}}'})).status,401);assert.equal(calls,0);
 assert.equal(connections,beforeWebhook,'rejected events must not query Atlas');
 const body=JSON.stringify({event:'charge.success',data:{reference:'fixture'}});const signature=createHmac('sha512',config.paystackKey).update(body).digest('hex');
 assert.equal((await fetch(base+'/webhooks/paystack',{method:'POST',headers:{'Content-Type':'application/json','x-paystack-signature':signature},body})).status,200);assert.equal(calls,1);
 assert.equal(connections,beforeWebhook+1);
});

test('checkout accepts the same 36 states and FCT as the form and validates manually entered towns', async () => {
  const { NIGERIAN_STATES: serverStates } = await import('../src/data/nigerianStates.js');
  const { NIGERIAN_STATES: formStates } = await import('../../frontend/src/data/nigerianStates.js');
  assert.deepEqual(serverStates, formStates);
  assert.equal(new Set(serverStates).size, 37);
  assert.ok(serverStates.includes('Federal Capital Territory'));

  const fields = {
    fullName: 'Fixture', email: 'fixture@example.test', phone: '08000000000',
    address: '12 Example Street', city: '  Example Town  ', notes: ' Ring the bell ',
  };
  for (const state of formStates) {
    const delivery = deliveryInput({ ...fields, state });
    assert.equal(delivery.state, state);
    assert.equal(delivery.city, 'Example Town');
    assert.equal(delivery.address, fields.address);
    assert.equal(delivery.notes, 'Ring the bell');
  }
  assert.equal(deliveryInput({ ...fields, state: 'Lagos State' }).state, 'Lagos State');
  for (const change of [{ state: '' }, { state: 'Outside Nigeria' }, { city: ' ' }, { city: 'x'.repeat(501) }]) {
    assert.throws(() => deliveryInput({ ...fields, state: 'Abia', ...change }), { code: 'VALIDATION_ERROR' });
  }
});

test('customer order detail is scoped to the signed-in owner', async t => {
  const { createApp } = await import('../src/app.js');
  const { once } = await import('node:events');
  const { default: Order } = await import('../src/models/Order.js');
  const { default: Payment } = await import('../src/models/Payment.js');
  const orderId = '000000000000000000000001';
  const ownerId = '000000000000000000000002';
  const otherId = '000000000000000000000003';
  t.mock.method(Order, 'findOne', async filter =>
    filter._id === orderId && filter.user === ownerId
      ? { _id: orderId, reference: 'fixture-ref', paymentStatus: 'paid' }
      : null
  );
  const paymentRead = t.mock.method(Payment, 'findOne', async () => null);
  const app = createApp({
    config: { nodeEnv:'test', appOrigins:['http://localhost:5173'] },
    connect: async () => ({}),
    commerceOptions: {
      guard(req, res, next) {
        req.user = { _id: req.get('X-Test-User'), role: 'consumer' };
        next();
      },
      indexCheck: async () => {},
    },
  });
  const server = app.listen(0, '127.0.0.1');
  t.after(() => new Promise(resolve => server.close(resolve)));
  await once(server, 'listening');
  const url = `http://127.0.0.1:${server.address().port}/api/orders/${orderId}`;

  const denied = await fetch(url, { headers: { 'X-Test-User': otherId } });
  assert.equal(denied.status, 404);
  assert.equal(paymentRead.mock.callCount(), 0);
  const allowed = await fetch(url, { headers: { 'X-Test-User': ownerId } });
  assert.equal(allowed.status, 200);
  assert.equal((await allowed.json()).order.reference, 'fixture-ref');
});
