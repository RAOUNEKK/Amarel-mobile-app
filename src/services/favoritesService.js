import { request } from './api';

// GET /api/favorites (needs the token) -> { favorites: [productId] }
export async function fetchServerFavorites() {
  const data = await request('/api/favorites', { auth: true });
  return data.favorites;
}

// PUT /api/favorites replaces the whole list
export async function saveServerFavorites(ids) {
  await request('/api/favorites', { method: 'PUT', auth: true, body: { favorites: ids } });
}
