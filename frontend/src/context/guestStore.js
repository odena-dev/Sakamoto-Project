import { readGuestCart } from './cartCatalogue.js';
export const GUEST_KEY = 'sakamoto_cart';
export function guestRecord(storage) {
  const raw = storage.getItem(GUEST_KEY);
  let saved;
  try { saved = JSON.parse(raw ?? '[]'); } catch { saved = []; }
  if (saved?.version === 2 && saved.pending && (!saved.pending.accountId || !saved.pending.mergeId || !Array.isArray(saved.pending.snapshot) || !Array.isArray(saved.pending.items))) throw new Error('Guest transfer data needs review. Your saved cart was not overwritten.');
  return { version: 2, items: readGuestCart(storage), ...(saved?.version === 2 && saved.pending ? { pending: saved.pending } : {}) };
}
export function subtractSnapshot(items, snapshot) {
  const counts = new Map(snapshot.map(item => [item.id, item.quantity]));
  return items.map(item => ({ ...item, quantity: Math.max(0, item.quantity - (counts.get(item.id) ?? 0)) })).filter(item => item.quantity > 0);
}
export function visibleGuest(record) { return record.pending ? subtractSnapshot(record.items, record.pending.snapshot) : record.items; }
export function storeGuestChange(storage, change) {
  const record = guestRecord(storage);
  const changed = change(visibleGuest(record));
  // Pending quantities are reserved for their original account; later guest additions stay separate.
  const combined = new Map(changed.map(item => [item.id, { ...item }]));
  for (const item of record.pending?.snapshot ?? []) {
    const extra = combined.get(item.id);
    combined.set(item.id, { ...(extra ?? item), quantity: item.quantity + (extra?.quantity ?? 0) });
  }
  storage.setItem(GUEST_KEY, JSON.stringify({ ...record, items: [...combined.values()] }));
  return changed;
}
export async function guestLock(callback) {
  if (globalThis.navigator?.locks) return navigator.locks.request('sakamoto-guest-cart', callback);
  // Current supported local browsers provide Web Locks; fail closed for merge writes otherwise.
  throw new Error('This browser cannot safely synchronize guest carts across tabs. Use a current browser.');
}
