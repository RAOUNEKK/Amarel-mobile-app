import * as SecureStore from 'expo-secure-store';

// The JWT and the user are kept in the phone's secure storage (Keystore on Android), never in code.
const TOKEN_KEY = 'amarel.token';
const USER_KEY = 'amarel.user';

export async function saveSession(token, user) {
  await SecureStore.setItemAsync(TOKEN_KEY, token);
  await SecureStore.setItemAsync(USER_KEY, JSON.stringify(user));
}

// No token when secure storage is unavailable: the request is then sent as a visitor.
export async function getToken() {
  try {
    return await SecureStore.getItemAsync(TOKEN_KEY);
  } catch {
    return null;
  }
}

export async function getSession() {
  const token = await SecureStore.getItemAsync(TOKEN_KEY);
  if (!token) return null;
  try {
    const user = JSON.parse((await SecureStore.getItemAsync(USER_KEY)) || 'null');
    return user ? { token, user } : null;
  } catch {
    return null;
  }
}

export async function clearSession() {
  await SecureStore.deleteItemAsync(TOKEN_KEY);
  await SecureStore.deleteItemAsync(USER_KEY);
}
