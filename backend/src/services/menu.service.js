import MenuItem from '../models/MenuItem.js';
import { HttpError } from '../middleware/errors.js';

export function publicMenuItem(item) {
  const { _id, name, japaneseName, description, category, priceKobo, imageUrl, ingredients, prepTime, spicy, featured, available } = item;
  return { id: _id, name, japaneseName, description, category, priceKobo, imageUrl, ingredients, prepTime, spicy, featured, available };
}

export function createMenuService(Model = MenuItem) {
  return {
    async list({ search, category } = {}) {
      const items = await Model.find({ removedAt: null }).sort({ displayOrder: 1, _id: 1 }).lean();
      // Literal comparisons avoid treating user input as MongoDB operators/regular expressions.
      return items.filter(item => (!category || item.category === category) &&
        (!search || [item.name, item.description, item.category].some(value => value.toLowerCase().includes(search.toLowerCase()))))
        .map(publicMenuItem);
    },
    async detail(id) {
      if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)) throw new HttpError(404, 'NOT_FOUND', 'Dish not found.');
      const item = await Model.findOne({ _id: id, removedAt: null }).lean();
      if (!item) throw new HttpError(404, 'NOT_FOUND', 'Dish not found.');
      return publicMenuItem(item);
    },
  };
}
