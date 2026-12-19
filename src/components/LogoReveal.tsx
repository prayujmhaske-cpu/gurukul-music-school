// Tap the logo anywhere: it lifts from where it sits, flies to the centre of a night-sky
// screen, the tanpura strings draw in, a golden halo breathes, and the name and motto appear.
import { useAudioPlayer } from 'expo-audio';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { Animated, Easing, Image, Modal, Platform, Pressable, StyleSheet, Text, useWindowDimensions, View, ViewStyle } from 'react-native';
import { useStore } from '../lib/store';
import { C, F, T } from '../lib/theme';
import { FloatingNotes, useReduceMotion } from './Music';

import { LOGO } from '../lib/logoData';
const JINGLE = require('../../assets/sounds/logo-jingle.mp3');
type Rect = { x: number; y: number; w: number; h: number };
const Ctx = createContext<{ open: (r?: Rect) => void }>({ open: () => {} });

export function LogoRevealProvider({ children }: { children: React.ReactNode }) {
  const { state } = useStore();
  const { width: W, height: H } = useWindowDimensions();
  const reduce = useReduceMotion();
  const [visible, setVisible] = useState(false);
  const [origin, setOrigin] = useState<Rect | null>(null);
  const p = useRef(new Animated.Value(0)).current;
  const halo = useRef(new Animated.Value(0)).current;
  const text = useRef(new Animated.Value(0)).current;
  const strings = useRef([0, 1, 2, 3].map(() => new Animated.Value(0))).current;
  const haloLoop = useRef<Animated.CompositeAnimation | null>(null);
  const jingle = useAudioPlayer(JINGLE);
  const soundOn = state.settings.sound !== false;

  const size = Math.min(W * 0.72, 320);
  const cy = H * 0.4;

  const open = useCallback(
    (r?: Rect) => {
      if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
      if (soundOn) {
        try {
          jingle.seekTo(0);
          jingle.play();
        } catch {}
      }
      setOrigin(r ?? null);
      p.setValue(reduce ? 1 : 0);
      text.setValue(reduce ? 1 : 0);
      strings.forEach((s) => s.setValue(reduce ? 1 : 0));
      setVisible(true);
    },
    [p, text, strings, reduce, soundOn, jingle]
  );

  useEffect(() => {
    if (!visible || reduce) return;
    Animated.sequence([
      Animated.spring(p, { toValue: 1, friction: 7, tension: 38, useNativeDriver: true }),
      Animated.parallel([
        Animated.stagger(120, strings.map((s) => Animated.timing(s, { toValue: 1, duration: 650, easing: Easing.out(Easing.cubic), useNativeDriver: true }))),
        Animated.timing(text, { toValue: 1, duration: 800, delay: 150, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      ]),
    ]).start();
    haloLoop.current = Animated.loop(
      Animated.sequence([
        Animated.timing(halo, { toValue: 1, duration: 2200, easing: Easing.out(Easing.quad), useNativeDriver: true }),
        Animated.timing(halo, { toValue: 0, duration: 0, useNativeDriver: true }),
      ])
    );
    haloLoop.current.start();
    return () => haloLoop.current?.stop();
  }, [visible, reduce, p, text, strings, halo]);

  const close = () => {
    try {
      jingle.pause();
    } catch {}
    if (reduce) return setVisible(false);
    Animated.parallel([
      Animated.timing(text, { toValue: 0, duration: 180, useNativeDriver: true }),
      Animated.timing(p, { toValue: 0, duration: 380, easing: Easing.in(Easing.cubic), useNativeDriver: true }),
    ]).start(() => setVisible(false));
  };

  const startScale = origin ? Math.max(0.12, origin.w / size) : 0.4;
  const dx = origin ? origin.x + origin.w / 2 - W / 2 : 0;
  const dy = origin ? origin.y + origin.h / 2 - cy : H * 0.3;

  return (
    <Ctx.Provider value={{ open }}>
      {children}
      <Modal visible={visible} transparent animationType="none" statusBarTranslucent onRequestClose={close}>
        <Pressable style={StyleSheet.absoluteFill} onPress={close} accessibilityLabel="Close logo" accessibilityRole="button">
          <Animated.View style={[StyleSheet.absoluteFill, { opacity: p.interpolate({ inputRange: [0, 0.5], outputRange: [0, 1], extrapolate: 'clamp' }) }]}>
            <LinearGradient colors={[C.night, '#2C2150', C.night2]} style={StyleSheet.absoluteFill} />
            {/* tanpura strings */}
            <View style={[StyleSheet.absoluteFill, { flexDirection: 'row', justifyContent: 'center', gap: 22 }]} pointerEvents="none">
              {strings.map((s, i) => (
                <Animated.View key={i} style={{ width: 1.4, height: '100%', backgroundColor: C.marigold, opacity: i === 1 || i === 2 ? 0.5 : 0.25, transform: [{ scaleY: s }] }} />
              ))}
            </View>
            <FloatingNotes count={10} />
          </Animated.View>

          {/* halo */}
          <Animated.View
            pointerEvents="none"
            style={{
              position: 'absolute',
              left: W / 2 - size / 2,
              top: cy - size / 2,
              width: size,
              height: size,
              borderRadius: size / 2,
              borderWidth: 2,
              borderColor: C.marigold,
              opacity: Animated.multiply(halo.interpolate({ inputRange: [0, 1], outputRange: [0.7, 0] }), text),
              transform: [{ scale: halo.interpolate({ inputRange: [0, 1], outputRange: [1, 1.45] }) }],
            }}
          />

          {/* the logo, flying in from where it was tapped */}
          <Animated.View
            style={{
              position: 'absolute',
              left: W / 2 - size / 2,
              top: cy - size / 2,
              width: size,
              height: size,
              borderRadius: size / 2,
              backgroundColor: C.white,
              alignItems: 'center',
              justifyContent: 'center',
              shadowColor: C.marigold,
              shadowOpacity: 0.55,
              shadowRadius: 30,
              elevation: 12,
              transform: [
                { translateX: p.interpolate({ inputRange: [0, 1], outputRange: [dx, 0] }) },
                { translateY: p.interpolate({ inputRange: [0, 1], outputRange: [dy, 0] }) },
                { scale: p.interpolate({ inputRange: [0, 1], outputRange: [startScale, 1] }) },
                { rotate: p.interpolate({ inputRange: [0, 1], outputRange: ['-14deg', '0deg'] }) },
              ],
            }}
          >
            <Image source={LOGO} fadeDuration={0} style={{ width: size - 6, height: size - 6, borderRadius: (size - 6) / 2 }} accessibilityLabel={state.profile.school} />
          </Animated.View>

          <Animated.View
            pointerEvents="none"
            style={{
              position: 'absolute',
              left: 24,
              right: 24,
              top: cy + size / 2 + 34,
              alignItems: 'center',
              opacity: text,
              transform: [{ translateY: text.interpolate({ inputRange: [0, 1], outputRange: [18, 0] }) }],
            }}
          >
            <Text style={st.school}>{state.profile.school}</Text>
            {state.profile.motto ? <Text style={st.motto}>{state.profile.motto}</Text> : null}
            <Text style={st.name}>{state.profile.name}</Text>
            <Text style={st.hint}>Tap anywhere to close</Text>
          </Animated.View>
        </Pressable>
      </Modal>
    </Ctx.Provider>
  );
}

export const useLogoReveal = () => useContext(Ctx);

/** The Gurukul logo; tapping it opens the cinematic full-screen version. */
export function TappableLogo({ size = 50, style }: { size?: number; style?: ViewStyle }) {
  const { open } = useLogoReveal();
  const { state } = useStore();
  type Measurable = { measureInWindow: (cb: (x: number, y: number, w: number, h: number) => void) => void };
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const ref = useRef<any>(null);
  return (
    <Pressable
      ref={ref}
      accessibilityRole="button"
      accessibilityLabel={`${state.profile.school} logo. Tap to view`}
      onPress={() => {
        const node = ref.current as Measurable | null;
        if (node && typeof node.measureInWindow === 'function') node.measureInWindow((x, y, w, h) => open({ x, y, w, h }));
        else open();
      }}
      style={({ pressed }) => [
        { width: size + 4, height: size + 4, borderRadius: (size + 4) / 2, backgroundColor: C.white, alignItems: 'center', justifyContent: 'center' },
        style,
        pressed && { transform: [{ scale: 0.94 }] },
      ]}
    >
      <Image source={LOGO} fadeDuration={0} style={{ width: size, height: size, borderRadius: size / 2 }} />
    </Pressable>
  );
}

const st = StyleSheet.create({
  school: { fontFamily: F.display, fontSize: 34, color: C.white, textAlign: 'center', lineHeight: 42 },
  motto: { fontFamily: F.display, fontSize: T.h2, color: C.marigold, marginTop: 6, textAlign: 'center' },
  name: { fontFamily: F.medium, fontSize: T.body + 1, color: 'rgba(255,255,255,0.85)', marginTop: 10, textAlign: 'center' },
  hint: { fontFamily: F.body, fontSize: T.tiny + 0.5, color: 'rgba(255,255,255,0.45)', marginTop: 26 },
});
