// Design tokens copied from frontend/src/styles.css so the app looks like the AMARÉL website.
// `ink` is always dark: it is used on the white translucent chips drawn over product photos, in both themes.
export const lightColors = {
  background: '#ffffff',
  foreground: '#0e0e0e',
  card: '#f8f8f7',
  secondary: '#f1f1ef',
  muted: '#f3f3f1',
  mutedForeground: '#8d8d8a',
  border: '#e8e8e5',
  input: '#dededb',
  destructive: '#b3261e',
  olive: '#2e2d21',
  white: '#ffffff',
  ink: '#0e0e0e',
};

// Dark mode: the same palette inverted (black page, white text), greys adjusted to stay readable.
export const darkColors = {
  background: '#0b0b0b',
  foreground: '#f5f5f3',
  card: '#171716',
  secondary: '#1f1f1e',
  muted: '#1b1b1a',
  mutedForeground: '#9c9c98',
  border: '#2a2a28',
  input: '#3a3a37',
  destructive: '#f28b82',
  olive: '#e6e4d3',
  white: '#ffffff',
  ink: '#0e0e0e',
};

// Manrope is the website's only typeface (weights 300-700 are loaded in App.js).
export const fonts = {
  light: 'Manrope_300Light',
  regular: 'Manrope_400Regular',
  medium: 'Manrope_500Medium',
  semibold: 'Manrope_600SemiBold',
  bold: 'Manrope_700Bold',
};

// Display face of the animated intro (rounded, bold). Loaded in App.js.
export const introFonts = { bold: 'Fredoka_700Bold', semibold: 'Fredoka_600SemiBold' };

export const radius = { sm: 10, md: 16, lg: 24, pill: 999 };

// Order status colours, same palette as the web order list.
export const lightStatusColors = {
  Pending: { bg: '#f3f3f1', fg: '#0e0e0e' },
  Processing: { bg: '#fef3c7', fg: '#78350f' },
  Shipped: { bg: '#e0f2fe', fg: '#0c4a6e' },
  Delivered: { bg: '#d1fae5', fg: '#064e3b' },
  Cancelled: { bg: '#fee2e2', fg: '#7f1d1d' },
};

export const darkStatusColors = {
  Pending: { bg: '#262625', fg: '#f5f5f3' },
  Processing: { bg: '#4a3a0c', fg: '#fde68a' },
  Shipped: { bg: '#0c3a52', fg: '#bae6fd' },
  Delivered: { bg: '#0b3d2c', fg: '#a7f3d0' },
  Cancelled: { bg: '#4a1414', fg: '#fecaca' },
};

// Text taken from the website: the page title and the hero headline.
export const SLOGAN = 'Where Light Meets Living';
export const HERO_HEADLINE = 'Discover unique furniture & lamps that illuminate your home';
export const HERO_INTRO =
  'Welcome to AMARÉL, your one-stop destination for curated furniture, lighting and décor. Elevate your living spaces with warm light, natural materials and quietly timeless design.';
