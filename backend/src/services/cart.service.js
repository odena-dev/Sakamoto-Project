import {randomUUID} from 'node:crypto';
import Cart from '../models/Cart.js';
import MenuItem from '../models/MenuItem.js';
import { HttpError } from '../middleware/errors.js';
import { tokenHash } from '../auth/security.js';
import { publicMenuItem } from './menu.service.js';

export function validateCartBody(body, merge = false) {
  const allowed = merge ? ['revision', 'items', 'mergeId'] : ['revision', 'items'];
  if (!body || Array.isArray(body) || Object.keys(body).some(key => !allowed.includes(key)) || !Number.isSafeInteger(body.revision) || body.revision < 0 || !Array.isArray(body.items) || body.items.length > 100) {
    throw new HttpError(400, 'VALIDATION_ERROR', 'Provide a revision and at most 100 distinct cart items.');
  }
  const ids = new Set();
  for (const item of body.items) {
    if (!item || Object.keys(item).some(key => !['menuItemId','quantity','unitPriceKobo'].includes(key)) || typeof item.menuItemId !== 'string' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(item.menuItemId) || ids.has(item.menuItemId) || !Number.isSafeInteger(item.quantity) || item.quantity < 1 || item.quantity > 999 || (item.unitPriceKobo !== undefined && (!Number.isSafeInteger(item.unitPriceKobo) || item.unitPriceKobo < 0))) {
      throw new HttpError(400, 'VALIDATION_ERROR', 'Cart quantities must be integers from 1 to 999 with distinct dish IDs.');
    }
    ids.add(item.menuItemId);
  }
  if (merge && (typeof body.mergeId !== 'string' || !/^[a-zA-Z0-9-]{8,128}$/.test(body.mergeId))) throw new HttpError(400, 'VALIDATION_ERROR', 'A stable merge ID is required.');
}

export function reconcileItems(items, menu) {
  const byId = new Map(menu.map(item => [item._id, item]));
  const kept = []; const adjustments = [];
  for (const item of items) {
    const dish = byId.get(item.menuItem);
    if (!dish || dish.removedAt) { adjustments.push({ menuItemId: item.menuItem, reason: 'removed' }); continue; }
    if (!dish.available) { adjustments.push({ menuItemId: item.menuItem, reason: 'unavailable' }); continue; }
    if (item.unitPriceKobo !== undefined && item.unitPriceKobo !== dish.priceKobo) adjustments.push({ menuItemId: item.menuItem, reason: 'price_changed', priceKobo: dish.priceKobo });
    kept.push({ menuItem: dish._id, quantity: item.quantity, unitPriceKobo: dish.priceKobo });
  }
  return { items: kept, adjustments };
}
const sameItems = (a, b) => JSON.stringify(a.map(item => [item.menuItem, item.quantity, item.unitPriceKobo,item.lineId,item.addedTotal])) === JSON.stringify(b.map(item => [item.menuItem, item.quantity, item.unitPriceKobo,item.lineId,item.addedTotal]));
const conflict = () => new HttpError(409, 'REVISION_CONFLICT', 'Your cart changed elsewhere. The latest cart has been loaded; review it and retry your change.');
function replayAdjustments(receipt, current, menu) {
  const byId = new Map(menu.map(item => [item._id, item]));
  const adjustments = new Map();
  for (const item of [...(receipt?.adjustments ?? []), ...current]) {
    const dish = byId.get(item.menuItemId);
    if (item.reason === 'price_changed' && (!dish || dish.removedAt || !dish.available)) continue;
    adjustments.set(`${item.menuItemId}:${item.reason}`, item.reason === 'price_changed' ? { ...item, priceKobo: dish.priceKobo } : item);
  }
  return [...adjustments.values()];
}

