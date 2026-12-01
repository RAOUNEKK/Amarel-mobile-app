import { Text as RNText } from 'react-native';
import { useSettings } from '../context/SettingsContext';

// Text that follows the theme: black on the light theme, white on the dark one.
// An explicit `color` in `style` still wins, so existing styles keep working.
export default function Text({ style, ...props }) {
  const { colors } = useSettings();
  return <RNText {...props} style={[{ color: colors.foreground }, style]} />;
}
