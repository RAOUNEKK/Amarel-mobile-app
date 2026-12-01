import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useColorScheme } from 'react-native';
import { darkColors, darkStatusColors, lightColors, lightStatusColors } from '../theme';
import { translate } from '../i18n';
import { KEYS, readJson, writeJson } from '../services/storage';

// Appearance ('system' | 'light' | 'dark') and language ('en' | 'fr'), remembered on the phone.
const SettingsContext = createContext(null);

const DEFAULTS = { themeMode: 'system', lang: 'en' };

export function SettingsProvider({ children }) {
  const systemScheme = useColorScheme();
  const [settings, setSettings] = useState(DEFAULTS);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let alive = true;
    readJson(KEYS.settings, DEFAULTS).then((saved) => {
      if (!alive) return;
      setSettings({
        themeMode: ['system', 'light', 'dark'].includes(saved?.themeMode) ? saved.themeMode : DEFAULTS.themeMode,
        lang: saved?.lang === 'fr' ? 'fr' : 'en',
      });
      setLoaded(true);
    });
    return () => {
      alive = false;
    };
  }, []);

  const update = useCallback((patch) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      writeJson(KEYS.settings, next);
      return next;
    });
  }, []);

  const isDark = settings.themeMode === 'system' ? systemScheme === 'dark' : settings.themeMode === 'dark';

  const value = useMemo(
    () => ({
      themeMode: settings.themeMode,
      lang: settings.lang,
      isDark,
      colors: isDark ? darkColors : lightColors,
      statusColors: isDark ? darkStatusColors : lightStatusColors,
      t: (key, vars) => translate(settings.lang, key, vars),
      setThemeMode: (themeMode) => update({ themeMode }),
      setLang: (lang) => update({ lang }),
      // one tap on the header icon: switch to the other look (leaves "system" mode)
      toggleTheme: () => update({ themeMode: isDark ? 'light' : 'dark' }),
    }),
    [settings, isDark, update]
  );

  // The saved choice is read before anything is drawn, so the app never flashes the wrong theme.
  if (!loaded) return null;
  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings() {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('useSettings must be used inside SettingsProvider');
  return ctx;
}
