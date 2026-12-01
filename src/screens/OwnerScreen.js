import { useCallback, useEffect, useState } from 'react';
import { Alert, Image, Pressable, RefreshControl, ScrollView, TextInput, View } from 'react-native';
import Text from '../components/Text';
import { useFocusEffect } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Button from '../components/Button';
import FadeIn from '../components/FadeIn';
import ScreenHeader from '../components/ScreenHeader';
import { Chip, EmptyState, ErrorState, IconButton, Loading, Panel, StatusPill, SummaryRow } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { useCatalog } from '../context/CatalogContext';
import { ORDER_STATUSES } from '../config';
import { deleteProduct, fetchProducts, updateProduct } from '../services/productService';
import { allOrders, deleteOrder, setOrderStatus } from '../services/orderService';
import { fonts, radius } from '../theme';
import { useSettings } from '../context/SettingsContext';
import { formatDate, formatPrice } from '../utils/format';
import { photoSource } from '../utils/images';

const REFRESH_MS = 30000; // same 30 s refresh as the website dashboard

// Owner dashboard (admin only): products and stock, and the orders with their status.
// The backend checks the admin role on every request, this screen only shows it to the owner.
export default function OwnerScreen({ navigation }) {
  const { colors, t, lang } = useSettings();
  const insets = useSafeAreaInsets();
  const { isAdmin } = useAuth();
  const { refresh: refreshCatalog } = useCatalog();
  const [tab, setTab] = useState('products');
  const [products, setProducts] = useState(null);
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busyId, setBusyId] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    setError('');
    try {
      const [p, o] = await Promise.all([fetchProducts(), allOrders()]);
      setProducts(p);
      setOrders(o);
    } catch (err) {
      setError(err.message);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      if (!isAdmin) return undefined;
      load();
      const timer = setInterval(load, REFRESH_MS);
      return () => clearInterval(timer);
    }, [load, isAdmin])
  );

  useEffect(() => {
    if (!notice) return undefined;
    const t = setTimeout(() => setNotice(''), 2500);
    return () => clearTimeout(t);
  }, [notice]);

  const afterChange = async (message) => {
    setNotice(message);
    await load();
    refreshCatalog();
  };

  const saveStock = async (p, raw) => {
    const stock = Number(String(raw).trim());
    if (!Number.isInteger(stock) || stock < 0) return setError(t('Stock must be a whole number, 0 or more.'));
    if (stock === p.stock) return undefined;
    setBusyId(p.id);
    setError('');
    try {
      await updateProduct({ ...p, stock });
      await afterChange(t('Stock of {name} updated', { name: p.name }));
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  };

  const removeProduct = (p) =>
    Alert.alert(t('Delete this product?'), t('"{name}" will be removed from the shop.', { name: p.name }), [
      { text: t('Cancel'), style: 'cancel' },
      {
        text: t('Delete'),
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteProduct(p.id);
            await afterChange(t('Product deleted'));
          } catch (err) {
            setError(err.message);
          }
        },
      },
    ]);

  const changeStatus = async (o, status) => {
    if (status === o.status) return;
    setBusyId(o.id);
    setError('');
    try {
      await setOrderStatus(o.id, status);
      await afterChange(t('Order {number} is now {status}', { number: o.number, status: t(status) }));
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  };

  const removeOrder = (o) =>
    Alert.alert(t('Delete this order?'), t('Order {number} will be removed. Stock is put back if it was not delivered or cancelled.', { number: o.number }), [
      { text: t('Keep it'), style: 'cancel' },
      {
        text: t('Delete'),
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteOrder(o.id);
            await afterChange(t('Order deleted'));
          } catch (err) {
            setError(err.message);
          }
        },
      },
    ]);

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  const revenue = (orders ?? []).filter((o) => o.status !== 'Cancelled').reduce((n, o) => n + o.total, 0);
  const pending = (orders ?? []).filter((o) => o.status === 'Pending').length;
  const ready = products !== null && orders !== null;

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScreenHeader eyebrow={t('Owner dashboard')} title={t('Manage the store')} onBack={() => navigation.goBack()} backLabel={t('Back to account')} />

      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: insets.bottom + 28, gap: 14 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.foreground} />}
      >
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <Stat label={t('Products')} value={products ? String(products.length) : '—'} />
          <Stat label={t('Orders')} value={orders ? String(orders.length) : '—'} sub={pending ? t('{n} pending', { n: pending }) : undefined} />
          <Stat label={t('Revenue')} value={orders ? formatPrice(revenue) : '—'} />
        </View>

        <View style={{ flexDirection: 'row', backgroundColor: colors.card, borderRadius: radius.pill, padding: 4 }} accessibilityRole="tablist">
          {[
            ['products', t('Products')],
            ['orders', t('Orders')],
          ].map(([key, label]) => (
            <Pressable
              key={key}
              onPress={() => setTab(key)}
              accessibilityRole="tab"
              accessibilityState={{ selected: tab === key }}
              style={{ flex: 1, height: 40, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center', backgroundColor: tab === key ? colors.foreground : 'transparent' }}
            >
              <Text style={{ fontFamily: fonts.medium, fontSize: 13, color: tab === key ? colors.background : colors.foreground }}>{label}</Text>
            </Pressable>
          ))}
        </View>

        {notice ? <Text accessibilityLiveRegion="polite" style={{ fontFamily: fonts.medium, fontSize: 13, color: colors.foreground }}>{notice}</Text> : null}
        {error ? <Text accessibilityLiveRegion="assertive" style={{ fontFamily: fonts.medium, fontSize: 13, color: colors.destructive }}>{error}</Text> : null}

        {!ready ? (
          error ? <ErrorState message={error} onRetry={load} title={t('The dashboard could not be loaded.')} /> : <Loading label={t('Loading the dashboard…')} />
        ) : tab === 'products' ? (
          <>
            <Button title={t('New product')} icon="plus" small onPress={() => navigation.navigate('ProductForm')} />
            {products.length === 0 ? <EmptyState title={t('No products yet.')} text={t('Add the first piece for the shop.')} /> : null}
            {products.map((p) => (
              <Panel key={p.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12 }}>
                <View style={{ width: 58, height: 58, borderRadius: 14, overflow: 'hidden', backgroundColor: colors.secondary }}>
                  {photoSource(p.image) ? <Image source={photoSource(p.image)} style={{ width: '100%', height: '100%' }} resizeMode="cover" /> : null}
                </View>
                <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
                  <Text numberOfLines={1} style={{ fontFamily: fonts.semibold, fontSize: 14 }}>{p.name}</Text>
                  <Text numberOfLines={1} style={{ fontFamily: fonts.regular, fontSize: 12, color: colors.mutedForeground }}>
                    {t(p.category)} · {formatPrice(p.price)}
                  </Text>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 6 }}>
                    <Text style={{ fontFamily: fonts.regular, fontSize: 11.5, color: colors.mutedForeground }}>{t('Stock')}</Text>
                    <TextInput
                      key={`${p.id}-${p.stock}`}
                      defaultValue={String(p.stock)}
                      keyboardType="number-pad"
                      editable={busyId !== p.id}
                      onEndEditing={(e) => saveStock(p, e.nativeEvent.text)}
                      accessibilityLabel={t('Stock for {name}', { name: p.name })}
                      style={{ width: 70, height: 34, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.input, textAlign: 'center', fontFamily: fonts.medium, fontSize: 14, color: colors.foreground, paddingVertical: 0 }}
                    />
                  </View>
                </View>
                <IconButton icon="edit-2" label={t('Edit {name}', { name: p.name })} onPress={() => navigation.navigate('ProductForm', { product: p })} />
                <IconButton icon="trash-2" label={t('Delete {name}', { name: p.name })} onPress={() => removeProduct(p)} />
              </Panel>
            ))}
          </>
        ) : orders.length === 0 ? (
          <EmptyState title={t('No orders yet.')} text={t('Orders placed in the shop appear here.')} />
        ) : (
          orders.map((o, i) => {
            const cancelled = o.status === 'Cancelled';
            return (
              <FadeIn key={o.id} delay={Math.min(i, 5) * 50}>
                <Panel style={{ gap: 12 }}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                    <View>
                      <Text style={{ fontFamily: fonts.regular, fontSize: 20, letterSpacing: -0.4 }}>{o.number}</Text>
                      <Text style={{ fontFamily: fonts.regular, fontSize: 12, color: colors.mutedForeground }}>{formatDate(o.createdAt, lang)}</Text>
                    </View>
                    <StatusPill status={o.status} />
                  </View>
                  <Text style={{ fontFamily: fonts.regular, fontSize: 13, lineHeight: 19 }}>
                    {o.shippingAddress.fullName} · {o.shippingAddress.phone}
                    {'\n'}
                    {o.shippingAddress.address}, {o.shippingAddress.city}
                    {o.isGuest ? '' : `\n${o.customer?.email ?? ''}`}
                  </Text>
                  {o.shippingAddress.notes ? (
                    <Text style={{ fontFamily: fonts.regular, fontSize: 12.5, color: colors.mutedForeground }}>{t('Note:')} {o.shippingAddress.notes}</Text>
                  ) : null}
                  <View style={{ gap: 6 }}>
                    {o.items.map((item) => (
                      <Text key={`${o.id}-${item.product}`} style={{ fontFamily: fonts.regular, fontSize: 13 }}>
                        {item.quantity} × {item.name}
                      </Text>
                    ))}
                  </View>
                  <View style={{ gap: 6, borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 10 }}>
                    <SummaryRow label={`${t('Delivery')} · ${o.shippingAddress.city}`} value={formatPrice(o.deliveryFee)} />
                    <SummaryRow label={t('Total')} value={formatPrice(o.total)} strong />
                  </View>

                  <Text style={{ fontFamily: fonts.medium, fontSize: 11.5, letterSpacing: 0.8, textTransform: 'uppercase', color: colors.mutedForeground }}>{t('Status')}</Text>
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, opacity: busyId === o.id ? 0.5 : 1 }}>
                    {ORDER_STATUSES.map((s) => (
                      <Chip key={s} label={t(s)} active={o.status === s} disabled={cancelled || busyId === o.id} onPress={() => changeStatus(o, s)} />
                    ))}
                  </View>
                  {cancelled ? <Text style={{ fontFamily: fonts.regular, fontSize: 12, color: colors.mutedForeground }}>{t('A cancelled order can no longer change.')}</Text> : null}

                  <Button title={t('Delete order')} variant="danger" small icon="trash-2" onPress={() => removeOrder(o)} />
                </Panel>
              </FadeIn>
            );
          })
        )}
      </ScrollView>
    </View>
  );
}

function Stat({ label, value, sub }) {
  const { colors } = useSettings();
  return (
    <Panel style={{ flex: 1, padding: 14, gap: 4 }}>
      <Text style={{ fontFamily: fonts.medium, fontSize: 10, letterSpacing: 0.9, textTransform: 'uppercase', color: colors.mutedForeground }}>{label}</Text>
      <Text numberOfLines={1} style={{ fontFamily: fonts.regular, fontSize: 17, letterSpacing: -0.3 }}>{value}</Text>
      {sub ? <Text style={{ fontFamily: fonts.regular, fontSize: 11, color: colors.mutedForeground }}>{sub}</Text> : null}
    </Panel>
  );
}
