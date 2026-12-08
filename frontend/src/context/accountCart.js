import { toLegacyFood } from '../api/menu.js';
import { guestRecord, GUEST_KEY, guestLock, subtractSnapshot } from './guestStore.js';

export function apiCartItems(items) {
  return items.map(item => ({ menuItemId: item.id, quantity: item.quantity, unitPriceKobo: Math.round(item.price * 100) }));
}
export class AccountCart {
  constructor({ accountId, request, storage, notify, changed, lock = guestLock }) {
    Object.assign(this, { accountId, request, storage, notify, changed, lock });
    this.closed = false; this.cart = null; this.queue = Promise.resolve(); this.pendingActions = 0;
  }
  get busy() { return this.pendingActions > 0 || Boolean(this.initializing); }
  close() { this.closed = true; }
  async call(path = '', method = 'GET', body) {
    if (this.closed) throw new Error('Account changed.');
    const result = await this.request(`/cart${path}`, { method, body, extraHeaders: { 'X-Cart-Account': this.accountId } });
    if (this.closed || result.cart.userId !== this.accountId) throw new Error('Account changed.');
    this.cart = result.cart;
    if (result.adjustments.length) this.notify(result.adjustments.map(item => `${item.menuItemId.replaceAll('-', ' ')}: ${item.reason === 'price_changed' ? 'price updated.' : 'unavailable or removed; excluded from cart.'}`).join(' '));
    this.changed(this.items());
    return result;
  }
  items() { return (this.cart?.items ?? []).map(item => ({ ...toLegacyFood({ ...item, id: item.menuItemId, priceKobo: item.unitPriceKobo }), quantity: item.quantity })); }
  initialize() {
    if (this.initializing) return this.initializing;
    this.initializing = this.initializeOnce().finally(() => { this.initializing = null; });
    return this.initializing;
  }
  async initializeOnce() {
    await this.call();
    const pending = await this.lock(() => {
      if (this.closed) throw new Error('Account changed.');
      const record = guestRecord(this.storage);
      if (record.pending) return record.pending;
      if (!record.items.length) return null;
      const intent = { accountId: this.accountId, mergeId: crypto.randomUUID(), snapshot: record.items, items: apiCartItems(record.items) };
      this.storage.setItem(GUEST_KEY, JSON.stringify({ ...record, pending: intent }));
      return intent;
    });
    if (!pending) return;
    if (pending.accountId !== this.accountId) {
      this.notify('A saved guest transfer belongs to another account. Sign in to that account to finish it.');
      return;
    }
    for (let attempt = 0; attempt < 4; attempt++) {
      try {
        await this.call('/merge', 'POST', { revision: this.cart.revision, mergeId: pending.mergeId, items: pending.items });
        await this.lock(() => {
          if (this.closed) return;
          const record = guestRecord(this.storage);
          if (record.pending?.mergeId !== pending.mergeId) return;
          // One localStorage write atomically consumes the snapshot and clears its pending intent.
          this.storage.setItem(GUEST_KEY, JSON.stringify({ version: 2, items: subtractSnapshot(record.items, pending.snapshot) }));
        });
        return;
      } catch (error) {
        if (error.code !== 'REVISION_CONFLICT') throw error;
        await this.call();
      }
    }
    throw new Error('Cart changed on another device. Retry synchronization.');
  }
  run(change) {
    this.pendingActions++;
    const action = this.queue.then(async () => {
      if (!this.cart) throw new Error('Wait for cart synchronization.');
      const next = change(this.items());
      try { return await this.call('', 'PUT', { revision: this.cart.revision, items: apiCartItems(next) }); }
      catch (error) {
        // Never replay a stale full-cart replacement. Load server truth after conflicts/unknown outcomes.
        if (!this.closed) { try { await this.call(); } catch { /* Keep last confirmed cart in memory. */ } }
        throw error;
      }
    });
    this.queue = action.catch(() => {});
    return action.finally(() => { this.pendingActions--; });
  }
}
