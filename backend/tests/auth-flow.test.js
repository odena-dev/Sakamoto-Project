import test from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import User from '../src/models/User.js';
import { createApp } from '../src/app.js';
import { createAuthService } from '../src/auth/service.js';
import { requireSession, issueSession, revokeSession } from '../src/auth/sessions.js';
import { authRateLimit } from '../src/auth/rateLimit.js';

function fixtures() {
 const accounts=[];const sessions=[];let delivery;
 const query=value=>({select:async()=>value,then:(resolve,reject)=>Promise.resolve(value).then(resolve,reject)});
 const users={
  async create(fields){if(accounts.some(x=>x.email===fields.email))throw Object.assign(new Error('duplicate'),{code:11000});const user=new User(fields);await user.validate();accounts.push(user);return user;},
  findOne(filter){return query(accounts.find(user=>Object.entries(filter).every(([key,value])=>user[key]===value))??null);},
  async findById(id){return accounts.find(user=>String(user._id)===String(id));},
  async updateOne(filter,update){Object.assign(await this.findById(filter._id),update.$set);},
  async findByIdAndUpdate(id,update){const user=await this.findById(id);Object.assign(user,update.$set);await user.validate();return user;},
  async findOneAndUpdate(filter,update){const user=accounts.find(user=>user.verificationTokenHash===filter.verificationTokenHash&&user.verificationExpiresAt>filter.verificationExpiresAt.$gt);if(!user)return null;Object.assign(user,update.$set);for(const key of Object.keys(update.$unset??{}))user[key]=undefined;return user;},
 };
 const sessionModel={
  async create(fields){sessions.push(fields);},
  async findOne(filter){return sessions.find(s=>s.tokenHash===filter.tokenHash&&s.expiresAt>filter.expiresAt.$gt);},
  async deleteOne(filter){const index=sessions.findIndex(s=>s.tokenHash===filter.tokenHash);if(index>=0)sessions.splice(index,1);},
 };
 return {users,sessionModel,accounts,sessions,getDelivery:()=>delivery,
  service:createAuthService({users,origin:'http://localhost:5173',verifyGoogle:async()=>({subject:'fake-google',email:'demo@example.test',name:'Demo',emailVerified:true}),deliverVerification:async value=>{delivery=value;return{status:'mocked'};}})};
}
test('register/login/profile/verify/logout over HTTP with real cookie and CSRF middleware',async t=>{
 const f=fixtures();const config={nodeEnv:'test',appOrigins:['http://localhost:5173']};
 const app=createApp({config,connect:async()=>({}),authOptions:{indexGuard:async()=>{},service:f.service,users:f.users,limiter:(req,res,next)=>next(),sessionGuard:requireSession(config,{users:f.users,sessions:f.sessionModel}),sessionIssuer:(user,res,cfg)=>issueSession(user,res,cfg,f.sessionModel),sessionRevoker:(req,res,cfg)=>revokeSession(req,res,cfg,f.sessionModel)}});
 const server=app.listen(0,'127.0.0.1');t.after(()=>new Promise(resolve=>server.close(resolve)));await once(server,'listening');const base=`http://127.0.0.1:${server.address().port}/api`;const jar=new Map();let csrf;
 async function request(path,method='GET',body,secure=true){const response=await fetch(base+path,{method,headers:{Cookie:[...jar].map(([k,v])=>`${k}=${v}`).join('; '),...(secure?{Origin:'http://localhost:5173','X-CSRF-Token':csrf??''}:{}),'Content-Type':'application/json'},...(body?{body:JSON.stringify(body)}:{})});for(const cookie of response.headers.getSetCookie()){const pair=cookie.split(';')[0];const split=pair.indexOf('=');jar.set(pair.slice(0,split),pair.slice(split+1));}return response;}
 csrf=(await (await request('/auth/csrf')).json()).csrfToken;
 assert.equal((await request('/me')).status,401);
 assert.equal((await request('/auth/register','POST',{name:'Demo',email:'demo@example.test',password:'Fake-Passphrase-123!',role:'admin'})).status,400);
 let response=await request('/auth/register','POST',{name:'Demo',email:'demo@example.test',password:'Fake-Passphrase-123!'});assert.equal(response.status,201);let data=await response.json();assert.equal(data.user.emailVerified,false);assert.equal(data.user.role,'consumer');assert.equal(data.user.passwordHash,undefined);
 assert.equal((await request('/me')).status,200);assert.notEqual(f.sessions[0].tokenHash,jar.get('sakamoto_session'));
 assert.equal((await request('/me','PATCH',{role:'admin'})).status,400);
 assert.equal((await request('/me','PATCH',{name:'Changed',phone:'00000000000'},false)).status,403);
 response=await request('/me','PATCH',{name:'Changed',phone:'00000000000'});assert.equal((await response.json()).user.name,'Changed');
 const token=new URL(f.getDelivery().link).hash.slice('#token='.length);
 assert.notEqual(f.accounts[0].verificationTokenHash,token);
 assert.equal((await request('/auth/verify-email','POST',{token})).status,200);
 assert.equal((await request('/auth/verify-email','POST',{token})).status,400);
 assert.equal((await request('/me').then(r=>r.json())).user.emailVerified,true);
 assert.equal((await request('/auth/google','POST',{credential:'fake'})).status,409);
 assert.equal((await request('/auth/logout','POST')).status,204);assert.equal((await request('/me')).status,401);
 assert.equal((await request('/auth/login','POST',{email:'demo@example.test',password:'wrong-password'})).status,401);
 assert.equal((await request('/auth/login','POST',{email:'demo@example.test',password:'Fake-Passphrase-123!'})).status,200);
 f.sessions[0].expiresAt=new Date(0);assert.equal((await request('/me')).status,401);
});
test('shared rate counter limits after 30 attempts and fails closed',async()=>{
 let count=30;const middleware=authRateLimit({findOneAndUpdate:async()=>({count:++count})});
 await assert.rejects(middleware({ip:'127.0.0.1',body:{email:'demo@example.test'}},{set:()=>{}},()=>{}),{code:'RATE_LIMITED'});
 const failing=authRateLimit({findOneAndUpdate:async()=>{throw new Error('DB unavailable');}});await assert.rejects(failing({ip:'127.0.0.1'}, {},()=>{}));
});

