import { View } from 'react-native';
import Text from './Text';
import Svg, { Circle, Path } from 'react-native-svg';
import { fonts } from '../theme';
import { useSettings } from '../context/SettingsContext';

// The AMARÉL mark, drawn with the exact geometry of frontend/src/components/Logo.tsx.
// (It is also the favicon of the website, which is used as the app icon.)
export function LogoMark({ size = 30, color, detail }) {
  const { colors } = useSettings();
  color = color ?? colors.foreground;
  detail = detail ?? colors.background;
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <Circle cx="16" cy="16" r="16" fill={color} />
      <Path d="M9.5 23V14.2a6.5 6.5 0 0 1 13 0V23" stroke={detail} strokeWidth={1.7} strokeLinecap="round" />
      <Circle cx="16" cy="15.5" r="2.1" fill={detail} />
      <Path d="M7.5 23h17" stroke={detail} strokeWidth={1.7} strokeLinecap="round" />
    </Svg>
  );
}

export function Wordmark({ size = 16, color }) {
  const { colors } = useSettings();
  color = color ?? colors.foreground;
  return (
    <Text style={{ fontFamily: fonts.semibold, fontSize: size, letterSpacing: size * 0.2, color, textTransform: 'uppercase' }}>
      AMARÉL
    </Text>
  );
}

// Mark + wordmark in the header, as on the website.
export function Brand({ markSize = 28, color }) {
  const { colors } = useSettings();
  color = color ?? colors.foreground;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }} accessibilityRole="header" accessible accessibilityLabel="AMARÉL">
      <LogoMark size={markSize} color={color} />
      <Wordmark size={16} color={color} />
    </View>
  );
}
