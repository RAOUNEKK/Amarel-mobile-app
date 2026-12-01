import { useMemo, useState } from 'react';
import { FlatList, Modal, Pressable, View } from 'react-native';
import Text from './Text';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { DELIVERY_CITIES } from '../data/delivery';
import { fonts } from '../theme';
import { useSettings } from '../context/SettingsContext';
import { formatPrice } from '../utils/format';
import TextField from './TextField';
import { IconButton } from './ui';

// Full list of delivery cities with their fee (58 cities, same as the web checkout).
export default function CityPicker({ visible, selected, onSelect, onClose }) {
  const { colors, t } = useSettings();
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState('');
  const cities = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? DELIVERY_CITIES.filter((c) => c.city.toLowerCase().includes(q)) : DELIVERY_CITIES;
  }, [query]);

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={{ flex: 1, backgroundColor: colors.background, paddingTop: insets.top + 10, paddingHorizontal: 20 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
          <Text style={{ fontFamily: fonts.regular, fontSize: 24, letterSpacing: -0.4 }}>{t('Choose a city')}</Text>
          <IconButton icon="x" label={t('Close')} onPress={onClose} />
        </View>
        <TextField placeholder={t('Search a city')} value={query} onChangeText={setQuery} autoCorrect={false} />
        <FlatList
          data={cities}
          keyExtractor={(c) => c.city}
          style={{ marginTop: 12 }}
          contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}
          keyboardShouldPersistTaps="handled"
          renderItem={({ item }) => {
            const active = item.city === selected;
            return (
              <Pressable
                onPress={() => {
                  onSelect(item.city);
                  onClose();
                }}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                style={({ pressed }) => ({
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  paddingVertical: 15,
                  paddingHorizontal: 4,
                  borderBottomWidth: 1,
                  borderBottomColor: colors.border,
                  opacity: pressed ? 0.6 : 1,
                })}
              >
                <Text style={{ fontFamily: active ? fonts.semibold : fonts.regular, fontSize: 15 }}>{item.city}</Text>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                  <Text style={{ fontFamily: fonts.regular, fontSize: 13, color: colors.mutedForeground }}>{formatPrice(item.fee)}</Text>
                  {active ? <Feather name="check" size={16} color={colors.foreground} /> : null}
                </View>
              </Pressable>
            );
          }}
        />
      </View>
    </Modal>
  );
}
