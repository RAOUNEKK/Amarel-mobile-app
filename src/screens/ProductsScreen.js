import { useMemo, useState } from 'react';
import { FlatList, Image, RefreshControl, ScrollView, View, useWindowDimensions } from 'react-native';
import Text from '../components/Text';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Brand } from '../components/Logo';
import ProductCard from '../components/ProductCard';
import TextField from '../components/TextField';
import FadeIn from '../components/FadeIn';
import { Chip, EmptyState, ErrorState, Loading } from '../components/ui';
import { useCatalog } from '../context/CatalogContext';
import { useCart } from '../context/CartContext';
import { useFavorites } from '../context/FavoritesContext';
import { CATEGORIES } from '../config';
import { fonts, HERO_HEADLINE, HERO_INTRO, radius } from '../theme';
import { useSettings } from '../context/SettingsContext';
import QuickSettings from '../components/QuickSettings';

const FILTERS = ['All', ...CATEGORIES];
const GAP = 14;
const PADDING = 20;

// The shop: hero banner, search, category filter and the product grid (same content as the website).
export default function ProductsScreen({ navigation }) {
  const { colors, t } = useSettings();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { products, status, error, refresh } = useCatalog();
  const { addToCart } = useCart();
  const { isFavorite, toggleFavorite } = useFavorites();
  const [category, setCategory] = useState('All');
  const [query, setQuery] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const cardWidth = (width - PADDING * 2 - GAP) / 2;

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter(
      (p) =>
        (category === 'All' || p.category === category) &&
        (!q || p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q))
    );
  }, [products, category, query]);

  const onRefresh = async () => {
    setRefreshing(true);
    await refresh();
    setRefreshing(false);
  };

  const header = (
    <View>
      <View style={{ paddingTop: insets.top + 10, paddingHorizontal: PADDING, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
        <Brand />
        <QuickSettings />
      </View>

      <FadeIn style={{ marginHorizontal: PADDING, height: 232, borderRadius: radius.lg, overflow: 'hidden', backgroundColor: colors.olive }}>
        <Image source={require('../../assets/images/room-salon.jpg')} style={{ position: 'absolute', width: '100%', height: '100%' }} resizeMode="cover" accessibilityIgnoresInvertColors />
        <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(46,45,33,0.55)' }} />
        <View style={{ flex: 1, padding: 22, justifyContent: 'flex-end' }}>
          <Text accessibilityRole="header" style={{ fontFamily: fonts.light, fontSize: 23, lineHeight: 29, letterSpacing: -0.2, textTransform: 'uppercase', color: colors.white }}>
            {t(HERO_HEADLINE)}
          </Text>
          <Text numberOfLines={3} style={{ marginTop: 8, fontFamily: fonts.regular, fontSize: 12, lineHeight: 17, color: 'rgba(255,255,255,0.82)' }}>
            {t(HERO_INTRO)}
          </Text>
        </View>
      </FadeIn>

      <View style={{ paddingHorizontal: PADDING, marginTop: 18 }}>
        <TextField
          placeholder={t('Search in store')}
          value={query}
          onChangeText={setQuery}
          autoCorrect={false}
          returnKeyType="search"
          style={{ marginBottom: 14 }}
        />
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: PADDING, gap: 8, paddingBottom: 22 }}>
        {FILTERS.map((f) => (
          <Chip key={f} label={t(f)} active={category === f} onPress={() => setCategory(f)} />
        ))}
      </ScrollView>

      {status === 'error' && products.length > 0 ? (
        <Text style={{ marginHorizontal: PADDING, marginBottom: 12, fontFamily: fonts.regular, fontSize: 12.5, color: colors.destructive }}>
          {t('Could not refresh the list. Showing the last products loaded.')} {error}
        </Text>
      ) : null}
    </View>
  );

  let empty;
  if (status === 'loading' && products.length === 0) empty = <Loading label={t('Loading the collection…')} />;
  else if (status === 'error' && products.length === 0) empty = <ErrorState message={error} onRetry={refresh} title={t('The shop is unreachable.')} />;
  else if (products.length === 0) empty = <EmptyState title={t('No pieces in the shop yet.')} text={t('New arrivals will appear here soon.')} />;
  else empty = <EmptyState title={t('Nothing matches yet.')} text={t('Try another category or a different search.')} actionTitle={query || category !== 'All' ? t('Clear filters') : undefined} onAction={() => { setQuery(''); setCategory('All'); }} />;

  return (
    <FlatList
      data={visible}
      keyExtractor={(p) => p.id}
      numColumns={2}
      columnWrapperStyle={{ gap: GAP, paddingHorizontal: PADDING }}
      contentContainerStyle={{ paddingBottom: 24 }}
      ListHeaderComponent={header}
      ListEmptyComponent={empty}
      keyboardShouldPersistTaps="handled"
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.foreground} />}
      renderItem={({ item, index }) => (
        <ProductCard
          product={item}
          index={index}
          width={cardWidth}
          favorite={isFavorite(item.id)}
          onPress={(p) => navigation.navigate('ProductDetail', { id: p.id })}
          onToggleFavorite={toggleFavorite}
          onAdd={(p) => addToCart(p)}
        />
      )}
    />
  );
}
