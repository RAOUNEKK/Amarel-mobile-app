// Same rules as the website, written without Intl so they behave the same on every Android phone.
export const formatPrice = (n) => `${Math.round(Number(n) || 0).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} DA`;

export const isValidEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v || '').trim());

// Same rule as the backend checkout
export const isValidPhone = (v) => /^[0-9+\s().-]{8,20}$/.test(String(v || '').trim());

const MONTHS = {
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
  fr: ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'],
};

export const formatDate = (iso, lang = 'en') => {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return `${d.getDate()} ${(MONTHS[lang] || MONTHS.en)[d.getMonth()]} ${d.getFullYear()}`;
};

export const firstName = (name = '') => String(name).trim().split(/\s+/)[0] || '';
