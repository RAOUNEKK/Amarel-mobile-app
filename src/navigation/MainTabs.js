import { Feather } from '@expo/vector-icons';
import { useState } from 'react';
import { View } from 'react-native';
import { BottomTabBar, createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { getFocusedRouteNameFromRoute } from '@react-navigation/native';
import ProductsScreen from '../screens/ProductsScreen';
import FavoritesScreen from '../screens/FavoritesScreen';
import CartScreen from '../screens/CartScreen';
import OrdersScreen from '../screens/OrdersScreen';
import AccountScreen from '../screens/AccountScreen';
import { useCart } from '../context/CartContext';
import { fonts } from '../theme';
import { useSettings } from '../context/SettingsContext';
import WhatsAppButton from '../components/WhatsAppButton';

const Tab = createBottomTabNavigator();

const ICONS = {
  Shop: 'grid',
  Favourites: 'heart',
  Cart: 'shopping-bag',
  Orders: 'package',
  Account: 'user',
};

// The five sections of the app, in the same order as the website's header.
export default function MainTabs({ route }) {
  const { count } = useCart();
  const { colors, t } = useSettings();
  // The WhatsApp button floats just above the tab bar. It is hidden on the cart, where the checkout bar sits.
  const [barHeight, setBarHeight] = useState(60);
  const current = getFocusedRouteNameFromRoute(route) ?? 'Shop';
  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
    <Tab.Navigator
      tabBar={(props) => (
        <View onLayout={(e) => setBarHeight(e.nativeEvent.layout.height)}>
          <BottomTabBar {...props} />
        </View>
      )}
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.foreground,
        tabBarInactiveTintColor: colors.mutedForeground,
        tabBarStyle: { backgroundColor: colors.background, borderTopColor: colors.border },
        tabBarLabelStyle: { fontFamily: fonts.medium, fontSize: 11 },
        tabBarIcon: ({ color }) => <Feather name={ICONS[route.name]} size={21} color={color} />,
      })}
    >
      <Tab.Screen name="Shop" component={ProductsScreen} options={{ title: t('Shop') }} />
      <Tab.Screen name="Favourites" component={FavoritesScreen} options={{ title: t('Favourites') }} />
      <Tab.Screen
        name="Cart"
        component={CartScreen}
        options={{
          title: t('Cart'),
          tabBarBadge: count > 0 ? count : undefined,
          tabBarBadgeStyle: { backgroundColor: colors.foreground, color: colors.background, fontFamily: fonts.medium, fontSize: 10 },
        }}
      />
      <Tab.Screen name="Orders" component={OrdersScreen} options={{ title: t('My orders') }} />
      <Tab.Screen name="Account" component={AccountScreen} options={{ title: t('Account') }} />
    </Tab.Navigator>
    {current !== 'Cart' ? <WhatsAppButton bottom={barHeight + 14} /> : null}
    </View>
  );
}
