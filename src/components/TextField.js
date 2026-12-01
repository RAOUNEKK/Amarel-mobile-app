import { useState } from 'react';
import { TextInput, View } from 'react-native';
import Text from './Text';
import { fonts, radius } from '../theme';
import { useSettings } from '../context/SettingsContext';

// Input with the website's pill style (input-glow). multiline gives the rounded text area.
export default function TextField({ label, multiline = false, style, ...props }) {
  const { colors } = useSettings();
  const [focused, setFocused] = useState(false);
  return (
    <View style={[{ gap: 6 }, style]}>
      {label ? <Text style={{ fontFamily: fonts.medium, fontSize: 12, color: colors.mutedForeground, marginLeft: 6 }}>{label}</Text> : null}
      <TextInput
        placeholderTextColor={colors.mutedForeground}
        accessibilityLabel={label || props.placeholder}
        multiline={multiline}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={{
          fontFamily: fonts.regular,
          fontSize: 15,
          color: colors.foreground,
          backgroundColor: colors.background,
          borderWidth: 1,
          borderColor: focused ? colors.foreground : colors.input,
          borderRadius: multiline ? 20 : radius.pill,
          paddingHorizontal: 18,
          paddingVertical: multiline ? 14 : 12,
          minHeight: multiline ? 92 : 50,
          textAlignVertical: multiline ? 'top' : 'center',
        }}
        {...props}
      />
    </View>
  );
}