test('verification resends share a mailbox rate limit across IP addresses', async () => {
 const buckets = new Map();
 const limiter = authRateLimit({ findOneAndUpdate: async ({ _id }) => {
  const count = (buckets.get(_id) ?? 0) + 1;
  buckets.set(_id, count);
  return { count };
 } });
 const user = { email: 'customer@example.test' };
 const run = ip => limiter({ ip, user }, { set() {} }, () => {});
 for (let i = 1; i <= 30; i++) await run(`192.0.2.${i}`);
 await assert.rejects(run('192.0.2.31'), { code: 'RATE_LIMITED' });
});


test('Google subject identity is stable and changed emails are not silently reassigned', async () => {
 const f=fixtures();const user=await f.service.google('fake-token');assert.ok(user.emailVerifiedAt);assert.equal(user.role,'consumer');
 assert.equal(String((await f.service.google('fake-token'))._id),String(user._id));
 user.email='changed@example.test';await assert.rejects(f.service.google('fake-token'),{code:'IDENTITY_CHANGED'});
});
test('verification delivery defaults to disabled and expired tokens cannot verify', async () => {
 const f=fixtures();const service=createAuthService({users:f.users,origin:'http://localhost:5173',verifyGoogle:async()=>{}});
 const result=await service.register({name:'Demo',email:'demo@example.test',password:'Fake-Passphrase-123!'});assert.equal(result.delivery.status,'disabled');assert.equal(result.user.emailVerifiedAt,undefined);
 await f.service.verification(result.user);const token=new URL(f.getDelivery().link).hash.slice('#token='.length);
 result.user.verificationExpiresAt=new Date(0);await assert.rejects(f.service.verifyEmail(token),{code:'VERIFICATION_INVALID'});
});
test('auth fails closed without required indexes and reuses successful verification', async () => {
 const {authIndexGuard}=await import('../src/auth/indexes.js');let reads=0;
 const indexes=list=>({collection:{listIndexes:()=>({toArray:async()=>{reads++;return list;}})}});
 const guard=authIndexGuard({users:indexes([{key:{email:1},unique:true},{key:{googleSubject:1},unique:true}]),sessions:indexes([{key:{tokenHash:1},unique:true},{key:{expiresAt:1},expireAfterSeconds:0}]),limits:indexes([{key:{expiresAt:1},expireAfterSeconds:0}])});
 await guard();await guard();assert.equal(reads,3);
 await assert.rejects(authIndexGuard({users:indexes([]),sessions:indexes([]),limits:indexes([])})(),{code:'AUTH_NOT_READY'});
});
