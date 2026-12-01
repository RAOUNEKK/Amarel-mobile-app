import { Pressable, ScrollView, View } from 'react-native';
import Text from '../components/Text';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Button from '../components/Button';
import FadeIn from '../components/FadeIn';
import { Chip, Panel } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { fonts, radius, SLOGAN } from '../theme';
import { useSettings } from '../context/SettingsContext';

import { firstName } from '../utils/format';

function ListRow({ icon, label, onPress }) {
  const { colors } = useSettings();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 14, opacity: pressed ? 0.6 : 1 })}
    >
      <View style={{ width: 38, height: 38, borderRadius: 19, backgroundColor: colors.background, alignItems: 'center', justifyContent: 'center' }}>
        <Feather name={icon} size={17} color={colors.foreground} />
      </View>
      <Text style={{ flex: 1, fontFamily: fonts.medium, fontSize: 15 }}>{label}</Text>
      <Feather name="chevron-right" size={18} color={colors.mutedForeground} />
    </Pressable>
  );
}

// Account page: profile, shortcuts, owner dashboard (owner only) and log out.
export default function AccountScreen({ navigation }) {
  const { colors, t, themeMode, setThemeMode, lang, setLang } = useSettings();
  const insets = useSafeAreaInsets();
  const { user, isAdmin, logout, showLogin } = useAuth();

  return (
    <ScrollView contentContainerStyle={{ paddingTop: insets.top + 12, paddingHorizontal: 20, paddingBottom: 28, gap: 16 }}>
      <FadeIn>
        <Text style={{ fontFamily: fonts.regular, fontSize: 11, letterSpacing: 1.3, textTransform: 'uppercase', color: colors.mutedForeground }}>{t('Account')}</Text>
        <Text accessibilityRole="header" style={{ marginTop: 4, fontFamily: fonts.regular, fontSize: 28, letterSpacing: -0.6 }}>
          {user ? t('Hello, {name}', { name: firstName(user.name) }) : t('Welcome')}
        </Text>
      </FadeIn>

      {user ? (
        <FadeIn delay={80} style={{ gap: 14 }}>
          <Panel style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
            <View style={{ width: 52, height: 52, borderRadius: 26, backgroundColor: colors.olive, alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ fontFamily: fonts.semibold, fontSize: 20, color: colors.background }}>{user.name.charAt(0).toUpperCase()}</Text>
            </View>
            <View style={{ flex: 1, minWidth: 0 }}>
              <Text numberOfLines={1} style={{ fontFamily: fonts.semibold, fontSize: 16 }}>{user.name}</Text>
              <Text numberOfLines={1} style={{ fontFamily: fonts.regular, fontSize: 12.5, color: colors.mutedForeground }}>{user.email}</Text>
              <Text style={{ marginTop: 4, fontFamily: fonts.medium, fontSize: 10.5, letterSpacing: 1, textTransform: 'uppercase', color: colors.mutedForeground }}>
                {isAdmin ? t('Store owner') : t('Customer')}
              </Text>
            </View>
          </Panel>

          <View style={{ backgroundColor: colors.background, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, paddingHorizontal: 16 }}>
            <ListRow icon="package" label={t('My orders')} onPress={() => navigation.navigate('Orders')} />
            <View style={{ height: 1, backgroundColor: colors.border }} />
            <ListRow icon="heart" label={t('Favourites')} onPress={() => navigation.navigate('Favourites')} />
            {isAdmin ? (
              <>
                <View style={{ height: 1, backgroundColor: colors.border }} />
                <ListRow icon="grid" label={t('Owner dashboard')} onPress={() => navigation.navigate('Owner')} />
              </>
            ) : null}
          </View>

          <Button title={t('Log out')} variant="ghost" icon="log-out" onPress={logout} />
        </FadeIn>
      ) : (
        <FadeIn delay={80} style={{ gap: 14 }}>
          <Panel>
            <Text style={{ fontFamily: fonts.semibold, fontSize: 16 }}>{t('You are browsing as a guest.')}</Text>
            <Text style={{ fontFamily: fonts.regular, fontSize: 13, lineHeight: 19, color: colors.mutedForeground }}>
              {t('Your cart and favourites stay on this phone. Log in or create an account to keep them on your account and follow your orders on any device.')}
            </Text>
            <Button title={t('Log in or create an account')} onPress={showLogin} style={{ marginTop: 6 }} />
          </Panel>
          <View style={{ backgroundColor: colors.background, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, paddingHorizontal: 16 }}>
            <ListRow icon="package" label={t('My orders')} onPress={() => navigation.navigate('Orders')} />
          </View>
        </FadeIn>
      )}

      <FadeIn delay={120}>
        <Panel>
          <Text style={{ fontFamily: fonts.semibold, fontSize: 16 }}>{t('Preferences')}</Text>
          <Text style={{ fontFamily: fonts.medium, fontSize: 11.5, letterSpacing: 0.8, textTransform: 'uppercase', color: colors.mutedForeground }}>{t('Appearance')}</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            <Chip label={t('System')} active={themeMode === 'system'} onPress={() => setThemeMode('system')} />
            <Chip label={t('Light')} active={themeMode === 'light'} onPress={() => setThemeMode('light')} />
            <Chip label={t('Dark')} active={themeMode === 'dark'} onPress={() => setThemeMode('dark')} />
          </View>
          <Text style={{ marginTop: 4, fontFamily: fonts.medium, fontSize: 11.5, letterSpacing: 0.8, textTransform: 'uppercase', color: colors.mutedForeground }}>{t('Language')}</Text>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Chip label="English" active={lang === 'en'} onPress={() => setLang('en')} />
            <Chip label="Français" active={lang === 'fr'} onPress={() => setLang('fr')} />
          </View>
        </Panel>
      </FadeIn>

      <View style={{ marginTop: 14, alignItems: 'center', gap: 6 }}>
        <Text style={{ fontFamily: fonts.light, fontSize: 12.5, letterSpacing: 0.5, color: colors.mutedForeground }}>AMARÉL · {t(SLOGAN)}</Text>
        <Text style={{ fontFamily: fonts.regular, fontSize: 11, color: colors.mutedForeground }}>{t('Copyright © 2026 AMARÉL. Demonstration store.')}</Text>
      </View>
    </ScrollView>
  );
}
