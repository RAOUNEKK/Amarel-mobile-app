import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text as RNText, View, useWindowDimensions } from 'react-native';
import { LogoMark } from './Logo';
import { fonts, introFonts, SLOGAN } from '../theme';
import { useSettings } from '../context/SettingsContext';
import useReduceMotion from '../hooks/useReduceMotion';

// The three words of the intro, in the language of the app.
const WORDS = {
  en: ['furniture', 'lighting', 'decor'],
  fr: ['mobilier', 'éclairage', 'décor'],
};
const MARK = 64; // size of the AMARÉL mark at the end of the intro

const play = (anim) => new Promise((resolve) => anim.start(() => resolve()));
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Launch screen, in the style of the video: a dot, and each word is pulled out of it
 * (furniture, lighting, decor), then the dot becomes the AMARÉL mark and the word AMARÉL comes out of it,
 * and the slogan fades in. White page with black letters (black page with white letters in dark mode).
 * It leaves once the intro is over AND the session is restored. A tap skips the wait.
 */
export default function Splash({ ready, onExited }) {
  const { colors, lang, t } = useSettings();
  const reduce = useReduceMotion();
  const reduceRef = useRef(reduce);
  reduceRef.current = reduce;
  const { width: screenW } = useWindowDimensions();

  const words = WORDS[lang] || WORDS.en;
  const fs = Math.min(60, Math.max(34, (screenW - 48) / 5.8)); // font size of the words
  const lh = Math.round(fs * 1.35);
  const dot = Math.round(fs * 0.62);
  const gap = Math.round(fs * 0.2);
  const fsMark = Math.round(fs * 0.8);
  const lhMark = Math.round(fsMark * 1.4);
  const markGap = 14;

  const [sizes, setSizes] = useState({}); // measured width of every text
  const [phase, setPhase] = useState('words'); // 'words' | 'logo'
  const [wordIndex, setWordIndex] = useState(0);
  const [introDone, setIntroDone] = useState(false);
  const [skipped, setSkipped] = useState(false);

  const clipW = useRef(new Animated.Value(0)).current; // width of the revealed text (layout, so no native driver)
  const dotScale = useRef(new Animated.Value(0)).current;
  const markScale = useRef(new Animated.Value(dot / MARK)).current;
  const sloganIn = useRef(new Animated.Value(0)).current;
  const exit = useRef(new Animated.Value(1)).current;
  const exitedRef = useRef(onExited);
  exitedRef.current = onExited;
  const startedRef = useRef(false);

  const keys = ['w0', 'w1', 'w2', 'wm'];
  const sizesReady = keys.every((k) => sizes[k] > 0);

  const measure = (key) => (e) => {
    const w = Math.ceil(e.nativeEvent.layout.width);
    setSizes((s) => (s[key] === w ? s : { ...s, [key]: w }));
  };

  // If a measure never arrives, estimate it rather than leaving the launch screen empty.
  useEffect(() => {
    const timer = setTimeout(() => {
      setSizes((s) => {
        const next = { ...s };
        words.forEach((w, i) => {
          if (!(next[`w${i}`] > 0)) next[`w${i}`] = Math.ceil(w.length * fs * 0.56);
        });
        if (!(next.wm > 0)) next.wm = Math.ceil(6 * fsMark * 0.78);
        return next;
      });
    }, 900);
    return () => clearTimeout(timer);
  }, [words, fs, fsMark]);

  useEffect(() => {
    if (!sizesReady || startedRef.current) return undefined;
    startedRef.current = true;
    let cancelled = false;

    const run = async () => {
      if (reduceRef.current) {
        // reduced motion: show the final picture straight away
        setPhase('logo');
        markScale.setValue(1);
        clipW.setValue(sizes.wm + markGap);
        sloganIn.setValue(1);
        await wait(900);
        if (!cancelled) setIntroDone(true);
        return;
      }

      await play(Animated.timing(dotScale, { toValue: 1, duration: 240, easing: Easing.out(Easing.back(2)), useNativeDriver: true }));
      for (let i = 0; i < words.length; i += 1) {
        if (cancelled) return;
        setWordIndex(i);
        await wait(30);
        await play(Animated.timing(clipW, { toValue: sizes[`w${i}`] + gap, duration: 440, easing: Easing.out(Easing.cubic), useNativeDriver: false }));
        await wait(380);
        if (cancelled) return;
        await play(Animated.timing(clipW, { toValue: 0, duration: 300, easing: Easing.in(Easing.cubic), useNativeDriver: false }));
      }
      if (cancelled) return;

      // the dot becomes the mark, then the word AMARÉL comes out of it
      setPhase('logo');
      await wait(40); // let the mark mount before its animation starts
      await play(Animated.timing(markScale, { toValue: 1, duration: 420, easing: Easing.out(Easing.back(1.4)), useNativeDriver: true }));
      await wait(150);
      if (cancelled) return;
      await play(Animated.timing(clipW, { toValue: sizes.wm + markGap, duration: 560, easing: Easing.out(Easing.cubic), useNativeDriver: false }));
      await play(Animated.timing(sloganIn, { toValue: 1, duration: 360, easing: Easing.out(Easing.cubic), useNativeDriver: true }));
      await wait(700);
      if (!cancelled) setIntroDone(true);
    };
    run();

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sizesReady]);

  const finished = introDone || skipped;
  useEffect(() => {
    if (!(ready && finished)) return;
    Animated.timing(exit, { toValue: 0, duration: reduce ? 0 : 320, easing: Easing.in(Easing.cubic), useNativeDriver: true }).start(() => exitedRef.current?.());
  }, [ready, finished, exit, reduce]);

  const wordStyle = { fontFamily: introFonts.bold, fontSize: fs, lineHeight: lh, color: colors.foreground, includeFontPadding: false };
  const markStyle = { fontFamily: introFonts.bold, fontSize: fsMark, lineHeight: lhMark, letterSpacing: fsMark * 0.08, color: colors.foreground, includeFontPadding: false };

  return (
    <Animated.View
      pointerEvents={ready && finished ? 'none' : 'auto'}
      style={[StyleSheet.absoluteFill, { opacity: exit, backgroundColor: colors.background }]}
    >
      <Pressable style={{ flex: 1 }} onPress={() => setSkipped(true)} accessibilityRole="button" accessibilityLabel={t('AMARÉL, loading. Tap to skip.')}>
        {/* invisible copies of the texts, only used to measure their width */}
        <View pointerEvents="none" style={{ position: 'absolute', left: 0, top: 0, width: 1200, opacity: 0 }}>
          {words.map((w, i) => (
            <RNText key={w} numberOfLines={1} onLayout={measure(`w${i}`)} style={[wordStyle, { alignSelf: 'flex-start' }]}>{w}</RNText>
          ))}
          <RNText numberOfLines={1} onLayout={measure('wm')} style={[markStyle, { alignSelf: 'flex-start' }]}>AMARÉL</RNText>
        </View>

        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          {phase === 'words' ? (
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Animated.View style={{ width: clipW, height: lh, overflow: 'hidden' }}>
                <RNText numberOfLines={1} style={[wordStyle, { width: (sizes[`w${wordIndex}`] || 0) + 8 }]}>{words[wordIndex]}</RNText>
              </Animated.View>
              <Animated.View
                style={{ width: dot, height: dot, borderRadius: dot / 2, marginTop: Math.round(fs * 0.12), backgroundColor: colors.foreground, transform: [{ scale: dotScale }] }}
              />
            </View>
          ) : (
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Animated.View style={{ transform: [{ scale: markScale }] }}>
                <LogoMark size={MARK} />
              </Animated.View>
              <Animated.View style={{ width: clipW, height: lhMark, overflow: 'hidden' }}>
                <RNText numberOfLines={1} style={[markStyle, { width: (sizes.wm || 0) + 8, marginLeft: markGap }]}>AMARÉL</RNText>
              </Animated.View>
            </View>
          )}
        </View>

        <Animated.View
          pointerEvents="none"
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: '50%',
            marginTop: MARK / 2 + 26,
            alignItems: 'center',
            opacity: sloganIn,
            transform: [{ translateY: sloganIn.interpolate({ inputRange: [0, 1], outputRange: [8, 0] }) }],
          }}
        >
          <RNText style={{ fontFamily: fonts.light, fontSize: 13, letterSpacing: 0.6, color: colors.mutedForeground }}>{t(SLOGAN)}</RNText>
        </Animated.View>
      </Pressable>
    </Animated.View>
  );
}
