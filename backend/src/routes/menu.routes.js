import { Router } from 'express';
import { HttpError } from '../middleware/errors.js';
import { createMenuService } from '../services/menu.service.js';

export function createMenuRouter({ config, connect, service = createMenuService() }) {
  const router = Router();
  router.get('/', async (req, res) => {
    const filters = {};
    for (const key of Object.keys(req.query)) {
      if (!['search', 'category'].includes(key) || typeof req.query[key] !== 'string' || req.query[key].length > 200) {
        throw new HttpError(400, 'VALIDATION_ERROR', 'Invalid menu filter.');
      }
      filters[key] = req.query[key].trim();
    }
    await connect(config);
    res.json({ items: await service.list(filters) });
  });
  router.get('/:id', async (req, res) => {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(req.params.id)) throw new HttpError(404, 'NOT_FOUND', 'Dish not found.');
    await connect(config);
    res.json({ item: await service.detail(req.params.id) });
  });
  return router;
}
