import { Alert, FlatList, Image, Pressable, View } from 'react-native';
import Text from '../components/Text';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Button from '../components/Button';
import ScreenHeader from '../components/ScreenHeader';
import { EmptyState, Stepper, SummaryRow } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { fonts, radius } from '../theme';
import { useSettings } from '../context/SettingsContext';
import { formatPrice } from '../utils/format';
import { photoSource } from '../utils/images';

// The cart. Quantities and removal work like the website's cart drawer.
export default function CartScreen({ navigation }) {
  const { colors, t } = useSettings();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { items, count, subtotal, setQuantity, removeFromCart, clearCart, syncError } = useCart();

  const confirmClear = () =>
    Alert.alert(t('Clear your cart?'), t('All the pieces will be removed from your cart.'), [
      { text: t('Keep them'), style: 'cancel' },
      { text: t('Clear cart'), style: 'destructive', onPress: clearCart },
    ]);

  if (items.length === 0) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background }}>
        <ScreenHeader eyebrow={t('Your selection')} title={t('Cart')} />
        <EmptyState
          title={t('Your cart is quiet.')}
          text={t('Add a piece you love to begin.')}
          actionTitle={t('Browse the shop')}
          onAction={() => navigation.navigate('Shop')}
        />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScreenHeader eyebrow={count === 1 ? t('{count} item', { count }) : t('{count} items', { count })} title={t('Cart')} />

      {syncError ? (
        <Text style={{ marginHorizontal: 20, marginBottom: 10, fontFamily: fonts.regular, fontSize: 12.5, color: colors.destructive }}>{syncError}</Text>
      ) : null}

      <FlatList
        data={items}
        keyExtractor={(l) => l.id}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 16, gap: 12 }}
        renderItem={({ item }) => {
          const src = photoSource(item.image);
          return (
            <View style={{ flexDirection: 'row', gap: 14, padding: 12, borderRadius: radius.lg, backgroundColor: colors.card }}>
              <View style={{ width: 76, height: 76, borderRadius: 16, overflow: 'hidden', backgroundColor: colors.secondary }}>
                {src ? <Image source={src} style={{ width: '100%', height: '100%' }} resizeMode="cover" /> : null}
              </View>
              <View style={{ flex: 1, gap: 6, minWidth: 0 }}>
                <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 }}>
                  <Text numberOfLines={2} style={{ flex: 1, fontFamily: fonts.semibold, fontSize: 14, lineHeight: 19 }}>{item.name}</Text>
                  <Pressable onPress={() => removeFromCart(item.id)} hitSlop={10} accessibilityRole="button" accessibilityLabel={t('Remove {name}', { name: item.name })}>
                    <Feather name="trash-2" size={16} color={colors.mutedForeground} />
                  </Pressable>
                </View>
                <Text style={{ fontFamily: fonts.regular, fontSize: 13, color: colors.mutedForeground }}>{formatPrice(item.price)}</Text>
                <Stepper value={item.quantity} min={0} max={99} onChange={(q) => setQuantity(item.id, q)} />
              </View>
            </View>
          );
        }}
      />

      <View style={{ paddingHorizontal: 20, paddingTop: 16, paddingBottom: Math.max(insets.bottom, 8) + 10, borderTopWidth: 1, borderTopColor: colors.border, gap: 12, backgroundColor: colors.background }}>
        <SummaryRow label={t('Subtotal')} value={formatPrice(subtotal)} strong />
        <Text style={{ fontFamily: fonts.regular, fontSize: 12, lineHeight: 17, color: colors.mutedForeground }}>
          {t('The delivery fee is added at checkout, depending on your city. Payment is in cash on delivery.')}
          {user ? '' : ` ${t('Your cart stays on this phone. Log in to keep it on your account.')}`}
        </Text>
        <Button title={t('Checkout')} icon="arrow-right" onPress={() => navigation.navigate('Checkout')} />
        <Button title={t('Clear cart')} variant="ghost" small onPress={confirmClear} />
      </View>
    </View>
  );
}
