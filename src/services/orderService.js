import { request } from './api';
import { KEYS, readJson, writeJson } from './storage';

const MAX_SAVED = 20;

// POST /api/orders: guests and logged-in customers can both order (cash on delivery)
export async function createOrder(lines, shippingAddress) {
  const data = await request('/api/orders', {
    method: 'POST',
    auth: true, // sent only if someone is logged in, so the order appears under "My orders"
    body: { items: lines.map((l) => ({ productId: l.id, quantity: l.quantity })), shippingAddress },
  });
  return data.order;
}

// GET /api/orders/mine (needs the token)
export async function myOrders() {
  return (await request('/api/orders/mine', { auth: true })).orders;
}

// POST /api/orders/lookup: status of the orders this phone remembers (id + phone)
export async function lookupOrders(saved) {
  const orders = saved.map((o) => ({ id: o.id, phone: o.shippingAddress.phone }));
  return (await request('/api/orders/lookup', { method: 'POST', body: { orders } })).orders;
}

// Owner only: GET /api/orders, PATCH /api/orders/:id/status, DELETE /api/orders/:id
export async function allOrders() {
  return (await request('/api/orders', { auth: true })).orders;
}

export async function setOrderStatus(id, status) {
  return (await request(`/api/orders/${id}/status`, { method: 'PATCH', auth: true, body: { status } })).order;
}

export async function deleteOrder(id) {
  await request(`/api/orders/${id}`, { method: 'DELETE', auth: true });
}

// Orders placed from this phone (like the website, customers have no account to keep them in)
export const readRememberedOrders = () => readJson(KEYS.myOrders, []);
export const writeRememberedOrders = (orders) => writeJson(KEYS.myOrders, orders.slice(0, MAX_SAVED));
export async function rememberOrder(order) {
  const list = await readRememberedOrders();
  await writeRememberedOrders([order, ...list.filter((o) => o.id !== order.id)]);
}
