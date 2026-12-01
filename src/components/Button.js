import { ActivityIndicator, Pressable } from 'react-native';
import Text from './Text';
import { Feather } from '@expo/vector-icons';
import { fonts, radius } from '../theme';
import { useSettings } from '../context/SettingsContext';

// Pill buttons like the website's btn-glow / btn-ghost-glow.
// variant: primary (black), ghost (outlined), danger (outlined in red)
export default function Button({ title, onPress, variant = 'primary', loading = false, disabled = false, icon, small = false, style, accessibilityLabel }) {
  const { colors } = useSettings();
  const isPrimary = variant === 'primary';
  const isDanger = variant === 'danger';
  const off = disabled || loading;
  const fg = isPrimary ? colors.background : isDanger ? colors.destructive : colors.foreground;
  const border = isDanger ? colors.destructive : colors.foreground;

  return (
    <Pressable
      onPress={onPress}
      disabled={off}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel || title}
      accessibilityState={{ disabled: off, busy: loading }}
      style={({ pressed }) => [
        {
          minHeight: small ? 42 : 54,
          borderRadius: radius.pill,
          paddingHorizontal: 22,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 8,
          backgroundColor: isPrimary ? colors.foreground : 'transparent',
          borderWidth: isPrimary ? 0 : 1,
          borderColor: border,
          opacity: off ? 0.45 : pressed ? 0.85 : 1,
          transform: [{ scale: pressed && !off ? 0.98 : 1 }],
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={fg} />
      ) : (
        <>
          {icon ? <Feather name={icon} size={16} color={fg} /> : null}
          <Text style={{ fontFamily: fonts.medium, fontSize: small ? 13 : 15, color: fg, letterSpacing: 0.2 }}>{title}</Text>
        </>
      )}
    </Pressable>
  );
}
