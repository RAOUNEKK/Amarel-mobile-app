import { memo, useEffect, useRef, useState } from 'react';
import { Animated, Image, Pressable, View } from 'react-native';
import Text from './Text';
import { Feather, Ionicons } from '@expo/vector-icons';
import { fonts } from '../theme';
import { useSettings } from '../context/SettingsContext';
import { formatPrice } from '../utils/format';
import { photoSource } from '../utils/images';

// Staggered image heights, like the website's shop grid.
const ASPECTS = [1.05, 1.2, 1.45, 1];

function ProductCard({ product, index = 0, width, favorite, onPress, onToggleFavorite, onAdd }) {
  const { colors, t } = useSettings();
  const scale = useRef(new Animated.Value(1)).current;
  const [added, setAdded] = useState(false);
  const soldOut = product.stock <= 0;
  const src = photoSource(product.image);

  // "Added" feedback on the button, without blocking the user
  useEffect(() => {
    if (!added) return undefined;
    const t = setTimeout(() => setAdded(false), 1200);
    return () => clearTimeout(t);
  }, [added]);

  const press = (to) => Animated.spring(scale, { toValue: to, useNativeDriver: true, friction: 7, tension: 140 }).start();

  return (
    <Animated.View style={{ width, marginBottom: 24, transform: [{ scale }] }}>
      <View style={{ aspectRatio: 1 / ASPECTS[index % ASPECTS.length], borderRadius: 24, overflow: 'hidden', backgroundColor: colors.secondary }}>
        <Pressable
          onPress={() => onPress(product)}
          onPressIn={() => press(0.97)}
          onPressOut={() => press(1)}
          accessibilityRole="button"
          accessibilityLabel={t('View {name}', { name: product.name })}
          style={{ flex: 1 }}
        >
          {src ? (
            <Image source={src} style={{ width: '100%', height: '100%' }} resizeMode="cover" />
          ) : (
            <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
              <Feather name="image" size={26} color={colors.mutedForeground} />
            </View>
          )}
        </Pressable>

        {product.badge ? (
          <View pointerEvents="none" style={{ position: 'absolute', top: 10, left: 10, backgroundColor: 'rgba(255,255,255,0.92)', borderRadius: 999, paddingHorizontal: 9, paddingVertical: 4 }}>
            <Text style={{ fontFamily: fonts.medium, fontSize: 9.5, letterSpacing: 0.9, textTransform: 'uppercase', color: colors.ink }}>{product.badge}</Text>
          </View>
        ) : null}

        <Pressable
          onPress={() => onToggleFavorite(product.id)}
          hitSlop={6}
          accessibilityRole="button"
          accessibilityState={{ selected: favorite }}
          accessibilityLabel={favorite ? t('Remove {name} from favourites', { name: product.name }) : t('Add {name} to favourites', { name: product.name })}
          style={{ position: 'absolute', top: 10, right: 10, width: 32, height: 32, borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.92)', alignItems: 'center', justifyContent: 'center' }}
        >
          <Ionicons name={favorite ? 'heart' : 'heart-outline'} size={16} color={colors.ink} />
        </Pressable>

        <Pressable
          onPress={() => {
            onAdd(product);
            setAdded(true);
          }}
          disabled={soldOut}
          accessibilityRole="button"
          accessibilityLabel={soldOut ? t('{name} is sold out', { name: product.name }) : t('Add {name} to cart', { name: product.name })}
          style={({ pressed }) => ({
            position: 'absolute',
            right: 10,
            bottom: 10,
            height: 36,
            minWidth: 36,
            paddingHorizontal: soldOut ? 12 : 0,
            width: soldOut ? undefined : 36,
            borderRadius: 18,
            backgroundColor: soldOut ? 'rgba(255,255,255,0.92)' : colors.foreground,
            alignItems: 'center',
            justifyContent: 'center',
            opacity: pressed ? 0.8 : 1,
          })}
        >
          {soldOut ? (
            <Text style={{ fontFamily: fonts.medium, fontSize: 10.5, color: colors.ink }}>{t('Sold out')}</Text>
          ) : (
            <Feather name={added ? 'check' : 'plus'} size={16} color={colors.background} />
          )}
        </Pressable>
      </View>

      <Pressable
        onPress={() => onPress(product)}
        accessibilityRole="button"
        accessibilityLabel={t('{name}, {price}. Open details', { name: product.name, price: formatPrice(product.price) })}
        style={{ marginTop: 10, paddingHorizontal: 4 }}
      >
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', gap: 8 }}>
          <Text numberOfLines={1} style={{ flex: 1, fontFamily: fonts.semibold, fontSize: 13.5, color: colors.foreground }}>{product.name}</Text>
          <Text style={{ fontFamily: fonts.regular, fontSize: 12.5, color: colors.foreground }}>{formatPrice(product.price)}</Text>
        </View>
        <Text numberOfLines={2} style={{ marginTop: 4, fontFamily: fonts.regular, fontSize: 11.5, lineHeight: 16, color: colors.mutedForeground }}>
          {product.description}
        </Text>
      </Pressable>
    </Animated.View>
  );
}

export default memo(ProductCard);
