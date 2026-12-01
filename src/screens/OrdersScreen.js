import { useCallback, useState } from 'react';
import { RefreshControl, ScrollView, View, Image } from 'react-native';
import Text from '../components/Text';
import { useFocusEffect } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Button from '../components/Button';
import FadeIn from '../components/FadeIn';
import ScreenHeader from '../components/ScreenHeader';
import { EmptyState, ErrorState, Loading, Panel, StatusPill, SummaryRow } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { ApiError } from '../services/api';
import { lookupOrders, myOrders, readRememberedOrders, writeRememberedOrders } from '../services/orderService';
import { fonts } from '../theme';
import { useSettings } from '../context/SettingsContext';
import { formatDate, formatPrice } from '../utils/format';
import { photoSource } from '../utils/images';

// "My orders". Customers see their account orders. Guests see the orders remembered on this phone,
// refreshed from the server with the order number and phone (same as the website).
export default function OrdersScreen({ navigation }) {
  const { colors, t, lang } = useSettings();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    setError('');
    try {
      if (user) {
        setOrders(await myOrders());
      } else {
        const saved = await readRememberedOrders();
        setOrders(saved);
        if (saved.length) {
          const fresh = await lookupOrders(saved);
          const byId = new Map(fresh.map((o) => [o.id, o]));
          const merged = saved.map((o) => byId.get(o.id) ?? o);
          setOrders(merged);
          await writeRememberedOrders(merged);
        }
      }
    } catch (err) {
      setError(err instanceof ApiError ? err.message : t('Could not load your orders.'));
    }
  }, [user, t]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  const body = () => {
    if (orders === null) return error ? <ErrorState message={error} onRetry={load} title={t('Your orders could not be loaded.')} /> : <Loading />;
    if (orders.length === 0) {
      return (
        <EmptyState
          title={t('No orders yet.')}
          text={user ? t('Orders you place while logged in appear here.') : t('Orders placed from this phone appear here.')}
          actionTitle={t('Browse the shop')}
          onAction={() => navigation.navigate('Shop')}
        />
      );
    }
    return orders.map((o, i) => (
      <FadeIn key={o.id} delay={Math.min(i, 6) * 60}>
        <Panel style={{ gap: 14 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
            <View>
              <Text style={{ fontFamily: fonts.regular, fontSize: 22, letterSpacing: -0.4 }}>{o.number}</Text>
              <Text style={{ fontFamily: fonts.regular, fontSize: 12, color: colors.mutedForeground }}>{formatDate(o.createdAt, lang)}</Text>
            </View>
            <StatusPill status={o.status} />
          </View>

          <View style={{ gap: 10 }}>
            {o.items.map((item) => {
              const src = photoSource(item.image);
              return (
                <View key={`${o.id}-${item.product}`} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                  <View style={{ width: 46, height: 46, borderRadius: 12, overflow: 'hidden', backgroundColor: colors.secondary }}>
                    {src ? <Image source={src} style={{ width: '100%', height: '100%' }} resizeMode="cover" /> : null}
                  </View>
                  <Text numberOfLines={1} style={{ flex: 1, fontFamily: fonts.regular, fontSize: 13.5 }}>
                    {item.quantity} × {item.name}
                  </Text>
                  <Text style={{ fontFamily: fonts.regular, fontSize: 13, color: colors.mutedForeground }}>{formatPrice(item.price * item.quantity)}</Text>
                </View>
              );
            })}
          </View>

          <View style={{ gap: 6, borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 12 }}>
            <SummaryRow label={t('Products')} value={formatPrice(o.subtotal)} />
            <SummaryRow label={`${t('Delivery')} · ${o.shippingAddress.city}`} value={formatPrice(o.deliveryFee)} />
            <SummaryRow label={t('Total (cash on delivery)')} value={formatPrice(o.total)} strong />
          </View>
          <Text style={{ fontFamily: fonts.regular, fontSize: 12, lineHeight: 17, color: colors.mutedForeground }}>
            {o.shippingAddress.fullName} · {o.shippingAddress.phone} · {o.shippingAddress.address}
          </Text>
        </Panel>
      </FadeIn>
    ));
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScreenHeader eyebrow={t('Your purchases')} title={t('My orders')} />
      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 24, gap: 14 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.foreground} />}
      >
        <Text style={{ fontFamily: fonts.regular, fontSize: 13, lineHeight: 19, color: colors.mutedForeground }}>
          {user
            ? t('Your orders, saved to your account.')
            : t('Orders placed from this phone. No account needed. We call you on the phone number you gave to arrange the delivery.')}
        </Text>
        {error && orders !== null ? (
          <Text style={{ fontFamily: fonts.regular, fontSize: 12.5, color: colors.destructive }}>{t('Could not refresh the status right now, showing what was saved.')} {error}</Text>
        ) : null}
        {body()}
        <View style={{ height: insets.bottom > 0 ? 4 : 0 }} />
      </ScrollView>
    </View>
  );
}
