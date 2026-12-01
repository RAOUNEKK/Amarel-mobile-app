import { View } from 'react-native';
import Text from './Text';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { fonts } from '../theme';
import { useSettings } from '../context/SettingsContext';
import { IconButton } from './ui';

// Top bar of the screens. Uses the phone's safe area, so it never sits under the status bar.
export default function ScreenHeader({ title, eyebrow, onBack, right, backLabel }) {
  const { colors, t } = useSettings();
  const insets = useSafeAreaInsets();
  return (
    <View style={{ paddingTop: insets.top + 10, paddingHorizontal: 20, paddingBottom: 14, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
      {onBack ? <IconButton icon="chevron-left" label={backLabel ?? t('Back')} onPress={onBack} /> : null}
      <View style={{ flex: 1, minWidth: 0 }}>
        {eyebrow ? (
          <Text style={{ fontFamily: fonts.regular, fontSize: 11, letterSpacing: 1.3, textTransform: 'uppercase', color: colors.mutedForeground }}>{eyebrow}</Text>
        ) : null}
        {title ? (
          <Text accessibilityRole="header" numberOfLines={1} style={{ fontFamily: fonts.regular, fontSize: 28, letterSpacing: -0.6, color: colors.foreground }}>
            {title}
          </Text>
        ) : null}
      </View>
      {right}
    </View>
  );
}
