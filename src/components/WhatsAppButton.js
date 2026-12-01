import { Alert, Image, Linking, Pressable, View } from 'react-native';
import { useSettings } from '../context/SettingsContext';
import { WHATSAPP_NUMBER } from '../config';

const SIZE = 58;

// Floating WhatsApp button. It opens the chat with the owner's number.
// Light theme: the dark logo on a white disc. Dark theme: the light logo on a black disc.
export default function WhatsAppButton({ bottom = 20, right = 16 }) {
  const { colors, isDark, t } = useSettings();

  const open = async () => {
    if (!WHATSAPP_NUMBER) {
      Alert.alert('WhatsApp', t('The WhatsApp number of the shop is not set yet.'));
      return;
    }
    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(t('Hello AMARÉL, I would like some information.'))}`;
    try {
      await Linking.openURL(url);
    } catch {
      Alert.alert('WhatsApp', t('WhatsApp could not be opened on this phone.'));
    }
  };

  return (
    <Pressable
      onPress={open}
      accessibilityRole="button"
      accessibilityLabel={t('Chat with us on WhatsApp')}
      style={({ pressed }) => ({
        position: 'absolute',
        right,
        bottom,
        width: SIZE,
        height: SIZE,
        borderRadius: SIZE / 2,
        backgroundColor: isDark ? '#000000' : '#ffffff',
        borderWidth: 1,
        borderColor: isDark ? colors.input : colors.border,
        alignItems: 'center',
        justifyContent: 'center',
        elevation: 6,
        shadowColor: '#000',
        shadowOpacity: isDark ? 0.5 : 0.18,
        shadowRadius: 10,
        shadowOffset: { width: 0, height: 4 },
        transform: [{ scale: pressed ? 0.94 : 1 }],
      })}
    >
      <View pointerEvents="none">
        {isDark ? (
          <Image source={require('../../assets/whatsapp-light.png')} style={{ width: SIZE - 2, height: SIZE - 2 }} resizeMode="contain" />
        ) : (
          <Image source={require('../../assets/whatsapp-dark.png')} style={{ width: 34, height: 34 }} resizeMode="contain" />
        )}
      </View>
    </Pressable>
  );
}
