# AMARÉL Mobile

**Student:** Harizi Raounek Nour El Yakine (ENSTA, Systems Security Engineering)
**Module:** WAMD, TD-TP 5
**Repository:** *(add your GitHub link here)*

## Application description

AMARÉL Mobile is the Android version of the AMARÉL furniture, lighting and décor store, built with React Native and Expo. It reuses the **existing** Node.js / Express REST API and MongoDB database from the web labs: no new backend and no new database. The app keeps the website's look (Manrope typeface, black pill buttons, hairline inputs, the same colours and product photos) and its concept: browse the catalogue, build a cart, check out with cash on delivery, follow orders, and let the store owner manage products, stock and orders.

## Technologies used

- React Native 0.88 with Expo SDK 58, JavaScript (as required by the TP)
- React Navigation (native stack and bottom tabs)
- Fetch API through one central client (`src/services/api.js`)
- expo-secure-store (JWT), AsyncStorage (guest cart, favourites and orders)
- expo-image-picker and expo-image-manipulator (owner photo upload), expo-file-system
- react-native-svg (AMARÉL logo), @expo/vector-icons (Feather and Ionicons)
- Manrope font through @expo-google-fonts/manrope

## API used

The app calls the existing AMARÉL backend (`backend/` of the web project).

| Method | Endpoint | Used for |
|---|---|---|
| POST | `/api/auth/register` | Create an account |
| POST | `/api/auth/login` | Log in, returns the JWT |
| GET | `/api/auth/me` | Check the saved token on launch |
| GET | `/api/products` | Product list (shop) |
| GET | `/api/products/:id` | Product details |
| POST, PUT, DELETE | `/api/products`, `/api/products/:id` | Owner: add, edit, delete, stock |
| POST | `/api/images` | Owner: upload a product photo |
| GET | `/api/images/:id` | Show uploaded photos |
| POST | `/api/orders` | Place an order (guest or logged in) |
| POST | `/api/orders/lookup` | Status of orders remembered on this phone |
| GET | `/api/orders/mine` | Customer: my orders |
| GET | `/api/orders` | Owner: all orders |
| PATCH | `/api/orders/:id/status` | Owner: change an order's status |
| DELETE | `/api/orders/:id` | Owner: delete an order |
| GET, PUT | `/api/cart` | Account cart (saved on the server) |
| GET, PUT | `/api/favorites` | Account favourites (saved on the server) |

Protected requests send `Authorization: Bearer <token>`. An expired or invalid token (401) logs the user out and returns them to the login screen.

## Main features

- **Launch screen** with the AMARÉL mark, wordmark and the slogan "Where Light Meets Living". It hands over to the app once the saved session is checked.
- **Login and registration** with client-side validation and clear server messages (wrong password, email already used, rate limit, network error). "Continue as guest" keeps the website's no-account browsing.
- **Shop**: hero banner, search, category filter (All, Furniture, Lighting, Décor), product grid with pull-to-refresh, loading, empty and error states with retry.
- **Product details**: fetched from `/api/products/:id`, quantity selector, add to cart, stock status, back navigation.
- **Favourites**, **cart** (quantity controls, remove, subtotal) and **checkout** (name, phone, 58 delivery cities with the same fees as the backend, address, notes, final price).
- **My orders**: account orders, or the orders remembered on this phone and refreshed with the order number and phone number.
- **Owner dashboard** (admin account only, the backend enforces the role): products with editable stock, add, edit, delete, photo from the phone or the bundled sample photos; orders with status changes, cancellation and deletion; revenue summary; automatic refresh every 30 seconds.
- Animations are short and respect the phone's reduced-motion setting. Buttons give pressed and disabled feedback; the add-to-cart button confirms the action.

## Project structure

```
App.js                  providers, launch sequence
src/
  config.js             API address and timeouts (from .env)
  theme.js              colours, fonts, radii (copied from the website's styles.css)
  components/           Logo, Button, TextField, ProductCard, Splash, CityPicker, ui (shared pieces)
  context/              Auth, Catalog, Cart, Favorites (state and server sync)
  navigation/           RootNavigator (login or app), MainTabs
  screens/              Login, Products, ProductDetail, Favourites, Cart, Checkout, Orders, Account, Owner, ProductForm
  services/             api (one client for every request), session, storage, one module per resource
  data/                 product photo map and delivery cities (mirror of the backend)
  utils/                price, phone and date formats, photo addresses
assets/                 product photos, hero image, app icon and splash (generated from the AMARÉL mark)
docs/web-preview/       screenshots of a browser preview (see below), NOT device screenshots
```

