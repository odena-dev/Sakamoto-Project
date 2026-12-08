import { FOOD_ITEMS } from '../../../frontend/src/data/foodData.js';
import MenuItem from '../models/MenuItem.js';

export function seedDocuments() {
  if (FOOD_ITEMS.length !== 16 || new Set(FOOD_ITEMS.map((item, displayOrder) => item.id)).size !== 16) throw new Error('Expected the original 16 unique dishes.');
  return FOOD_ITEMS.map((item, displayOrder) => ({
    _id: item.id, displayOrder, name: item.name, japaneseName: item.japaneseName,
    description: item.description, category: item.category,
    priceKobo: item.price * 100, imageUrl: item.image,
    ingredients: item.ingredients, prepTime: item.prepTime,
    spicy: item.spicy, featured: item.isPopular, available: true, removedAt: null,
  }));
}

export function assertSeedTarget(config, selectedDatabase) {
  if (config.nodeEnv !== 'development' || !selectedDatabase || selectedDatabase !== config.mongoDbName || !config.mongoUri) {
    throw new Error('Seed requires development mode, configured MongoDB and an explicit --database matching MONGODB_DB_NAME.');
  }
}

export async function seedMenu(Model = MenuItem) {
  const documents = seedDocuments();
  // Validate the complete source before any writes. Never convert previously stored prices.
  for (const doc of documents) await new Model(doc).validate();
  for (const doc of documents) {
    const { _id, ...fields } = doc;
    const now = new Date();
    fields.createdAt = now;
    fields.updatedAt = now;
    // Insert only: reruns preserve edited prices, availability and soft deletion.
    await Model.updateOne({ _id }, { $setOnInsert: fields }, { upsert: true, timestamps: false });
  }
  return documents.length;
}
