import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { ApiError, setAuthExpiredHandler } from '../services/api';
import { fetchMe, loginRequest, registerRequest } from '../services/authService';
import { clearSession, getSession, saveSession } from '../services/session';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState('loading'); // loading | ready
  const [guest, setGuest] = useState(false); // browsing without an account
  const [notice, setNotice] = useState('');

  // On launch: restore the saved session and check the token with the server.
  useEffect(() => {
    setAuthExpiredHandler(() => {
      setUser(null);
      setNotice('Your session has ended. Please log in again.');
    });
    let alive = true;
    (async () => {
      try {
        const session = await getSession();
        if (session) {
          try {
            const { user: fresh } = await fetchMe();
            await saveSession(session.token, fresh);
            if (alive) setUser(fresh);
          } catch (err) {
            // A 401 is handled by the API layer (it clears the session). Any other failure, such as
            // no network, keeps the saved account so the app still opens.
            if (alive && !(err instanceof ApiError && err.status === 401)) setUser(session.user);
          }
        }
      } catch {
        // secure storage unavailable: start as a visitor instead of staying on the launch screen
      } finally {
        if (alive) setStatus('ready');
      }
    })();
    return () => {
      alive = false;
      setAuthExpiredHandler(null);
    };
  }, []);

  const startSession = useCallback(async ({ token, user: account }) => {
    await saveSession(token, account);
    setNotice('');
    setGuest(false);
    setUser(account);
    return account;
  }, []);

  const login = useCallback(async (email, password) => startSession(await loginRequest(email, password)), [startSession]);

  const register = useCallback(
    async (name, email, password) => startSession(await registerRequest(name, email, password)),
    [startSession]
  );

  const logout = useCallback(async () => {
    await clearSession();
    setUser(null);
    setGuest(false);
    setNotice('');
  }, []);

  const value = useMemo(
    () => ({
      user,
      status,
      guest,
      notice,
      isAdmin: user?.role === 'admin',
      login,
      register,
      logout,
      enterAsGuest: () => {
        setNotice('');
        setGuest(true);
      },
      showLogin: () => setGuest(false),
      clearNotice: () => setNotice(''),
    }),
    [user, status, guest, notice, login, register, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
