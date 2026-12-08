import test from 'node:test';
import assert from 'node:assert/strict';
import { AccountCart } from '../../frontend/src/context/accountCart.js';
import { guestRecord, visibleGuest, storeGuestChange } from '../../frontend/src/context/guestStore.js';

function storage() {const map=new Map();return{getItem:key=>map.get(key)??null,setItem:(key,value)=>map.set(key,value)};}
const guest={id:'salmon-sushi',name:'Fake Sushi',price:18500,quantity:2};
const remote=(owner,quantity=0,revision=0)=>({cart:{userId:owner,revision,items:quantity?[{menuItemId:'salmon-sushi',name:'Fake Sushi',priceKobo:1850000,unitPriceKobo:1850000,available:true,quantity}]:[]},adjustments:[]});
test('unknown merge outcome retains durable ID and guest source; retry does not double transfer',async()=>{
 const saved=storage();saved.setItem('sakamoto_cart',JSON.stringify([guest]));let applied=false;let first=true;let mergeId;
 const request=async(path,options)=>{
  assert.equal(options.extraHeaders['X-Cart-Account'],'A');
  if(path.endsWith('/merge')){mergeId??=options.body.mergeId;assert.equal(options.body.mergeId,mergeId);applied=true;if(first){first=false;throw new Error('Response lost');}return remote('A',2,1);}
  return remote('A',applied?2:0,applied?1:0);
 };
 const make=()=>new AccountCart({accountId:'A',request,storage:saved,changed:()=>{},notify:()=>{},lock:async fn=>fn()});
 await assert.rejects(make().initialize());assert.equal(guestRecord(saved).items[0].quantity,2);assert.ok(guestRecord(saved).pending);
 const retry=make();await retry.initialize();assert.equal(retry.items()[0].quantity,2);assert.deepEqual(guestRecord(saved).items,[]);assert.equal(guestRecord(saved).pending,undefined);
});
test('pending transfer is account-bound and later guest additions survive cleanup',async()=>{
 const saved=storage();saved.setItem('sakamoto_cart',JSON.stringify([guest]));
 const a=new AccountCart({accountId:'A',request:async path=>{if(path.endsWith('/merge'))throw new Error('Offline');return remote('A');},storage:saved,changed:()=>{},notify:()=>{},lock:async fn=>fn()});
 await assert.rejects(a.initialize());storeGuestChange(saved,items=>[...items,{...guest,quantity:1}]);assert.equal(visibleGuest(guestRecord(saved))[0].quantity,1);
 let merges=0;const b=new AccountCart({accountId:'B',request:async path=>{if(path.endsWith('/merge'))merges++;return remote('B');},storage:saved,changed:()=>{},notify:()=>{},lock:async fn=>fn()});await b.initialize();assert.equal(merges,0);assert.deepEqual(b.items(),[]);
 const finish=new AccountCart({accountId:'A',request:async path=>remote('A',path.endsWith('/merge')?2:0,1),storage:saved,changed:()=>{},notify:()=>{},lock:async fn=>fn()});await finish.initialize();assert.equal(guestRecord(saved).items[0].quantity,1);
});
test('late account A responses cannot update account B UI or issue queued writes',async()=>{
 let resolve;let changed=0;let writes=0;const saved=storage();
 const a=new AccountCart({accountId:'A',storage:saved,request:async(path,options)=>{if(options.method==='PUT')writes++;return new Promise(done=>{resolve=done;});},notify:()=>{},changed:()=>changed++,lock:async fn=>fn()});
 const pending=a.initialize();await Promise.resolve();a.close();resolve(remote('A',2));await assert.rejects(pending);assert.equal(changed,0);
 await assert.rejects(a.run(()=>[]));assert.equal(writes,0);
});

test('failed account write keeps confirmed data and stale replacements are never silently replayed',async()=>{
 const saved=storage();let quantity=2;let revision=1;let writes=0;let failure='network';
 const request=async(path,options)=>{
  if(options.method==='PUT'){
   writes++;
   if(failure==='network')throw new Error('Offline');
   if(failure==='conflict'){const error=new Error('Changed elsewhere');error.code='REVISION_CONFLICT';throw error;}
   quantity=options.body.items[0].quantity;revision++;
  }
  return remote('A',quantity,revision);
 };
 const cart=new AccountCart({accountId:'A',request,storage:saved,changed:()=>{},notify:()=>{},lock:async fn=>fn()});await cart.initialize();
 await assert.rejects(cart.run(items=>items.map(item=>({...item,quantity:3}))));assert.equal(cart.items()[0].quantity,2);assert.equal(saved.getItem('sakamoto_cart'),null);
 quantity=5;revision=2;failure='conflict';await assert.rejects(cart.run(items=>items.map(item=>({...item,quantity:3}))));assert.equal(cart.items()[0].quantity,5);assert.equal(writes,2);
 failure=null;await cart.run(items=>items.map(item=>({...item,quantity:item.quantity+1})));assert.equal(quantity,6);
});
