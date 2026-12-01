import { useCallback, useEffect, useState } from 'react';
import { Image, Pressable, ScrollView, View, useWindowDimensions } from 'react-native';
import Text from '../components/Text';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Button from '../components/Button';
import FadeIn from '../components/FadeIn';
import { IconButton, Loading, ErrorState, Stepper } from '../components/ui';
import { useCatalog } from '../context/CatalogContext';
import { useCart } from '../context/CartContext';
import { useFavorites } from '../context/FavoritesContext';
import { fetchProduct } from '../services/productService';
import { fonts, radius } from '../theme';
import { useSettings } from '../context/SettingsContext';
import { formatPrice } from '../utils/format';
import { photoSource } from '../utils/images';

// GET /api/products/:id gives the fresh details (stock, price). The list item is shown straight away.
export default function ProductDetailScreen({ route, navigation }) {
  const { colors, t } = useSettings();
  const { id } = route.params;
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { getProduct } = useCatalog();
  const { addToCart, items } = useCart();
  const { isFavorite, toggleFavorite } = useFavorites();

  const [product, setProduct] = useState(() => getProduct(id));
  const [loading, setLoading] = useState(!product);
  const [error, setError] = useState('');
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  const load = useCallback(async () => {
    setError('');
    try {
      setProduct(await fetchProduct(id));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (!added) return undefined;
    const t = setTimeout(() => setAdded(false), 1500);
    return () => clearTimeout(t);
  }, [added]);

  if (!product) {
    return loading ? (
      <View style={{ flex: 1, backgroundColor: colors.background, paddingTop: insets.top }}>
        <Loading label={t('Loading this piece…')} />
      </View>
    ) : (
      <View style={{ flex: 1, backgroundColor: colors.background, paddingTop: insets.top + 12, paddingHorizontal: 16 }}>
        <IconButton icon="chevron-left" label={t('Back')} onPress={() => navigation.goBack()} />
        <ErrorState message={error} onRetry={load} title={t('This piece could not be loaded.')} />
      </View>
    );
  }

  const soldOut = product.stock <= 0;
  const inCart = items.find((l) => l.id === product.id)?.quantity ?? 0;
  const src = photoSource(product.image);
  const stockLabel = soldOut ? t('Sold out') : product.stock <= 5 ? t('Only {n} left', { n: product.stock }) : t('In stock');

  const handleAdd = () => {
    if (soldOut) return;
    addToCart(product, qty);
    setQty(1);
    setAdded(true);
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView contentContainerStyle={{ paddingBottom: 150 }} showsVerticalScrollIndicator={false}>
        <View style={{ width, height: width * 1.1, backgroundColor: colors.secondary }}>
          {src ? <Image source={src} style={{ width: '100%', height: '100%' }} resizeMode="cover" accessibilityIgnoresInvertColors /> : null}
          <View style={{ position: 'absolute', top: insets.top + 8, left: 16, right: 16, flexDirection: 'row', justifyContent: 'space-between' }}>
            <IconButton icon="chevron-left" label={t('Back')} onPress={() => navigation.goBack()} tone="dark" />
            <Pressable
              onPress={() => toggleFavorite(product.id)}
              accessibilityRole="button"
              accessibilityLabel={isFavorite(product.id) ? t('Remove from favourites') : t('Add to favourites')}
              accessibilityState={{ selected: isFavorite(product.id) }}
              hitSlop={8}
              style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.92)', alignItems: 'center', justifyContent: 'center' }}
            >
              <Ionicons name={isFavorite(product.id) ? 'heart' : 'heart-outline'} size={18} color={colors.ink} />
            </Pressable>
          </View>
        </View>

        <FadeIn style={{ paddingHorizontal: 22, paddingTop: 22, gap: 10 }}>
          <Text style={{ fontFamily: fonts.regular, fontSize: 11, letterSpacing: 1.3, textTransform: 'uppercase', color: colors.mutedForeground }}>{t(product.category)}</Text>
          {product.badge ? (
            <View style={{ alignSelf: 'flex-start', backgroundColor: colors.card, borderRadius: radius.pill, paddingHorizontal: 10, paddingVertical: 5 }}>
              <Text style={{ fontFamily: fonts.medium, fontSize: 10, letterSpacing: 0.9, textTransform: 'uppercase' }}>{product.badge}</Text>
            </View>
          ) : null}
          <Text accessibilityRole="header" style={{ fontFamily: fonts.regular, fontSize: 30, lineHeight: 35, letterSpacing: -0.6 }}>{product.name}</Text>
          <Text style={{ fontFamily: fonts.semibold, fontSize: 19 }}>{formatPrice(product.price)}</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: soldOut ? colors.destructive : colors.foreground }} />
            <Text style={{ fontFamily: fonts.medium, fontSize: 13, color: soldOut ? colors.destructive : colors.foreground }}>{stockLabel}</Text>
          </View>
          <Text style={{ marginTop: 6, fontFamily: fonts.regular, fontSize: 14.5, lineHeight: 23, color: colors.foreground }}>{product.description}</Text>
          {inCart > 0 ? <Text style={{ fontFamily: fonts.regular, fontSize: 13, color: colors.mutedForeground }}>{t('{n} already in your cart', { n: inCart })}</Text> : null}
          {error ? <Text style={{ fontFamily: fonts.regular, fontSize: 12.5, color: colors.destructive }}>{t('Could not refresh this piece:')} {error}</Text> : null}
        </FadeIn>
      </ScrollView>

      <View
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          paddingHorizontal: 20,
          paddingTop: 16,
          paddingBottom: insets.bottom + 14,
          backgroundColor: colors.background,
          borderTopWidth: 1,
          borderTopColor: colors.border,
          gap: 12,
        }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Stepper value={qty} onChange={setQty} min={1} max={Math.max(1, product.stock)} />
          <Text style={{ fontFamily: fonts.semibold, fontSize: 16 }}>{formatPrice(product.price * qty)}</Text>
        </View>
        <Button
          title={soldOut ? t('Sold out') : added ? t('Added to cart') : t('Add to cart')}
          icon={added ? 'check' : 'shopping-bag'}
          disabled={soldOut}
          onPress={handleAdd}
        />
        <Button title={t('Back to products')} variant="ghost" small onPress={() => navigation.goBack()} />
      </View>
    </View>
  );
}
