import test from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { createCartService, validateCartBody } from '../src/services/cart.service.js';
import { createApp } from '../src/app.js';
import { randomToken } from '../src/auth/security.js';

function fixture() {
  const documents=new Map();
  const menu=[{_id:'salmon-sushi',name:'Demo Sushi',description:'Fake dish',category:'Sushi',priceKobo:1850000,imageUrl:'https://example.test/food.png',available:true,removedAt:null},{_id:'miso-soup',name:'Demo Soup',priceKobo:550000,available:true,removedAt:null}];
  const carts={
    async updateOne({user},update){if(!documents.has(String(user)))documents.set(String(user),{user:String(user),...structuredClone(update.$setOnInsert)});},
    findOne({user}){return {lean:async()=>structuredClone(documents.get(String(user)))};},
    findOneAndUpdate(filter,update){return {lean:async()=>{
      await Promise.resolve();
      const doc=documents.get(String(filter.user));
      if(doc.revision!==filter.revision || filter.processedMergeIds && doc.processedMergeIds.includes(filter.processedMergeIds.$ne))return null;
      Object.assign(doc,structuredClone(update.$set));doc.revision+=update.$inc.revision;
      if(update.$addToSet)doc.processedMergeIds.push(update.$addToSet.processedMergeIds);
      if(update.$push)doc.processedMerges.push(structuredClone(update.$push.processedMerges));
      return structuredClone(doc);
    }};},
  };
  const menuItems={find:()=>({lean:async()=>structuredClone(menu)})};
  return {documents,menu,service:createCartService({carts,menuItems})};
}
const line=(quantity=1,price=1850000)=>({menuItemId:'salmon-sushi',quantity,unitPriceKobo:price});
test('repeat and concurrent identical merges apply guest quantities once',async()=>{
 const {service}=fixture();await service.get('A');
 const body={revision:0,mergeId:'merge-once-123',items:[line(2)]};
 const results=await Promise.all(Array.from({length:8},()=>service.merge('A',body)));
 for(const result of results){assert.equal(result.cart.items[0].quantity,2);assert.equal(result.cart.revision,1);}
 assert.equal((await service.merge('A',body)).cart.items[0].quantity,2);
 await assert.rejects(service.merge('A',{...body,items:[line(3)]}),{code:'MERGE_ID_REUSED'});
});
test('cross-device writes reject stale revisions and distinct merges do not lose updates',async()=>{
 const {service}=fixture();await service.get('A');
 const results=await Promise.allSettled([service.put('A',{revision:0,items:[line(2)]}),service.put('A',{revision:0,items:[line(3)]})]);
 assert.equal(results.filter(result=>result.status==='fulfilled').length,1);
 assert.equal(results.find(result=>result.status==='rejected').reason.code,'REVISION_CONFLICT');
 const latest=await service.get('A');
 await service.merge('A',{revision:latest.cart.revision,mergeId:'second-merge-123',items:[line(2)]});
 assert.equal((await service.get('A')).cart.items[0].quantity,latest.cart.items[0].quantity+2);
 assert.equal((await service.get('B')).cart.items.length,0);
});
test('refresh uses server prices, removes unavailable/removed records, returns adjustments',async()=>{
 const {service,menu}=fixture();await service.merge('A',{revision:0,mergeId:'availability-123',items:[line(2,1),{menuItemId:'miso-soup',quantity:1}]});
 menu[0].priceKobo=1900000;menu[1].available=false;
 const updated=await service.get('A');assert.equal(updated.cart.subtotalKobo,3800000);
 assert.ok(updated.adjustments.some(item=>item.reason==='price_changed'));assert.ok(updated.adjustments.some(item=>item.reason==='unavailable'));
 menu[0].removedAt=new Date();const removed=await service.get('A');assert.deepEqual(removed.cart.items,[]);assert.equal(removed.adjustments[0].reason,'removed');
});
test('cart shape and safe quantity/money constraints reject malformed input',()=>{
 for(const quantity of [0,-1,1.5,1000,'2'])assert.throws(()=>validateCartBody({revision:0,items:[line(quantity)]}));
 assert.throws(()=>validateCartBody({revision:0,user:'another-account',items:[]}));
 assert.throws(()=>validateCartBody({revision:0,items:[line(),line()]}));
 assert.throws(()=>validateCartBody({revision:0,mergeId:'short',items:[]},true));
});
test('write operations require a body even when invoked without JSON',async()=>{
 const {service}=fixture();
 await assert.rejects(service.put('A'),{code:'VALIDATION_ERROR'});
 await assert.rejects(service.merge('A'),{code:'VALIDATION_ERROR'});
});
test('HTTP cart is session-owned, protects mutations with CSRF and rejects stale account headers',async t=>{
 const f=fixture();const config={nodeEnv:'test',appOrigins:['http://localhost:5173']};
 const guard=(req,res,next)=>{if(req.get('X-Test-Session')==='A'){req.user={_id:'A'};next();}else res.status(401).json({error:{code:'UNAUTHENTICATED'}});};
 const app=createApp({config,connect:async()=>({}),cartOptions:{service:f.service,guard,indexCheck:async()=>{}}});
 const server=app.listen(0,'127.0.0.1');t.after(()=>new Promise(resolve=>server.close(resolve)));await once(server,'listening');const base=`http://127.0.0.1:${server.address().port}/api/cart`;
 assert.equal((await fetch(base)).status,401);
 assert.equal((await fetch(base,{headers:{'X-Test-Session':'A','X-Cart-Account':'B'}})).status,409);
 const headers={'X-Test-Session':'A','X-Cart-Account':'A','Content-Type':'application/json'};
 assert.equal((await fetch(base,{method:'PUT',headers,body:JSON.stringify({revision:0,items:[]})})).status,403);
 const csrf=randomToken();Object.assign(headers,{Origin:'http://localhost:5173','X-CSRF-Token':csrf,Cookie:`sakamoto_csrf=${csrf}`});
 const response=await fetch(base+'/merge',{method:'POST',headers,body:JSON.stringify({revision:0,mergeId:'http-merge-123',items:[line(1)]})});
 assert.equal(response.status,200);assert.equal((await response.json()).cart.userId,'A');
});

