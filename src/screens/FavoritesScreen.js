import { useMemo } from 'react';
import { FlatList, View, useWindowDimensions } from 'react-native';
import ProductCard from '../components/ProductCard';
import ScreenHeader from '../components/ScreenHeader';
import { EmptyState, Loading } from '../components/ui';
import { useCatalog } from '../context/CatalogContext';
import { useCart } from '../context/CartContext';
import { useFavorites } from '../context/FavoritesContext';
import { useSettings } from '../context/SettingsContext';

const GAP = 14;
const PADDING = 20;

// Saved pieces (the heart on the website). Products come from the catalogue, so removed items disappear.
export default function FavoritesScreen({ navigation }) {
  const { colors, t } = useSettings();
  const { width } = useWindowDimensions();
  const { products, status } = useCatalog();
  const { favoriteIds, isFavorite, toggleFavorite } = useFavorites();
  const { addToCart } = useCart();
  const cardWidth = (width - PADDING * 2 - GAP) / 2;

  const saved = useMemo(() => products.filter((p) => favoriteIds.includes(p.id)), [products, favoriteIds]);

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScreenHeader eyebrow={t('Your selection')} title={t('Favourites')} />
      <FlatList
        data={saved}
        keyExtractor={(p) => p.id}
        numColumns={2}
        columnWrapperStyle={{ gap: GAP, paddingHorizontal: PADDING }}
        contentContainerStyle={{ paddingBottom: 24, flexGrow: 1 }}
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
        ListEmptyComponent={
          status === 'loading' && products.length === 0 ? (
            <Loading label={t('Loading your favourites…')} />
          ) : (
            <EmptyState
              title={t('No favourites yet.')}
              text={t('Tap the heart on a piece you love and it will wait for you here.')}
              actionTitle={t('Browse the shop')}
              onAction={() => navigation.navigate('Shop')}
            />
          )
        }
      />
    </View>
  );
}
