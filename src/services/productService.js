import { request } from './api';

// Product as the app uses it. The API sends `id` and `imageUrl` (and `image`, the same value).
export function toProduct(p) {
  return {
    id: p.id,
    name: p.name,
    category: p.category,
    price: p.price,
    description: p.description || '',
    image: p.imageUrl || p.image || '',
    badge: p.badge || '',
    bestseller: !!p.bestseller,
    stock: Number(p.stock) || 0,
  };
}

const toBody = (p) => ({
  name: p.name,
  category: p.category,
  price: Number(p.price),
  description: p.description,
  imageUrl: p.image,
  stock: Number(p.stock),
  badge: p.badge || '',
  bestseller: !!p.bestseller,
});

// GET /api/products (public)
export async function fetchProducts() {
  const data = await request('/api/products');
  return data.products.map(toProduct);
}

// GET /api/products/:id (public), the product-details endpoint
export async function fetchProduct(id) {
  const data = await request(`/api/products/${id}`);
  return toProduct(data.product);
}

// Owner only (the backend answers 403 for customers)
export async function createProduct(p) {
  const data = await request('/api/products', { method: 'POST', body: toBody(p), auth: true });
  return toProduct(data.product);
}

export async function updateProduct(p) {
  const data = await request(`/api/products/${p.id}`, { method: 'PUT', body: toBody(p), auth: true });
  return toProduct(data.product);
}

export async function deleteProduct(id) {
  await request(`/api/products/${id}`, { method: 'DELETE', auth: true });
}