test('different concurrent merge IDs conflict, then preserve both transfers on retry',async()=>{
 const {service}=fixture();await service.get('A');
 const bodies=['device-one-123','device-two-123'].map(mergeId=>({revision:0,mergeId,items:[line(2)]}));
 const results=await Promise.allSettled(bodies.map(body=>service.merge('A',body)));
 const rejected=results.findIndex(result=>result.status==='rejected');assert.notEqual(rejected,-1);
 assert.equal(results[rejected].reason.code,'REVISION_CONFLICT');
 const latest=await service.get('A');await service.merge('A',{...bodies[rejected],revision:latest.cart.revision});
 assert.equal((await service.get('A')).cart.items[0].quantity,4);
});
test('stale guest price reports an adjustment even when the overlapping account price is current',async()=>{
 const {service}=fixture();await service.put('A',{revision:0,items:[line(1)]});
 const result=await service.merge('A',{revision:1,mergeId:'stale-guest-price',items:[line(2,100)]});
 assert.equal(result.cart.items[0].quantity,3);assert.equal(result.cart.subtotalKobo,5550000);
 assert.ok(result.adjustments.some(item=>item.reason==='price_changed'));
});

test('merge replay keeps adjustment notices but never returns an obsolete price quote',async()=>{
 const {service,menu}=fixture();const body={revision:0,mergeId:'replay-current-price',items:[line(1,1)]};
 await service.merge('A',body);menu[0].priceKobo=1900000;await service.get('A');
 const replay=await service.merge('A',body);assert.equal(replay.cart.items[0].quantity,1);
 assert.deepEqual(replay.adjustments,[{menuItemId:'salmon-sushi',reason:'price_changed',priceKobo:1900000}]);
});
