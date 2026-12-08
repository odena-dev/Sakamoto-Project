// API/database money is integer kobo. Existing UI and guest cart remain in naira.
export function toLegacyFood(item) {
  if (!item || typeof item.id !== 'string' || !Number.isSafeInteger(item.priceKobo) || item.priceKobo < 0 || typeof item.available !== 'boolean') {
    throw new Error('The menu response was invalid. Please try again.');
  }
  return { ...item, price: item.priceKobo / 100, image: item.imageUrl, isPopular: item.featured };
}

export async function requestMenu(id, signal) {
  const response = await fetch(id ? `/api/menu/${encodeURIComponent(id)}` : '/api/menu', { signal });
  if (!response.ok) {
    const error = new Error(response.status === 404 ? 'Dish not found.' : 'Unable to load the menu. Please try again.');
    error.status = response.status;
    throw error;
  }
  const body = await response.json();
  if (id) return toLegacyFood(body.item);
  if (!Array.isArray(body.items)) throw new Error('The menu response was invalid. Please try again.');
  return body.items.map(toLegacyFood);
}