## Running the application

Prerequisites: Node.js 18+, the backend of the web project running (with MongoDB, seeded with `npm run seed`), Expo Go on an Android phone or an Android emulator.

1. Start the backend (in the web project):
   ```bash
   cd backend && npm install && npm run dev        # http://localhost:5000
   ```
2. Install and configure the mobile app:
   ```bash
   cd amarel-mobile
   npm install
   cp .env.example .env
   ```
   Edit `.env` and set `EXPO_PUBLIC_API_URL`:
   - Android emulator: `http://10.0.2.2:5000` (already the default, 10.0.2.2 is the computer's localhost)
   - Physical phone on the same Wi-Fi: `http://<your computer's IP>:5000`, for example `http://192.168.1.20:5000`
   - Deployed API: `https://your-api.onrender.com`
3. Start the app and open it in Expo Go (scan the QR code) or on the emulator:
   ```bash
   npx expo start            # press "a" for Android
   ```
4. Owner access: log in with the `ADMIN_EMAIL` / `ADMIN_PASSWORD` set when the backend was seeded, then open Account → Owner dashboard.

Notes: the login endpoint allows 5 attempts per 15 minutes. The free Render tier can take about 50 seconds to wake up; the app waits up to 30 seconds and then shows a retry message.

## Testing (TP checklist)

| Check | Status |
|---|---|
| Products are loaded from the API | Verified in browser preview with a mock API serving the seed data |
| Product information displayed correctly | Verified in browser preview (name, price, photo, badge, stock) |
| Product selection works, correct details open | Verified in browser preview |
| Navigation and back behaviour | Verified in browser preview (tabs, detail, checkout, confirmation) |
| Loading state | Built in (Loading component); visible while the catalogue loads |
| API and network errors handled | Built in: error screens with retry; messages from the API are shown |
| Usable on a mobile screen | Verified at 390 × 844 px in browser preview |
| Registration, login and JWT-protected requests | Implemented; **to test on device against the real backend** |
| Owner dashboard (admin) | Verified in browser preview with a mock admin account; **to test on device against the real backend** |
| Runs on Android with Expo Go | **To test on device.** The Android bundle compiles without errors |

The browser preview used a mock API that serves the same seed data as the backend, so it checks the screens and flows but not the real server. Run the checklist on an Android phone or emulator before submitting.

## Submission files

- Screenshots required by the TP: product list and product details (captured on the device) and any extra feature. Suggested captures: the splash, the login, the shop, the product details, the cart, the checkout, the owner dashboard. The images in `docs/web-preview/` are browser previews and are kept only for reference.
- Optional video: a short screen recording of the flow on the phone.

## Known limitations

- Only Android has been prepared (iOS would need an Apple developer setup).
- Payment is cash on delivery only, as on the website. No emails, no delivery tracking.
- Plain `http://` addresses only work in development (Expo Go). A release build must use the HTTPS address of the API.
- The web pages About, Contact and Categories of the website are not part of this mobile version; the category filter is on the shop screen.
- Owner photo uploads accept JPEG, PNG and WebP up to 4 MB, as the backend does. Large photos are shrunk on the phone first.


## New in this version

- **Light / dark mode**: Account tab > Preferences > Appearance (System, Light, Dark). The sun / moon button at the top of the shop and login screens switches quickly. The choice is remembered.
- **English / Français**: Account tab > Preferences > Language, or the EN / FR button at the top of the shop and login screens. Every text of the app is translated (see `src/i18n.js`). Product names, descriptions and server error messages come from the API and stay as they are.
- **Animated welcome**: `src/components/Splash.js`. furniture, lighting, decor, then the AMARÉL mark with the word AMARÉL coming out of it (display font: Fredoka, the closest match to the video). Tap the screen to skip it.
- **WhatsApp button**: floating button at the bottom right of the shop, favourites, orders and account tabs and of the login screen (hidden on the cart so it never covers the checkout bar). Dark logo in light mode, light logo in dark mode. Set the owner number in `.env`:
  `EXPO_PUBLIC_WHATSAPP_NUMBER=213555123456` (international format, digits only).

After pulling these changes run `npm install` once (new dependency: `@expo-google-fonts/fredoka`), then restart with `npx expo start -c`.
