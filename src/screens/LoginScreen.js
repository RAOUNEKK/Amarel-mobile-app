import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, View } from 'react-native';
import Text from '../components/Text';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { LogoMark, Wordmark } from '../components/Logo';
import Button from '../components/Button';
import TextField from '../components/TextField';
import FadeIn from '../components/FadeIn';
import { useAuth } from '../context/AuthContext';
import { ApiError } from '../services/api';
import { isValidEmail } from '../utils/format';
import { fonts, radius, SLOGAN } from '../theme';
import { useSettings } from '../context/SettingsContext';
import QuickSettings from '../components/QuickSettings';
import WhatsAppButton from '../components/WhatsAppButton';

// Log in / create an account, or keep browsing as a guest (the website works without an account too).
export default function LoginScreen() {
  const { colors, t } = useSettings();
  const insets = useSafeAreaInsets();
  const { login, register, enterAsGuest, notice, clearNotice } = useAuth();
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const isRegister = mode === 'register';

  const switchMode = (next) => {
    setMode(next);
    setError('');
    clearNotice();
  };

  const submit = async () => {
    if (busy) return;
    // Same checks as the backend, so most mistakes are shown before any request is sent
    if (isRegister && !name.trim()) return setError(t('Please enter your name.'));
    if (!isValidEmail(email)) return setError(t('Please enter a valid email address.'));
    if (!password) return setError(t('Please enter your password.'));
    if (isRegister && password.length < 6) return setError(t('Your password must have at least 6 characters.'));

    setError('');
    setBusy(true);
    try {
      // On success the root navigator replaces this screen with the shop.
      if (isRegister) await register(name, email, password);
      else await login(email, password);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : t('Something went wrong. Please try again.'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.background }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={{ position: 'absolute', top: insets.top + 10, right: 20, zIndex: 5 }}>
        <QuickSettings />
      </View>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ flexGrow: 1, paddingTop: insets.top + 36, paddingBottom: insets.bottom + 96, paddingHorizontal: 26, justifyContent: 'center' }}
      >
        <FadeIn style={{ alignItems: 'center', gap: 12, marginBottom: 34 }}>
          <LogoMark size={64} />
          <Wordmark size={15} />
          <Text style={{ fontFamily: fonts.light, fontSize: 13, letterSpacing: 0.5, color: colors.mutedForeground }}>{t(SLOGAN)}</Text>
        </FadeIn>

        <FadeIn delay={80} style={{ gap: 14 }}>
          <Text accessibilityRole="header" style={{ fontFamily: fonts.regular, fontSize: 30, letterSpacing: -0.6 }}>
            {isRegister ? t('Create your account') : t('Welcome back')}
          </Text>

          <View style={{ flexDirection: 'row', backgroundColor: colors.card, borderRadius: radius.pill, padding: 4 }} accessibilityRole="tablist">
            {[
              ['login', t('Log in')],
              ['register', t('Create account')],
            ].map(([key, label]) => (
              <Pressable
                key={key}
                onPress={() => switchMode(key)}
                accessibilityRole="tab"
                accessibilityState={{ selected: mode === key }}
                style={{ flex: 1, height: 40, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center', backgroundColor: mode === key ? colors.foreground : 'transparent' }}
              >
                <Text style={{ fontFamily: fonts.medium, fontSize: 13, color: mode === key ? colors.background : colors.foreground }}>{label}</Text>
              </Pressable>
            ))}
          </View>

          {notice ? (
            <View style={{ flexDirection: 'row', gap: 10, padding: 14, borderRadius: radius.md, backgroundColor: colors.olive }}>
              <Feather name="info" size={16} color={colors.background} />
              <Text style={{ flex: 1, fontFamily: fonts.regular, fontSize: 13, lineHeight: 18, color: colors.background }}>{t(notice)}</Text>
            </View>
          ) : null}

          {isRegister ? (
            <TextField label={t('Full name')} placeholder={t('Your name')} value={name} onChangeText={setName} autoComplete="name" textContentType="name" />
          ) : null}
          <TextField
            label={t('Email')}
            placeholder="you@example.com"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="email"
            textContentType="emailAddress"
          />
          <TextField
            label={isRegister ? t('Password (6 characters minimum)') : t('Password')}
            placeholder={t('Password')}
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            autoCapitalize="none"
            textContentType={isRegister ? 'newPassword' : 'password'}
            onSubmitEditing={submit}
            returnKeyType="go"
          />

          {error ? (
            <Text accessibilityLiveRegion="assertive" style={{ fontFamily: fonts.medium, fontSize: 13, color: colors.destructive, marginLeft: 6 }}>
              {error}
            </Text>
          ) : null}

          <Button title={isRegister ? t('Create account') : t('Log in')} onPress={submit} loading={busy} style={{ marginTop: 6 }} />
        </FadeIn>

        <FadeIn delay={160} style={{ marginTop: 34, alignItems: 'center', gap: 10 }}>
          <View style={{ width: '100%', height: 1, backgroundColor: colors.border, marginBottom: 6 }} />
          <Button title={t('Continue as guest')} variant="ghost" onPress={enterAsGuest} icon="arrow-right" style={{ alignSelf: 'stretch' }} />
          <Text style={{ fontFamily: fonts.regular, fontSize: 12, lineHeight: 17, textAlign: 'center', color: colors.mutedForeground, paddingHorizontal: 12 }}>
            {t('Browse, build your cart and order with cash on delivery. No account needed. Your cart stays on this phone.')}
          </Text>
        </FadeIn>
      </ScrollView>
      <WhatsAppButton bottom={insets.bottom + 18} />
    </KeyboardAvoidingView>
  );
}
