import test from 'node:test';
import assert from 'node:assert/strict';
import { toLegacyFood } from '../../frontend/src/api/menu.js';
import { readGuestCart, reconcileCart } from '../../frontend/src/context/cartCatalogue.js';

test('API kobo converts to existing naira UI once, preserving guest IDs/quantities', () => {
  const old=[{id:'salmon-sushi',price:18500,quantity:2}];
  const loaded=readGuestCart({getItem:()=>JSON.stringify(old)});
  const menu=[toLegacyFood({id:'salmon-sushi',priceKobo:1850000,available:true})];
  const once=reconcileCart(loaded,menu);
  assert.equal(once[0].price,18500);
  assert.equal(once[0].quantity,2);
  assert.deepEqual(reconcileCart(once,menu),once);
  assert.equal(reconcileCart(loaded,[])[0].available,false);
  assert.equal(reconcileCart(loaded,[{...menu[0],available:false}])[0].available,false);
});
test('invalid cart storage and invalid API money do not become purchase inputs',()=>{
  assert.deepEqual(readGuestCart({getItem:()=>'{'}),[]);
  assert.deepEqual(readGuestCart({getItem:()=>'{}'}),[]);
  assert.throws(()=>toLegacyFood({id:'bad',priceKobo:1.5,available:true}));
});
