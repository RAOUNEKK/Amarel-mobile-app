import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, View } from 'react-native';
import Text from '../components/Text';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import Button from '../components/Button';
import CityPicker from '../components/CityPicker';
import FadeIn from '../components/FadeIn';
import ScreenHeader from '../components/ScreenHeader';
import TextField from '../components/TextField';
import { Panel, SummaryRow } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { deliveryFeeFor } from '../data/delivery';
import { ApiError } from '../services/api';
import { createOrder, rememberOrder } from '../services/orderService';
import { fonts, radius } from '../theme';
import { useSettings } from '../context/SettingsContext';
import { firstName, formatPrice, isValidPhone } from '../utils/format';

// Checkout: the same form as the website (name, phone, city, address, notes). Cash on delivery.
export default function CheckoutScreen({ navigation }) {
  const { colors, t } = useSettings();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { items, subtotal, clearCart } = useCart();
  const [form, setForm] = useState({ fullName: user?.name ?? '', phone: '', city: '', address: '', notes: '' });
  const [cityOpen, setCityOpen] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [placed, setPlaced] = useState(null);

  const set = (key) => (value) => setForm((f) => ({ ...f, [key]: value }));
  const fee = deliveryFeeFor(form.city);
  const finalTotal = subtotal + (fee ?? 0);

  const submit = async () => {
    if (busy) return;
    if (items.length === 0) return setError(t('Your cart is empty.'));
    if (!form.fullName.trim() || !form.address.trim() || !form.city) return setError(t('Please fill in your name, city and address.'));
    if (!form.phone.trim()) return setError(t('Please enter your phone number so we can call you to confirm the delivery.'));
    if (!isValidPhone(form.phone)) return setError(t('The phone number is not valid.'));

    setError('');
    setBusy(true);
    try {
      const order = await createOrder(items, {
        fullName: form.fullName.trim(),
        phone: form.phone.trim(),
        address: form.address.trim(),
        city: form.city,
        notes: form.notes.trim(),
      });
      await rememberOrder(order);
      clearCart();
      setPlaced(order);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : t('We could not place your order. Please try again.'));
    } finally {
      setBusy(false);
    }
  };

  if (placed) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background }}>
        <ScreenHeader eyebrow={t('Order placed')} title={t('Thank you, {name}', { name: firstName(placed.shippingAddress.fullName) })} />
        <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: insets.bottom + 24, gap: 16 }}>
          <FadeIn>
            <Text style={{ fontFamily: fonts.regular, fontSize: 14.5, lineHeight: 22, color: colors.foreground }}>
              {t('Your order')} <Text style={{ fontFamily: fonts.semibold }}>{placed.number}</Text>{' '}
              {t('is registered. We will call you on {phone} to confirm the delivery.', { phone: placed.shippingAddress.phone })}
            </Text>
            <Panel style={{ marginTop: 18 }}>
              <SummaryRow label={t('Products')} value={formatPrice(placed.subtotal)} />
              <SummaryRow label={`${t('Delivery')} · ${placed.shippingAddress.city}`} value={formatPrice(placed.deliveryFee)} />
              <SummaryRow label={t('To pay in cash on delivery')} value={formatPrice(placed.total)} strong />
            </Panel>
            <View style={{ gap: 10, marginTop: 22 }}>
              <Button title={t('Track my order')} variant="ghost" onPress={() => navigation.navigate('Main', { screen: 'Orders' })} />
              <Button title={t('Continue shopping')} onPress={() => navigation.navigate('Main', { screen: 'Shop' })} />
            </View>
          </FadeIn>
        </ScrollView>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.background }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScreenHeader eyebrow={t('Checkout')} title={t('Confirm your order')} onBack={() => navigation.goBack()} backLabel={t('Back to cart')} />
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: insets.bottom + 28, gap: 14 }}>
        <TextField label={t('Full name')} placeholder={t('Full name')} value={form.fullName} onChangeText={set('fullName')} autoComplete="name" />
        <TextField label={t('Phone number')} placeholder={t('Phone number')} value={form.phone} onChangeText={set('phone')} keyboardType="phone-pad" autoComplete="tel" />

        <View style={{ gap: 6 }}>
          <Text style={{ marginLeft: 6, fontFamily: fonts.medium, fontSize: 12, color: colors.mutedForeground }}>{t('City')}</Text>
          <Pressable
            onPress={() => setCityOpen(true)}
            accessibilityRole="button"
            accessibilityLabel={form.city ? t('City: {city}. Change city', { city: form.city }) : t('Choose a city')}
            style={({ pressed }) => ({
              height: 50,
              borderRadius: radius.pill,
              borderWidth: 1,
              borderColor: colors.input,
              paddingHorizontal: 18,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              opacity: pressed ? 0.7 : 1,
            })}
          >
            <Text style={{ fontFamily: fonts.regular, fontSize: 15, color: form.city ? colors.foreground : colors.mutedForeground }}>
              {form.city || t('Choose a city')}
            </Text>
            <Feather name="chevron-down" size={18} color={colors.foreground} />
          </Pressable>
        </View>

        <TextField label={t('Delivery address')} placeholder={t('Street, building, landmark')} value={form.address} onChangeText={set('address')} autoComplete="street-address" />
        <TextField
          label={t('Delivery notes (optional)')}
          placeholder={t('Floor, best time to call…')}
          value={form.notes}
          onChangeText={set('notes')}
          multiline
          maxLength={300}
        />

        <Panel>
          <SummaryRow label={t('Products')} value={formatPrice(subtotal)} />
          <SummaryRow label={t('Delivery')} value={fee === null ? t('Choose a city') : formatPrice(fee)} />
          <View style={{ height: 1, backgroundColor: colors.border }} />
          <SummaryRow label={t('Final price')} value={fee === null ? '—' : formatPrice(finalTotal)} strong />
        </Panel>

        <Text style={{ fontFamily: fonts.regular, fontSize: 12, lineHeight: 17, color: colors.mutedForeground }}>
          {t('Payment is in cash on delivery. Orders are confirmed by phone.')}
        </Text>

        {error ? (
          <Text accessibilityLiveRegion="assertive" style={{ fontFamily: fonts.medium, fontSize: 13, color: colors.destructive }}>{error}</Text>
        ) : null}

        <Button title={t('Confirm order')} onPress={submit} loading={busy} disabled={items.length === 0} />
      </ScrollView>

      <CityPicker visible={cityOpen} selected={form.city} onSelect={set('city')} onClose={() => setCityOpen(false)} />
    </KeyboardAvoidingView>
  );
}
