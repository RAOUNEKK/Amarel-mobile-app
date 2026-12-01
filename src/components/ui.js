import { ActivityIndicator, Pressable, View } from 'react-native';
import Text from './Text';
import { Feather } from '@expo/vector-icons';
import { fonts, radius } from '../theme';
import { useSettings } from '../context/SettingsContext';
import Button from './Button';

// Small reusable pieces shared by the screens.

export function IconButton({ icon, label, onPress, tone = 'light', size = 40 }) {
  const { colors } = useSettings();
  const bg = tone === 'dark' ? 'rgba(255,255,255,0.92)' : 'transparent';
  const iconColor = tone === 'dark' ? colors.ink : colors.foreground;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={8}
      style={({ pressed }) => ({
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: bg,
        borderWidth: tone === 'outline' ? 1 : 0,
        borderColor: colors.input,
        alignItems: 'center',
        justifyContent: 'center',
        opacity: pressed ? 0.6 : 1,
      })}
    >
      <Feather name={icon} size={18} color={iconColor} />
    </Pressable>
  );
}

export function Chip({ label, active, onPress, disabled }) {
  const { colors, t } = useSettings();
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected: !!active, disabled: !!disabled }}
      style={({ pressed }) => ({
        height: 38,
        paddingHorizontal: 16,
        borderRadius: radius.pill,
        borderWidth: 1,
        borderColor: active ? colors.foreground : colors.input,
        backgroundColor: active ? colors.foreground : colors.background,
        justifyContent: 'center',
        opacity: disabled ? 0.4 : pressed ? 0.8 : 1,
      })}
    >
      <Text style={{ fontFamily: fonts.medium, fontSize: 12.5, color: active ? colors.background : colors.foreground }}>{label}</Text>
    </Pressable>
  );
}

export function Loading({ label }) {
  const { colors, t } = useSettings();
  return (
    <View style={{ paddingVertical: 48, alignItems: 'center', gap: 12 }} accessibilityLiveRegion="polite">
      <ActivityIndicator color={colors.foreground} />
      <Text style={{ fontFamily: fonts.regular, fontSize: 13, color: colors.mutedForeground }}>{label ?? t('Loading…')}</Text>
    </View>
  );
}

export function ErrorState({ message, onRetry, title }) {
  const { colors, t } = useSettings();
  return (
    <View style={{ paddingVertical: 40, paddingHorizontal: 28, alignItems: 'center', gap: 10 }}>
      <Feather name="wifi-off" size={26} color={colors.mutedForeground} />
      <Text style={{ fontFamily: fonts.semibold, fontSize: 16, textAlign: 'center' }}>{title ?? t('We could not load this.')}</Text>
      <Text style={{ fontFamily: fonts.regular, fontSize: 13, lineHeight: 19, textAlign: 'center', color: colors.mutedForeground }}>{message}</Text>
      {onRetry ? <Button title={t('Try again')} variant="ghost" small onPress={onRetry} icon="refresh-cw" style={{ marginTop: 10 }} /> : null}
    </View>
  );
}

export function EmptyState({ title, text, actionTitle, onAction }) {
  const { colors } = useSettings();
  return (
    <View style={{ paddingVertical: 56, paddingHorizontal: 28, alignItems: 'center', gap: 8 }}>
      <Text style={{ fontFamily: fonts.regular, fontSize: 24, letterSpacing: -0.4, textAlign: 'center' }}>{title}</Text>
      {text ? <Text style={{ fontFamily: fonts.regular, fontSize: 14, lineHeight: 20, textAlign: 'center', color: colors.mutedForeground }}>{text}</Text> : null}
      {actionTitle && onAction ? <Button title={actionTitle} variant="ghost" small onPress={onAction} style={{ marginTop: 16 }} /> : null}
    </View>
  );
}

// − 2 + quantity control. min 0 on the cart means "remove the line".
export function Stepper({ value, onChange, min = 1, max = 99 }) {
  const { colors, t } = useSettings();
  const btn = (disabled) => ({ width: 38, height: 38, alignItems: 'center', justifyContent: 'center', opacity: disabled ? 0.3 : 1 });
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: colors.input, borderRadius: radius.pill, alignSelf: 'flex-start' }}>
      <Pressable onPress={() => onChange(value - 1)} disabled={value <= min} style={btn(value <= min)} accessibilityRole="button" accessibilityLabel={t('Decrease quantity')}>
        <Feather name="minus" size={15} color={colors.foreground} />
      </Pressable>
      <Text accessibilityLiveRegion="polite" style={{ minWidth: 28, textAlign: 'center', fontFamily: fonts.medium, fontSize: 14 }}>{value}</Text>
      <Pressable onPress={() => onChange(value + 1)} disabled={value >= max} style={btn(value >= max)} accessibilityRole="button" accessibilityLabel={t('Increase quantity')}>
        <Feather name="plus" size={15} color={colors.foreground} />
      </Pressable>
    </View>
  );
}

export function StatusPill({ status }) {
  const { statusColors, t } = useSettings();
  const c = statusColors[status] || statusColors.Pending;
  return (
    <View style={{ backgroundColor: c.bg, borderRadius: radius.pill, paddingHorizontal: 11, paddingVertical: 5 }}>
      <Text style={{ fontFamily: fonts.medium, fontSize: 11.5, color: c.fg }}>{t(status)}</Text>
    </View>
  );
}

export function SummaryRow({ label, value, strong = false }) {
  const { colors } = useSettings();
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
      <Text style={{ flexShrink: 1, fontFamily: fonts.regular, fontSize: strong ? 15 : 13.5, color: strong ? colors.foreground : colors.mutedForeground }}>{label}</Text>
      <Text style={{ fontFamily: strong ? fonts.semibold : fonts.regular, fontSize: strong ? 16 : 13.5, color: colors.foreground }}>{value}</Text>
    </View>
  );
}

// Light grey card used for orders, summaries and the account panel (website's card-glow surface).
export function Panel({ children, style }) {
  const { colors } = useSettings();
  return <View style={[{ backgroundColor: colors.card, borderRadius: radius.lg, padding: 18, gap: 12 }, style]}>{children}</View>;
}
