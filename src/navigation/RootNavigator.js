import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAuth } from '../context/AuthContext';
import LoginScreen from '../screens/LoginScreen';
import ProductDetailScreen from '../screens/ProductDetailScreen';
import CheckoutScreen from '../screens/CheckoutScreen';
import OwnerScreen from '../screens/OwnerScreen';
import ProductFormScreen from '../screens/ProductFormScreen';
import MainTabs from './MainTabs';
import { useSettings } from '../context/SettingsContext';

const Stack = createNativeStackNavigator();

// Logged out and not a guest: the login screen. Otherwise the app (tabs + detail, checkout and owner screens).
// The owner dashboard only exists for the admin account; the backend enforces it too.
export default function RootNavigator() {
  const { user, guest, isAdmin } = useAuth();
  const { colors } = useSettings();
  const signedIn = !!user || guest;

  return (
    <Stack.Navigator screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
      {!signedIn ? (
        <Stack.Screen name="Login" component={LoginScreen} options={{ animation: 'fade' }} />
      ) : (
        <>
          <Stack.Screen name="Main" component={MainTabs} />
          <Stack.Screen name="ProductDetail" component={ProductDetailScreen} />
          <Stack.Screen name="Checkout" component={CheckoutScreen} />
          {isAdmin ? <Stack.Screen name="Owner" component={OwnerScreen} /> : null}
          {isAdmin ? <Stack.Screen name="ProductForm" component={ProductFormScreen} options={{ presentation: 'modal' }} /> : null}
        </>
      )}
    </Stack.Navigator>
  );
}
