import { request } from './api';
import { toProduct } from './productService';

// GET /api/cart (needs the token) -> { items: [{ quantity, product }] }
export async function fetchServerCart() {
  const data = await request('/api/cart', { auth: true });
  return data.items.map((i) => {
    const p = toProduct(i.product);
    return { id: p.id, name: p.name, price: p.price, image: p.image, category: p.category, quantity: i.quantity };
  });
}

// PUT /api/cart replaces the whole cart on the account
export async function saveServerCart(lines) {
  await request('/api/cart', {
    method: 'PUT',
    auth: true,
    body: { items: lines.map((l) => ({ productId: l.id, quantity: l.quantity })) },
  });
}
