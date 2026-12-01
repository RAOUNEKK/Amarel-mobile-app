import { request } from './api';

// POST /api/auth/login -> { success, user, token }
export const loginRequest = (email, password) =>
  request('/api/auth/login', { method: 'POST', body: { email: email.trim(), password } });

// POST /api/auth/register -> { success, user, token }   (always creates a customer account)
export const registerRequest = (name, email, password) =>
  request('/api/auth/register', { method: 'POST', body: { name: name.trim(), email: email.trim(), password } });

// GET /api/auth/me (needs the token) -> { success, user }
export const fetchMe = () => request('/api/auth/me', { auth: true });
