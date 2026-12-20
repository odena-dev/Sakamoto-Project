import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import sharp from 'sharp';
import {createApp} from '../src/app.js';
import {randomToken} from '../src/auth/security.js';
import {validateMenuInput,createAdminMenuService} from '../src/services/admin-menu.service.js';
import {normalizeImage,createImageUpload,IMAGE_LIMIT} from '../src/services/image-upload.service.js';
import {nairaToKobo} from '../../frontend/src/api/price.js';
const dish={id:'fixture-sushi',name:'Fixture Sushi',description:'Test only',category:'Sushi',priceKobo:1850001,imageUrl:'https://example.test/food.webp',available:true,featured:false};
test('admin validation rejects escalation, malformed fields and fractional kobo; decimal UI conversion is exact',()=>{
 assert.equal(nairaToKobo('18500.01'),1850001);assert.equal(nairaToKobo('0.29'),29);
 for(const value of ['1.001','-1','1e3','Infinity'])assert.throws(()=>nairaToKobo(value));
 assert.equal(validateMenuInput(dish,true).priceKobo,1850001);
 for(const extra of [{priceKobo:1.2},{priceKobo:'100'},{available:'false'},{removedAt:null},{role:'admin'},{imageUrl:'javascript:alert(1)'},{name:''}])assert.throws(()=>validateMenuInput({...dish,...extra},true));
 assert.throws(()=>validateMenuInput({id:'changed'}));assert.throws(()=>validateMenuInput({}));
});
test('decoded upload accepts JPEG PNG WebP; rejects spoofed/corrupt/oversize bytes and missing access',async()=>{
 for(const type of ['jpeg','png','webp']){const bytes=await sharp({create:{width:2,height:2,channels:3,background:'red'}}).toFormat(type).toBuffer();const normalized=await normalizeImage(bytes);assert.equal((await sharp(normalized).metadata()).format,'webp');}
 for(const bytes of [Buffer.from('<svg></svg>'),Buffer.from('not a jpeg'),Buffer.from([255,216,255,0])])await assert.rejects(normalizeImage(bytes),{code:'INVALID_IMAGE'});
 await assert.rejects(normalizeImage(Buffer.alloc(IMAGE_LIMIT+1)),{code:'IMAGE_TOO_LARGE'});
 const bytes=await sharp({create:{width:2,height:2,channels:3,background:'red'}}).png().toBuffer();
 await assert.rejects(createImageUpload()(bytes),{code:'UPLOAD_NOT_CONFIGURED'});
 let calls=0;const result=await createImageUpload({token:'fixture-only',upload:async(path,buffer,options)=>{calls++;assert.equal(options.access,'public');assert.ok(path.startsWith('food/'));assert.ok(Buffer.isBuffer(buffer));return {url:'https://fixture.public.blob.vercel-storage.com/food/test.webp'};}})(bytes);assert.equal(calls,1);assert.ok(result.url.startsWith('https:'));
});
test('admin API enforces role on every verb including uploads; CSRF and soft deletion preserve historical fields',async t=>{
 let record={...dish,_id:dish.id,removedAt:null};let uploadCalls=0;
 const Model={find:()=>({sort:()=>({lean:async()=>[record]})}),create:async body=>({toObject:()=>body}),findOne:()=>({lean:async()=>record}),findOneAndUpdate:(query,update)=>({lean:async()=>{if(query.removedAt===null&&record.removedAt)return null;record={...record,...update.$set};return record;}})};
 const guard=(req,res,next)=>{const role=req.get('X-Test-Role');if(!role)return res.status(401).end();req.user={_id:'fixture',role};next();};
 const config={nodeEnv:'test',appOrigins:['http://localhost:5173']};
 const app=createApp({config,connect:async()=>({}),adminOptions:{guard,service:createAdminMenuService(Model),upload:async()=>{uploadCalls++;return {url:'https://example.test/test.webp'};}}});
 const server=app.listen(0,'127.0.0.1');t.after(()=>new Promise(resolve=>server.close(resolve)));await once(server,'listening');const base=`http://127.0.0.1:${server.address().port}/api/admin`;
 for(const [path,method]of [['/menu','GET'],['/menu','POST'],['/menu/fixture-sushi','PATCH'],['/menu/fixture-sushi','DELETE'],['/uploads','POST']]){assert.equal((await fetch(base+path,{method,headers:{'X-Test-Role':'consumer'}})).status,403);assert.equal((await fetch(base+path,{method})).status,401);}
 assert.equal(uploadCalls,0);assert.equal((await fetch(base+'/menu',{headers:{'X-Test-Role':'admin'}})).status,200);
 assert.equal((await fetch(base+'/menu',{method:'POST',headers:{'X-Test-Role':'admin'}})).status,403);
 const csrf=randomToken();const headers={'X-Test-Role':'admin',Origin:'http://localhost:5173','X-CSRF-Token':csrf,Cookie:`sakamoto_csrf=${csrf}`,'Content-Type':'application/json'};
 assert.equal((await fetch(base+'/menu',{method:'POST',headers,body:JSON.stringify(dish)})).status,201);
 assert.equal((await fetch(base+'/menu/fixture-sushi',{method:'PATCH',headers,body:JSON.stringify({priceKobo:1900001,featured:true})})).status,200);
 assert.equal(record.priceKobo,1900001);assert.equal((await fetch(base+'/menu/fixture-sushi',{method:'DELETE',headers})).status,204);assert.ok(record.removedAt);assert.equal(record.name,dish.name);assert.equal(record.available,false);
 assert.equal((await fetch(base+'/menu/fixture-sushi',{method:'PATCH',headers,body:JSON.stringify({available:true})})).status,404);
 assert.equal((await fetch(base+'/uploads',{method:'POST',headers,body:'{}'})).status,415);
});
