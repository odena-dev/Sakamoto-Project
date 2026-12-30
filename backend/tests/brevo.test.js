import test from 'node:test';import assert from 'node:assert/strict';import {sendBrevo,verificationDelivery} from '../src/services/brevo.js';
const config={emailEnabled:true,verificationEmailEnabled:true,brevoKey:'fixture-key',brevoSender:'sender@example.test',emailRecipients:'fixture@example.test'};
test('Brevo verification sends escaped branded one-use link only to allowed recipient',async()=>{let calls=0;const deliver=verificationDelivery(config,async(url,options)=>{calls++;assert.equal(url,'https://api.brevo.com/v3/smtp/email');const body=JSON.parse(options.body);assert.match(body.htmlContent,/Verify email/);assert.match(body.textContent,/one-use/);assert.ok(body.htmlContent.includes('token=fixture'));return {ok:true,status:201,json:async()=>({messageId:'fixture'})};});assert.equal((await deliver({email:'fixture@example.test',link:'http://localhost:5173/verify-email#token=fixture'})).status,'sent');assert.equal((await deliver({email:'other@example.test',link:'fixture'})).status,'recipient_not_allowed');assert.equal(calls,1);});
test('Brevo failure/timeout/malformed acknowledgement never report delivery success',async()=>{const message={email:'fixture@example.test',subject:'Test',text:'Fixture'};assert.equal((await sendBrevo(config,message,async()=>({ok:false,status:401}))).status,'failed');assert.equal((await sendBrevo(config,message,async()=>{throw new Error('Timeout');})).status,'uncertain');assert.equal((await sendBrevo(config,message,async()=>({ok:true,status:201,json:async()=>({})}))).status,'uncertain');assert.equal((await sendBrevo({...config,emailEnabled:false},message)).status,'disabled');});

test('verification queues durable work without waiting on external delivery',async()=>{
 const {verificationQueue}=await import('../src/services/email-worker.js');let writes=0;const queue=verificationQueue(config,{updateOne:async(filter,update)=>{writes++;assert.deepEqual(filter.verificationMailState,{$nin:['pending','sending']});assert.equal(update.$set.verificationMailState,'pending');}});
 assert.equal((await queue({_id:'fixture',email:'fixture@example.test'})).status,'queued');assert.equal((await queue({_id:'other',email:'other@example.test'})).status,'recipient_not_allowed');assert.equal(writes,1);
});

test('production verification queues and sends to an address outside the test list', async () => {
 const { verificationQueue } = await import('../src/services/email-worker.js');
 const production = { ...config, emailAudience: 'customers' };
 const email = 'customer@example.test';
 let queued = 0;
 const queue = verificationQueue(production, { updateOne: async () => { queued++; } });
 assert.equal((await queue({ _id: 'customer', email })).status, 'queued');
 assert.equal((await queue({ _id: 'invalid', email: 'invalid' })).status, 'recipient_not_allowed');
 assert.equal(queued, 1);
 const deliver = verificationDelivery(production, async (_url, { body }) => {
  assert.deepEqual(JSON.parse(body).to, [{ email }]);
  return { status: 201, ok: true, json: async () => ({ messageId: 'fixture' }) };
 });
 assert.equal((await deliver({ email, link: 'https://shop.example.test/verify-email#token=fixture' })).status, 'sent');
});

test('overlapping queue deliveries claim a pending notification once and skip a changed state', async t => {
 const { deliverNotification } = await import('../src/services/notifications.js');
 const { default: Notification } = await import('../src/models/Notification.js');
 const { default: Order } = await import('../src/models/Order.js');
 let state = 'pending';
 let sends = 0;
 t.mock.method(Notification, 'findOneAndUpdate', async (filter, update) => {
   if (filter.state !== state) return null;
   state = update.$set.state;
   return { order: 'fixture', event: 'receipt' };
 });
 t.mock.method(Notification, 'updateOne', async (_filter, update) => { state = update.$set.state; });
 t.mock.method(Order, 'findById', async () => ({
   paymentStatus: 'paid', fulfilmentStatus: 'Confirmed', delivery: { email: 'fixture@example.test' },
   reference: 'fixture', items: [], totalKobo: 100, deliveryFeeKobo: 0,
 }));
 const send = async () => {
   sends++;
   return { status: 201, ok: true, json: async () => ({ messageId: 'fixture' }) };
 };
 const attempts = await Promise.all(Array.from({ length: 4 }, () => deliverNotification('fixture', config, send, 'pending')));
 assert.equal(attempts.filter(result => result.state === 'sent').length, 1);
 assert.equal(sends, 1);
 for (const previous of ['failed', 'uncertain', 'sending']) {
   state = previous;
   assert.equal((await deliverNotification('fixture', config, send, 'pending')).state, 'not_claimed');
 }
 assert.equal(sends, 1);
});

test('production order notifications go only to the verified owner', async t => {
 const { deliverNotification } = await import('../src/services/notifications.js');
 const { default: Notification } = await import('../src/models/Notification.js');
 const { default: Order } = await import('../src/models/Order.js');
 const { default: User } = await import('../src/models/User.js');
 const production = { ...config, emailAudience: 'customers' };
 const email = 'customer@example.test';
 let verifiedAt = new Date();
 let event;
 let sent = 0;
 t.mock.method(Notification, 'findOneAndUpdate', async () => ({ order: 'fixture', event }));
 t.mock.method(Notification, 'updateOne', async () => {});
 t.mock.method(Order, 'findById', async () => ({
  user: 'owner', paymentStatus: 'paid', fulfilmentStatus: 'Confirmed',
  delivery: { email: 'unverified-contact@example.test' }, reference: 'fixture',
  items: [], totalKobo: 100, deliveryFeeKobo: 0,
 }));
 t.mock.method(User, 'findById', async id => {
  assert.equal(id, 'owner');
  return { email, emailVerifiedAt: verifiedAt };
 });
 const send = async (_url, { body }) => {
  sent++;
  assert.deepEqual(JSON.parse(body).to, [{ email }]);
  assert.match(JSON.parse(body).subject, new RegExp(event));
  return { status: 201, ok: true, json: async () => ({ messageId: 'fixture' }) };
 };
 for (event of ['receipt', 'dispatch', 'delivery']) {
  assert.equal((await deliverNotification('fixture', production, send, 'pending')).state, 'sent');
 }
 verifiedAt = undefined;
 assert.equal((await deliverNotification('fixture', production, send, 'pending')).state, 'recipient_not_allowed');
 assert.equal(sent, 3);
});
