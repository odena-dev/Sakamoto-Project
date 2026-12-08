export function reconcileCart(items, menu) {
  const current = new Map(menu.map(item => [item.id, item]));
  return items.map(item => {
    const dish = current.get(item.id);
    return dish ? { ...dish, quantity: item.quantity } : { ...item, available: false };
  });
}

export function readGuestCart(storage) {
  try {
    const saved = JSON.parse(storage.getItem('sakamoto_cart') ?? '[]');
    const items = saved?.version === 2 ? saved.items : saved;
    if (!Array.isArray(items)) return [];
    // Existing records are naira-based: preserve units and IDs, refresh against API later.
    return items.filter(item => item && typeof item.id === 'string' && Number.isSafeInteger(item.quantity) && item.quantity > 0 && Number.isFinite(item.price) && item.price >= 0);
  } catch { return []; }
}
