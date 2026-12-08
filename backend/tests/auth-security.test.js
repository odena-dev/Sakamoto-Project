import test from 'node:test';
import assert from 'node:assert/strict';
import { hashPassword, checkPassword, validatePassword, tokenHash, randomToken, readCookie, cookieSettings, protectMutation, publicUser, validFields } from '../src/auth/security.js';

test('password hash verifies correct credentials, rejects incorrect ones and avoids bcrypt truncation', async () => {
 const hash=await hashPassword('Fake-Passphrase-123!');
 assert.notEqual(hash,'Fake-Passphrase-123!');
 assert.ok(await checkPassword('Fake-Passphrase-123!',hash));
 assert.equal(await checkPassword('wrong-password',hash),false);
 assert.throws(()=>validatePassword('short'));
 assert.throws(()=>validatePassword('é'.repeat(40)));
});
test('random session credentials hash to a different fingerprint; cookies reject ambiguity',()=>{
 const token=randomToken(); assert.equal(token.length,64); assert.notEqual(tokenHash(token),token);
 assert.equal(readCookie({headers:{cookie:'sid=a; sid=b'}},'sid'),undefined);
 const prod=cookieSettings({nodeEnv:'production'}); assert.ok(prod.options.secure&&prod.options.httpOnly);assert.ok(prod.sessionName.startsWith('__Host-'));
 assert.equal(cookieSettings({nodeEnv:'development'}).options.secure,false);
});
test('CSRF protection requires exact trusted origin and matching cookie/header',()=>{
 const token=randomToken();const protect=protectMutation({nodeEnv:'test',appOrigins:['http://localhost:5173']});
 let result;
 const req={headers:{cookie:`sakamoto_csrf=${token}`},get:name=>({'Origin':'http://localhost:5173','X-CSRF-Token':token}[name])};
 protect(req,{},error=>{result=error;});assert.equal(result,undefined);
 protect({...req,get:name=>name==='Origin'?'https://evil.example':token},{},error=>{result=error;});assert.equal(result.code,'CSRF_FAILED');
});
test('public fields hide credential hashes and registration rejects browser roles',()=>{
 assert.throws(()=>validFields({name:'Demo',email:'demo@example.test',password:'Fake-Passphrase-123!',role:'admin'},['name','email','password'],['name','email','password']));
 const user=publicUser({_id:'fake',name:'Demo',email:'demo@example.test',role:'consumer',passwordHash:'secret',tokenHash:'secret'});
 assert.equal(user.passwordHash,undefined); assert.equal(user.tokenHash,undefined);
});

test('session middleware rejects expired/missing sessions; logout revokes only presented token', async () => {
 const {requireSession,revokeSession,requireAdmin,requireVerifiedEmail}=await import('../src/auth/sessions.js');
 const config={nodeEnv:'test'}; const token=randomToken();const req={headers:{cookie:`sakamoto_session=${token}`}};
 const expired=requireSession(config,{sessions:{findOne:async query=>{assert.ok(query.expiresAt.$gt instanceof Date);return null;}},users:{}});
 await assert.rejects(expired(req,{},()=>{}),{code:'UNAUTHENTICATED'});
 let revoked;
 await revokeSession(req,{clearCookie:(name,settings)=>{assert.equal(name,'sakamoto_session');assert.equal(settings.path,'/');}},config,{deleteOne:async query=>{revoked=query.tokenHash;}});
 assert.equal(revoked,tokenHash(token));
 let error; requireAdmin({user:{role:'consumer'}},{},e=>{error=e;});assert.equal(error.code,'FORBIDDEN');
 requireVerifiedEmail({user:{}},{},e=>{error=e;});assert.equal(error.code,'EMAIL_UNVERIFIED');
});
test('Google verifier requires library success plus expected identity claims', async () => {
 const {createGoogleVerifier}=await import('../src/auth/google.js');
 const claims={sub:'fake-subject',email:'demo@gmail.com',email_verified:true,aud:'fake-client',iss:'https://accounts.google.com',exp:Math.floor(Date.now()/1000)+1000};
 const verifier=payload=>createGoogleVerifier('fake-client',{verifyIdToken:async options=>{assert.equal(options.audience,'fake-client');return{getPayload:()=>payload};}});
 assert.equal((await verifier(claims)('fake-credential')).subject,'fake-subject');
 for(const patch of [{aud:'wrong'},{iss:'https://evil.example'},{exp:1},{email_verified:false}]) await assert.rejects(verifier({...claims,...patch})('fake-credential'),{code:'GOOGLE_INVALID'});
 await assert.rejects(createGoogleVerifier('fake-client',{verifyIdToken:async()=>{throw new Error('invalid signature');}})('fake'),{code:'GOOGLE_INVALID'});
 const thirdParty=await verifier({...claims,email:'demo@example.test'})('fake');assert.equal(thirdParty.emailVerified,false);
});
