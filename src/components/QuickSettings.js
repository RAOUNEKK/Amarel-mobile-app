import { Pressable, View } from 'react-native';
import { fonts, radius } from '../theme';
import { useSettings } from '../context/SettingsContext';
import Text from './Text';
import { IconButton } from './ui';

// Two small controls for the top of a screen: language (EN / FR) and light / dark.
export default function QuickSettings() {
  const { colors, lang, setLang, isDark, toggleTheme, t } = useSettings();
  const next = lang === 'fr' ? 'en' : 'fr';
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
      <Pressable
        onPress={() => setLang(next)}
        hitSlop={6}
        accessibilityRole="button"
        accessibilityLabel={t('Language')}
        accessibilityHint={next === 'fr' ? 'Français' : 'English'}
        style={({ pressed }) => ({
          height: 34,
          paddingHorizontal: 12,
          borderRadius: radius.pill,
          borderWidth: 1,
          borderColor: colors.input,
          alignItems: 'center',
          justifyContent: 'center',
          opacity: pressed ? 0.6 : 1,
        })}
      >
        <Text style={{ fontFamily: fonts.semibold, fontSize: 12, letterSpacing: 0.8 }}>{lang === 'fr' ? 'FR' : 'EN'}</Text>
      </Pressable>
      <IconButton icon={isDark ? 'sun' : 'moon'} label={isDark ? t('Light mode') : t('Dark mode')} onPress={toggleTheme} size={36} />
    </View>
  );
}
