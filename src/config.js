// Address of the existing AMARÉL API (the Express backend of the web project).
// Set EXPO_PUBLIC_API_URL in the .env file (see .env.example).
const raw = process.env.EXPO_PUBLIC_API_URL || 'https://amarel.onrender.com';
export const API_URL = raw.replace(/\/+$/, '');

// The free Render tier can take about 50 s to wake up, so the app waits a while before giving up.
export const REQUEST_TIMEOUT_MS = 30000;

// Minimum time the launch screen stays on screen, so it never flashes past.
export const MIN_SPLASH_MS = 700; // (the animated intro now sets the real duration)

// Same limit as the backend (express.raw limit 4 MB) and the owner dashboard.
export const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;
export const MAX_PHOTO_SIDE = 1600;

export const CATEGORIES = ['Furniture', 'Lighting', 'Décor'];
export const ORDER_STATUSES = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];

// WhatsApp number of the owner, international format without "+" or spaces (e.g. 213555123456).
// Set EXPO_PUBLIC_WHATSAPP_NUMBER in the .env file (see .env.example).
export const WHATSAPP_NUMBER = (process.env.EXPO_PUBLIC_WHATSAPP_NUMBER || '').replace(/\D/g, '');
