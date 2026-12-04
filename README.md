# AMARÉL Mobile

**Student:** Harizi Raounek Nour El Yakine (ENSTA, Systems Security Engineering)
**Module:** WAMD, TD-TP 5


## Application description

AMARÉL Mobile is the Android version of the AMARÉL furniture, lighting and décor store, built with React Native and Expo. It reuses the **existing** Node.js / Express REST API and MongoDB database from the web labs: no new backend and no new database. The app keeps the website's look (black pill buttons, hairline inputs, the same colours and product photos) and its concept: browse the catalogue, build a cart, check out with cash on delivery, follow orders, and let the store owner manage products, stock and orders.

On top of the basic requirements, the app offers a **light and dark theme**, an **English / French language switch**, an **animated welcome sequence** and a **WhatsApp button** to chat directly with the store owner.

## Technologies used

- React Native 0.88 with Expo SDK 58, JavaScript (as required by the TP)
- React Navigation (native stack and bottom tabs)
- Fetch API through one central client (`src/services/api.js`)
- expo-secure-store (JWT), AsyncStorage (guest cart, favourites, orders and user settings)
- expo-image-picker and expo-image-manipulator (owner photo upload), expo-file-system
- react-native-svg (AMARÉL logo), @expo/vector-icons (Feather and Ionicons)
- Manrope font (interface) and Fredoka font (welcome animation) through @expo-google-fonts
- React Native `Animated` API (welcome animation and transitions)
- EAS Build (Expo Application Services) to produce the installable Android APK
- Deployment: backend on Render, source code on GitHub

## API used

The app calls the existing AMARÉL backend (`backend/` of the web project), deployed on Render.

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

### Store features

- **Login and registration** with client-side validation and clear server messages (wrong password, email already used, rate limit, network error). "Continue as guest" keeps the website's no-account browsing.
- **Shop**: hero banner, search, category filter (All, Furniture, Lighting, Décor), product grid with pull-to-refresh, loading, empty and error states with retry.
- **Product details**: fetched from `/api/products/:id`, photo, category, badge, price, stock status and full description, quantity selector, add to cart (the bottom bar shows the total price), back navigation.
- **Favourites**, **cart** (quantity controls, remove, subtotal) and **checkout** (name, phone, 58 delivery cities with the same fees as the backend, address, notes, final price).
- **My orders**: account orders, or the orders remembered on this phone and refreshed with the order number and phone number.
- **Owner dashboard** (admin account only, the backend enforces the role): products with editable stock, add, edit, delete, photo from the phone or the bundled sample photos; orders with status changes, cancellation and deletion; revenue summary; automatic refresh every 30 seconds.

### Additional features

- **Animated welcome screen** (`src/components/Splash.js`). White background and black letters, in a rounded font. A dot appears and each word is pulled out of it in turn: *furniture*, *lighting*, *decor* (*mobilier*, *éclairage*, *décor* in French). The dot then turns into the AMARÉL logo, the word AMARÉL slides out of the logo, and the slogan "Where Light Meets Living" fades in before the app appears. The screen waits for the saved session to be checked, a tap skips it, and the animation is replaced by a still image when the phone's reduced-motion setting is on.
- **Light and dark mode.** Three choices in Account > Preferences > Appearance: System (follows the phone), Light, Dark. A sun / moon button at the top of the shop and login screens switches quickly. Colours come from two palettes in `src/theme.js`, shared through `SettingsContext`, and the choice is remembered on the phone.
- **English / French.** Account > Preferences > Language, or the EN / FR button at the top of the shop and login screens. All texts of the app and the dates are translated (dictionary in `src/i18n.js`: the English text is the key, a missing French text falls back to English). Product names, descriptions and server error messages come from the API and are not translated.
- **WhatsApp button.** A floating button at the bottom right of the shop, favourites, orders and account screens and of the login screen. It opens a WhatsApp chat with the owner's number and a ready-made greeting. It is hidden on the cart screen so it never covers the checkout bar. The dark logo is used in light mode and the light logo in dark mode.
- Animations are short and respect the phone's reduced-motion setting. Buttons give pressed and disabled feedback; the add-to-cart button confirms the action.

## Project structure

