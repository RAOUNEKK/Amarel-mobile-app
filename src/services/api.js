import { API_URL, REQUEST_TIMEOUT_MS } from '../config';
import { clearSession, getToken } from './session';

// Error with the HTTP status and the message the API sent ({ success, message, errors }).
// Status 0 means the phone could not reach the server at all (no network, wrong address, timeout).
export class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

// The AuthContext registers a handler here so it can log the user out when the token is no longer valid.
let onAuthExpired = null;
export function setAuthExpiredHandler(fn) {
  onAuthExpired = fn;
}

/**
 * One function for every call to the REST API.
 * @param {string} path      e.g. "/api/products"
 * @param {object} options   method, body (JSON), rawBody (binary), headers, auth (send the JWT)
 */
export async function request(path, { method = 'GET', body, rawBody, headers = {}, auth = false } = {}) {
  const finalHeaders = { Accept: 'application/json', ...headers };
  if (body !== undefined) finalHeaders['Content-Type'] = 'application/json';
  if (auth) {
    const token = await getToken();
    // The backend expects exactly: Authorization: Bearer <token>
    if (token) finalHeaders.Authorization = `Bearer ${token}`;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  let res;
  try {
    res = await fetch(`${API_URL}${path}`, {
      method,
      headers: finalHeaders,
      body: rawBody !== undefined ? rawBody : body !== undefined ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });
  } catch (err) {
    const timedOut = err?.name === 'AbortError';
    throw new ApiError(
      0,
      timedOut
        ? 'The server took too long to answer. It may be waking up, please try again in a moment.'
        : `Cannot reach the server at ${API_URL}. Check your connection and that the API is running.`
    );
  } finally {
    clearTimeout(timer);
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    // An expired or invalid token: forget the session and send the user back to the login screen.
    if (res.status === 401 && auth) {
      await clearSession();
      onAuthExpired?.();
    }
    const details = Array.isArray(data.errors) && data.errors.length ? `: ${data.errors.join(', ')}` : '';
    throw new ApiError(res.status, `${data.message || 'The request failed.'}${details}`);
  }
  return data;
}
