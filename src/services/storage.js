import AsyncStorage from '@react-native-async-storage/async-storage';

// Local data for visitors who are not logged in (the same idea as the website's browser storage).
export const KEYS = {
  guestCart: 'amarel.guestCart',
  guestFavorites: 'amarel.guestFavorites',
  myOrders: 'amarel.myOrders',
  settings: 'amarel.settings',
};

export async function readJson(key, fallback) {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export async function writeJson(key, value) {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage full or blocked: the app keeps working, the value is just not remembered */
  }
}

export async function removeKey(key) {
  try {
    await AsyncStorage.removeItem(key);
  } catch {
    /* ignore */
  }
}
