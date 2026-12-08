import test from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import MenuItem from '../src/models/MenuItem.js';
import { FOOD_ITEMS } from '../../frontend/src/data/foodData.js';
import { seedDocuments, seedMenu, assertSeedTarget } from '../src/seed/menu.js';
import { createMenuService } from '../src/services/menu.service.js';
import { createApp } from '../src/app.js';

const config = { nodeEnv: 'test', port: 3000 };
function fixtureModel(records) {
  return {
    find(filter) {
      assert.deepEqual(filter, { removedAt: null });
      return { sort: () => ({ lean: async () => records.filter(item => item.removedAt === null) }) };
    },
    findOne(filter) {
      assert.equal(filter.removedAt, null);
      return { lean: async () => records.find(item => item._id === filter._id && item.removedAt === null) };
    },
  };
}
async function serve(t, app) {
  const server = app.listen(0, '127.0.0.1');
  t.after(() => new Promise(resolve => server.close(resolve)));
  await once(server, 'listening');
  return `http://127.0.0.1:${server.address().port}`;
}
test('seed maps all source fields, units and order exactly once', () => {
  const docs = seedDocuments();
  assert.equal(docs.length, 16);
  docs.forEach((doc, index) => {
    const source = FOOD_ITEMS[index];
    assert.equal(doc._id, source.id);
    assert.equal(doc.displayOrder, index);
    assert.equal(doc.priceKobo, source.price * 100);
    assert.equal(doc.imageUrl, source.image);
    assert.equal(doc.featured, source.isPopular);
    for (const key of ['name','japaneseName','description','category','ingredients','prepTime','spicy']) assert.deepEqual(doc[key], source[key]);
  });
});
test('seed repeat creates only 16 records and preserves edits/unavailability/removal', async () => {
  const stored = new Map();
  class Model extends MenuItem {
    static async updateOne(filter, update, options) {
      assert.deepEqual(options, { upsert: true, timestamps: false });
      assert.deepEqual(Object.keys(update), ['$setOnInsert']);
      if (!stored.has(filter._id)) stored.set(filter._id, { _id: filter._id, ...structuredClone(update.$setOnInsert) });
    }
  }
  await seedMenu(Model);
  const edited = stored.get('salmon-sushi');
  edited.priceKobo = 123; edited.available = false; edited.removedAt = new Date();
  const before = structuredClone([...stored]);
  await seedMenu(Model);
  assert.equal(stored.size, 16);
  assert.deepEqual([...stored], before);
});
test('seed refuses implicit/mismatched databases and non-development modes', () => {
  const cfg = { nodeEnv: 'development', mongoUri: 'mongodb://example.test', mongoDbName: 'fixture_dev' };
  assert.doesNotThrow(() => assertSeedTarget(cfg, 'fixture_dev'));
  for (const name of [undefined, '', 'other']) assert.throws(() => assertSeedTarget(cfg, name));
  assert.throws(() => assertSeedTarget({ ...cfg, nodeEnv: 'production' }, 'fixture_dev'));
});
test('public API filters removed dishes, exposes availability and handles errors', async t => {
  const records = seedDocuments();
  records[0].available = false;
  records[1].removedAt = new Date();
  const service = createMenuService(fixtureModel(records));
  const url = await serve(t, createApp({ config, connect: async () => ({}), menuService: service }));
  let res = await fetch(url + '/api/menu');
  assert.equal(res.status, 200);
  const { items } = await res.json();
  assert.equal(items.length, 15);
  assert.equal(items[0].available, false);
  assert.equal(items[0].id, 'salmon-sushi');
  assert.ok(!('_id' in items[0]) && !('removedAt' in items[0]));
  res = await fetch(url + '/api/menu?search=salmon&category=Sushi');
  assert.equal((await res.json()).items.length, 1);
  assert.equal((await fetch(url+'/api/menu?search=nonexistent').then(r=>r.json())).items.length,0);
  for (const id of ['missing-dish','california-roll','bad_id']) assert.equal((await fetch(url+'/api/menu/'+id)).status,404);
  res=await fetch(url+'/api/menu/salmon-sushi');
  assert.equal((await res.json()).item.available,false);
  assert.equal((await fetch(url+'/api/menu?search=a&search=b')).status,400);
});
test('database connection failure returns 503 instead of a static menu fallback', async t => {
  const url=await serve(t,createApp({config}));
  assert.equal((await fetch(url+'/api/menu')).status,503);
});