```
App.js                  providers, theme, launch sequence
eas.json                EAS Build profiles (preview = installable APK)
src/
  config.js             API address, WhatsApp number, timeouts (from .env)
  theme.js              light and dark colours, fonts, radii (from the website's styles.css)
  i18n.js               English / French dictionary and translate function
  components/           Logo, Button, Text (themed), TextField, ProductCard, Splash (welcome animation),
                        CityPicker, QuickSettings (language and theme buttons), WhatsAppButton, ui (shared pieces)
  context/              Settings (theme and language), Auth, Catalog, Cart, Favorites (state and server sync)
  navigation/           RootNavigator (login or app), MainTabs
  screens/              Login, Products, ProductDetail, Favourites, Cart, Checkout, Orders, Account, Owner, ProductForm
  services/             api (one client for every request), session, storage, one module per resource
  data/                 product photo map and delivery cities (mirror of the backend)
  utils/                price, phone and date formats, photo addresses
assets/                 product photos, hero image, app icon and splash, WhatsApp icons (dark and light)
docs/web-preview/       screenshots of a browser preview (see below), NOT device screenshots
```

## Running the application

Prerequisites: Node.js 18+, the backend of the web project (running locally with MongoDB seeded with `npm run seed`, or deployed), Expo Go on an Android phone or an Android emulator.

1. Start the backend (in the web project), unless you use the deployed one:
   ```bash
   cd backend && npm install && npm run dev        # http://localhost:5000
   ```
2. Install and configure the mobile app:
   ```bash
   cd amarel-mobile
   npm install
   cp .env.example .env
   ```
   Edit `.env`:

   | Variable | Value |
   |---|---|
   | `EXPO_PUBLIC_API_URL` | Android emulator: `http://10.0.2.2:5000` (10.0.2.2 is the computer's localhost). Physical phone on the same Wi-Fi: `http://<your computer's IP>:5000`. Deployed API: `https://amarel.onrender.com` (no trailing slash) |
   | `EXPO_PUBLIC_WHATSAPP_NUMBER` | Owner's WhatsApp number, international format, digits only (no `+`, no spaces), for example `213555123456` |

3. Start the app and open it in Expo Go (scan the QR code) or on the emulator:
   ```bash
   npx expo start -c         # press "a" for Android
   ```
   The `-c` option clears the cache and is needed after any change to `.env`.
4. Owner access: log in with the `ADMIN_EMAIL` / `ADMIN_PASSWORD` set when the backend was seeded, then open Account > Owner dashboard.

Notes: the login endpoint allows 5 attempts per 15 minutes. The free Render tier can take about 50 seconds to wake up; the app waits up to 30 seconds and then shows a retry message.

## Building the Android APK

The installable APK is built in the cloud with EAS Build.

```bash
npm install -g eas-cli
eas login
eas build -p android --profile preview
```

The `preview` profile in `eas.json` produces an `.apk` file that can be installed directly on any Android phone. The API address and the WhatsApp number are defined as EAS environment variables (`eas env:create`) or, by default, in `src/config.js`, because the local `.env` file is not uploaded (it is git-ignored). A release build must use the HTTPS address of the API.

## Testing (TP checklist)

| Check | Status |
|---|---|
| Products are loaded from the API | Verified on an Android phone (APK) against the deployed backend |
| Product information displayed correctly | Verified on an Android phone (name, price, photo, badge, description, stock) |
| Product selection works, correct details open | Verified on an Android phone |
| Navigation and back behaviour | Verified on an Android phone and in browser preview (tabs, detail, checkout, confirmation) |
| Loading state | Built in (Loading component); visible while the catalogue loads |
| API and network errors handled | Built in: error screens with retry; messages from the API are shown (seen on the phone when the API address was wrong) |
| Usable on a mobile screen | Verified on an Android phone and at 390 × 844 px in browser preview |
| Registration, login and JWT-protected requests | Implemented; to confirm on device against the real backend |
| Owner dashboard (admin) | Verified in browser preview with a mock admin account; to confirm on device against the real backend |
| Runs on Android | Verified on the Android emulator (Expo Go) and as an installed APK on a phone |
| Dark mode, theme switch, WhatsApp button | Verified on an Android phone |
| English / French switch | Implemented for every screen; dictionary checked by script so that every text has a French version |

The browser preview used a mock API that serves the same seed data as the backend, so it checks the screens and flows but not the real server.
