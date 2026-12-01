import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import {
  useFonts,
  Manrope_300Light,
  Manrope_400Regular,
  Manrope_500Medium,
  Manrope_600SemiBold,
  Manrope_700Bold,
} from '@expo-google-fonts/manrope';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { DarkTheme, DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { Fredoka_600SemiBold, Fredoka_700Bold } from '@expo-google-fonts/fredoka';
import { AuthProvider, useAuth } from './src/context/AuthContext';
import { SettingsProvider, useSettings } from './src/context/SettingsContext';
import { CatalogProvider } from './src/context/CatalogContext';
import { CartProvider } from './src/context/CartContext';
import { FavoritesProvider } from './src/context/FavoritesContext';
import RootNavigator from './src/navigation/RootNavigator';
import Splash from './src/components/Splash';

// The native launch image stays up until our own launch screen is drawn on top of it.
SplashScreen.preventAutoHideAsync().catch(() => {});

// Shown once the fonts and the saved session are ready. The launch screen covers the app until then.
function AppShell() {
  const { status } = useAuth();
  const { colors, isDark } = useSettings();
  const base = isDark ? DarkTheme : DefaultTheme;
  const navTheme = {
    ...base,
    colors: {
      ...base.colors,
      background: colors.background,
      card: colors.background,
      text: colors.foreground,
      border: colors.border,
      primary: colors.foreground,
    },
  };

  // The shell is on screen (fonts and saved settings are ready): the native launch image can go.
  useEffect(() => {
    SplashScreen.hideAsync().catch(() => {});
  }, []);

  const [splashGone, setSplashGone] = useState(false);
  const authReady = status === 'ready';

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      {authReady ? (
        <NavigationContainer theme={navTheme}>
          <RootNavigator />
        </NavigationContainer>
      ) : null}
      {!splashGone ? <Splash ready={authReady} onExited={() => setSplashGone(true)} /> : null}
      <StatusBar style={isDark ? 'light' : 'dark'} />
    </View>
  );
}

export default function App() {
  const [fontsLoaded, fontError] = useFonts({
    Manrope_300Light,
    Manrope_400Regular,
    Manrope_500Medium,
    Manrope_600SemiBold,
    Manrope_700Bold,
    Fredoka_600SemiBold,
    Fredoka_700Bold,
  });
  const fontsReady = fontsLoaded || !!fontError;

  return (
    <SafeAreaProvider>
      <SettingsProvider>
        <AuthProvider>
          <CatalogProvider>
            <FavoritesProvider>
              <CartProvider>{fontsReady ? <AppShell /> : null}</CartProvider>
            </FavoritesProvider>
          </CatalogProvider>
        </AuthProvider>
      </SettingsProvider>
    </SafeAreaProvider>
  );
}
