import test from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import { once } from 'node:events';
import { createApp } from '../src/app.js';
import { validateEnv } from '../src/config/env.js';
import { createDatabaseConnector } from '../src/db/connect.js';
import { jsonBody } from '../src/middleware/json.js';
import { errorHandler } from '../src/middleware/errors.js';

async function serve(t, app) {
  const server = app.listen(0, '127.0.0.1');
  t.after(() => new Promise(resolve => server.close(resolve)));
  await once(server, 'listening');
  return `http://127.0.0.1:${server.address().port}`;
}
const config = validateEnv({ NODE_ENV: 'test' });

test('environment validation rejects invalid or incomplete settings without disclosing values', () => {
  assert.equal(config.port, 3000);
  for (const env of [{PORT:'0'}, {PORT:'1.5'}, {NODE_ENV:'other'}, {MONGODB_URI:'secret'}, {MONGODB_URI:'mongodb://localhost',MONGODB_DB_NAME:'bad/name'}, {NODE_ENV:'production'}]) assert.throws(() => validateEnv(env));
  assert.equal(validateEnv({MONGODB_URI:'mongodb://localhost',MONGODB_DB_NAME:'sakamoto_test'}).mongoDbName,'sakamoto_test');
});
test('headers, structured 404, invalid JSON and body limit', async t => {
  const url = await serve(t, createApp({config}));
  let res = await fetch(url+'/api/not-a-feature');
  assert.equal(res.status,404);
  assert.equal(res.headers.get('x-powered-by'),null);
  assert.equal(res.headers.get('x-content-type-options'),'nosniff');
  assert.deepEqual(await res.json(),{error:{code:'NOT_FOUND',message:'Route not found.'}});
  res = await fetch(url+'/api/health', { headers: { Origin:'http://localhost:3000' } });
  assert.equal(res.headers.get('access-control-allow-origin'), null);
  res=await fetch(url+'/missing',{method:'POST',headers:{'Content-Type':'application/json'},body:'{'});
  assert.equal(res.status,400); assert.equal((await res.json()).error.code,'INVALID_JSON');
  res=await fetch(url+'/missing',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({data:'x'.repeat(103000)})});
  assert.equal(res.status,413);
});
test('readiness checks ping, reports failures safely and liveness stays independent', async t => {
  let calls=0;
  const url=await serve(t,createApp({config,connect:async()=>{calls++; throw new Error('mongodb://secret');}}));
  assert.equal((await fetch(url+'/api/health')).status,200); assert.equal(calls,0);
  const res=await fetch(url+'/api/ready'); assert.equal(res.status,503);
  assert.ok(!(await res.text()).includes('secret'));
  let pinged=false;
  const good=await serve(t,createApp({config,connect:async()=>({db:{admin:()=>({ping:async()=>{pinged=true;}})}})}));
  assert.deepEqual(await (await fetch(good+'/api/ready')).json(),{status:'ready'}); assert.ok(pinged);
});
test('raw webhook bytes are retained; arbitrary server errors are redacted', async t => {
  const app=express(); app.use(jsonBody);
  app.post('/api/webhooks/paystack',(req,res)=>res.json({raw:req.rawBody.toString('hex')}));
  app.get('/error',()=>{throw new Error('secret-token');}); app.use(errorHandler);
  const url=await serve(t,app); const body='{ "event": "test" }';
  const res=await fetch(url+'/api/webhooks/paystack',{method:'POST',headers:{'Content-Type':'application/json'},body});
  assert.deepEqual(await res.json(),{raw:Buffer.from(body).toString('hex')});
  const error=await fetch(url+'/error'); assert.equal(error.status,500); assert.ok(!(await error.text()).includes('secret'));
});
test('database connects coalesce, warm connection reuses, failure permits a fresh attempt', async()=>{
  let calls=0; let fail=true;
  const driver={connection:{readyState:0},connect:async()=>{calls++; await new Promise(resolve=>setTimeout(resolve,5)); if(fail) throw new Error('secret'); driver.connection.readyState=1;}};
  const connect=createDatabaseConnector(driver);
  const cfg={mongoUri:'mongodb://test',mongoDbName:'sakamoto_test'};
  await assert.rejects(connect(cfg),{code:'DATABASE_UNAVAILABLE'});
  fail=false;
  await Promise.all([connect(cfg),connect(cfg)]); await connect(cfg);
  assert.equal(calls,2);
});


test('duplicate keys, model errors and unsupported encodings receive safe error shapes', async t => {
  const app=express();
  app.use(jsonBody);
  app.get('/duplicate',()=>{throw Object.assign(new Error('secret@example.test'),{code:11000});});
  app.get('/invalid-model',()=>{throw Object.assign(new Error('secret input'),{name:'ValidationError'});});
  app.use(errorHandler);
  const url=await serve(t,app);
  for(const [path,status,code] of [['/duplicate',409,'CONFLICT'],['/invalid-model',400,'VALIDATION_ERROR']]) {
    const res=await fetch(url+path); assert.equal(res.status,status);
    const body=await res.json(); assert.equal(body.error.code,code); assert.ok(!JSON.stringify(body).includes('secret'));
  }
  const res=await fetch(url+'/body',{method:'POST',headers:{'Content-Type':'application/json','Content-Encoding':'gzip'},body:'{}'});
  assert.equal(res.status,415); assert.equal((await res.json()).error.code,'UNSUPPORTED_ENCODING');
});