export function createCartService({ carts = Cart, menuItems = MenuItem } = {}) {
  async function ensure(user) {
    const existing=await carts.findOne({user}).lean();
    if(existing)return existing;
    try { await carts.updateOne({ user }, { $setOnInsert: { items: [], revision: 0, processedMergeIds: [], processedMerges: [] } }, { upsert: true }); }
    catch (error) { if (error.code !== 11000) throw error; }
    return carts.findOne({ user }).lean();
  }
  async function catalogue() { return menuItems.find({}).lean(); }
  function response(doc, menu, adjustments = []) {
    const byId = new Map(menu.map(item => [item._id, item]));
    const items = doc.items.map(item => ({ ...publicMenuItem(byId.get(item.menuItem)), menuItemId: item.menuItem, quantity: item.quantity, unitPriceKobo: item.unitPriceKobo }));
    const subtotalKobo = items.reduce((sum, item) => sum + item.unitPriceKobo * item.quantity, 0);
    if (!Number.isSafeInteger(subtotalKobo)) throw new HttpError(400, 'VALIDATION_ERROR', 'Cart total exceeds the supported range.');
    return { cart: { userId: String(doc.user), revision: doc.revision, items, subtotalKobo }, adjustments };
  }
  async function operate(user, body, merge = false, write = false) {
    if (write) validateCartBody(body, merge);
    const fingerprint = merge ? tokenHash(JSON.stringify(body.items.map(item => [item.menuItemId, item.quantity, item.unitPriceKobo ?? null]).sort((a,b) => a[0].localeCompare(b[0])))) : undefined;
    for (let attempt = 0; attempt < 6; attempt++) {
      const doc = await ensure(user); const menu = await catalogue();
      const receipt = merge && doc.processedMerges?.find(item => item.id === body.mergeId);
      const alreadyMerged = merge && doc.processedMergeIds.includes(body.mergeId);
      if (receipt && receipt.fingerprint !== fingerprint) throw new HttpError(409, 'MERGE_ID_REUSED', 'This merge ID belongs to a different guest cart.');
      if (body && !alreadyMerged && doc.revision !== body.revision) throw conflict();
      let proposed = doc.items.map(item => ({ menuItem: item.menuItem, quantity: item.quantity, unitPriceKobo: item.unitPriceKobo }));
      if (body && !alreadyMerged) {
        const incoming = body.items.map(item => ({ menuItem: item.menuItemId, quantity: item.quantity, unitPriceKobo: item.unitPriceKobo }));
        if (merge) {
          const merged = new Map(proposed.map(item => [item.menuItem, item]));
          for (const item of incoming) {
            const old = merged.get(item.menuItem);
            const quantity = (old?.quantity ?? 0) + item.quantity;
            if (quantity > 999) throw new HttpError(400, 'QUANTITY_LIMIT', 'Merged quantity exceeds 999. Adjust the guest cart first.');
            merged.set(item.menuItem, { ...item, quantity, unitPriceKobo: old?.unitPriceKobo ?? item.unitPriceKobo });
          }
          proposed = [...merged.values()];
        } else {
          const old = new Map(proposed.map(item => [item.menuItem, item]));
          proposed = incoming.map(item => ({ ...item, unitPriceKobo: item.unitPriceKobo ?? old.get(item.menuItem)?.unitPriceKobo }));
        }
      }
      const reconciled = reconcileItems(proposed, menu);
      if (merge && !alreadyMerged) {
        // An overlapping account line may already have today's price. Still report a stale guest quote.
        const incoming = body.items.map(item => ({ menuItem: item.menuItemId, ...item }));
        for (const adjustment of reconcileItems(incoming, menu).adjustments) {
          if (!reconciled.adjustments.some(item => item.menuItemId === adjustment.menuItemId && item.reason === adjustment.reason)) reconciled.adjustments.push(adjustment);
        }
      }
      for(const item of reconciled.items){const old=doc.items.find(line=>line.menuItem===item.menuItem);item.lineId=old?.lineId??randomUUID();item.addedTotal=old?(old.addedTotal??old.quantity)+Math.max(0,item.quantity-old.quantity):item.quantity;}
      // Validate money before the write, never after committing unsupported totals.
      response({ ...doc, items: reconciled.items }, menu);
      const newMerge = merge && !alreadyMerged;
      if (doc.revision >= Number.MAX_SAFE_INTEGER || reconciled.items.length > 100) throw new HttpError(409, 'CART_LIMIT', 'Cart storage limits require review.');
      if ((!body || alreadyMerged) && sameItems(doc.items, reconciled.items)) {
        return response({ ...doc, items: reconciled.items }, menu, replayAdjustments(receipt, reconciled.adjustments, menu));
      }
      const filter = { user, revision: doc.revision, ...(newMerge ? { processedMergeIds: { $ne: body.mergeId } } : {}) };
      const update = { $set: { items: reconciled.items }, $inc: { revision: 1 } };
      if (newMerge) {
        update.$addToSet = { processedMergeIds: body.mergeId };
        update.$push = { processedMerges: { id: body.mergeId, fingerprint, adjustments: reconciled.adjustments } };
      }
      const saved = await carts.findOneAndUpdate(filter, update, { returnDocument: 'after', runValidators: true }).lean();
      if (saved) return response(saved, menu, replayAdjustments(alreadyMerged ? receipt : null, reconciled.adjustments, menu));
      // Re-read on a CAS race; repeated merges are recognized before revision checks.
    }
    throw conflict();
  }
  return { get: user => operate(user), put: (user, body) => operate(user, body, false, true), merge: (user, body) => operate(user, body, true, true) };
}
