import { DEMO, openLink } from '../lib/links';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Redirect, router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Animated, Easing, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { TappableLogo } from '../components/LogoReveal';
import { FloatingNotes, MusicStaff, useReduceMotion } from '../components/Music';
import { Avatar, Group, Row, tap } from '../components/ui';
import { raagLine } from '../lib/date';
import { LANGS, t } from '../lib/i18n';
import { useStore } from '../lib/store';
import { C, F, R, T } from '../lib/theme';

export default function Welcome() {
  const { state, update } = useStore();
  const insets = useSafeAreaInsets();
  const reduce = useReduceMotion();
  type Step = 'choose' | 'signin' | 'phone' | 'code' | 'pick';
  const [step, setStep] = useState<Step>('choose');
  const [role, setRole] = useState<'owner' | 'student'>('owner');
  const [busy, setBusy] = useState<'apple' | 'google' | null>(null);
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [err, setErr] = useState('');

  // One orchestrated entrance: logo rises, halo breathes, words follow.
  const logoIn = useRef(new Animated.Value(reduce ? 1 : 0)).current;
  const words = useRef([0, 1, 2, 3].map(() => new Animated.Value(reduce ? 1 : 0))).current;
  const halo = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (reduce) {
      logoIn.setValue(1);
      words.forEach((w) => w.setValue(1));
      return;
    }
    Animated.sequence([
      Animated.spring(logoIn, { toValue: 1, friction: 6, tension: 40, useNativeDriver: true }),
      Animated.stagger(110, words.map((w) => Animated.timing(w, { toValue: 1, duration: 520, easing: Easing.out(Easing.cubic), useNativeDriver: true }))),
    ]).start();
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(halo, { toValue: 1, duration: 2400, easing: Easing.out(Easing.quad), useNativeDriver: true }),
        Animated.timing(halo, { toValue: 0, duration: 0, useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [reduce, logoIn, words, halo]);

  if (state.session.role === 'owner') return <Redirect href="/owner" />;
  if (state.session.role === 'student' && state.students.some((s) => s.id === state.session.studentId)) return <Redirect href="/learner" />;

  const enterOwner = () => {
    tap();
    update((s) => ({ ...s, session: { role: 'owner' } }));
    router.replace('/owner');
  };
  const enterStudent = (id: string) => {
    update((s) => ({ ...s, session: { role: 'student', studentId: id } }));
    router.replace('/learner');
  };
  const startSignin = (r: 'owner' | 'student') => {
    tap();
    setRole(r);
    setErr('');
    if (!DEMO) return setStep('signin');
    // The web demo skips sign-in: nobody should type a real number there.
    if (r === 'owner') enterOwner();
    else setStep('pick');
  };
  // Demo only: the store build swaps these for real Apple, Google and OTP sign-in.
  const signedIn = () => {
    setBusy(null);
    if (role === 'owner') enterOwner();
    else setStep('pick');
  };
  const provider = (p: 'apple' | 'google') => {
    tap();
    setBusy(p);
    setTimeout(signedIn, 900);
  };
  const sendCode = () => {
    const digits = phone.replace(/\D/g, '');
    if (digits.length !== 10) return setErr(t('signin.mobileBad'));
    tap();
    setErr('');
    setCode('');
    setStep('code');
  };
  const rise = (v: Animated.Value) => ({ opacity: v, transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [14, 0] }) }] });
  const lang = state.settings.lang ?? 'en';

  return (
    <LinearGradient colors={[C.night, '#2C2150', C.night2]} style={{ flex: 1 }}>
      <StatusBar style="light" />
      <FloatingNotes count={6} />
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 14, paddingBottom: insets.bottom + 30, flexGrow: 1 }}>
        <View style={st.langRow}>
          {LANGS.map((l) => {
            const on = l.key === lang;
            return (
              <Pressable
                key={l.key}
                onPress={() => {
                  tap();
                  update((s) => ({ ...s, settings: { ...s.settings, lang: l.key } }));
                }}
                style={[st.lang, on && st.langOn]}
                accessibilityRole="button"
                accessibilityState={{ selected: on }}
              >
                <Text style={[st.langText, on && { color: C.night }]}>{l.label}</Text>
              </Pressable>
            );
          })}
        </View>

        <View style={{ paddingHorizontal: 24, marginTop: 18 }}>
          <View style={{ width: 140, height: 140, alignItems: 'center', justifyContent: 'center' }}>
            <Animated.View
              pointerEvents="none"
              style={[
                st.halo,
                {
                  opacity: Animated.multiply(halo.interpolate({ inputRange: [0, 1], outputRange: [0.6, 0] }), logoIn),
                  transform: [{ scale: halo.interpolate({ inputRange: [0, 1], outputRange: [1, 1.5] }) }],
                },
              ]}
            />
            <Animated.View
              style={{
                opacity: logoIn,
                transform: [
                  { scale: logoIn.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }) },
                  { rotate: logoIn.interpolate({ inputRange: [0, 1], outputRange: ['-10deg', '0deg'] }) },
                ],
              }}
            >
              <TappableLogo size={128} style={{ borderWidth: 3, borderColor: 'rgba(242,169,59,0.7)' }} />
            </Animated.View>
          </View>

          <Animated.Text style={[st.brand, rise(words[0])]}>{state.profile.school}</Animated.Text>
          {state.profile.motto ? <Animated.Text style={[st.motto, rise(words[1])]}>{state.profile.motto}</Animated.Text> : null}
          <Animated.Text style={[st.byline, rise(words[2])]}>{t('welcome.school', { name: state.profile.name })}</Animated.Text>
          <Animated.Text style={[st.raag, rise(words[3])]}>{raagLine()}</Animated.Text>
        </View>

        <View style={{ marginVertical: 18 }}>
          <MusicStaff height={140} />
        </View>

        <View style={{ flex: 1 }} />

        <View style={{ paddingHorizontal: 24 }}>
          {step === 'signin' ? (
            <View style={{ gap: 12 }}>
              <PanelHead title={t(role === 'owner' ? 'signin.guru' : 'signin.student')} onBack={() => setStep('choose')} />
              {(Platform.OS === 'android' ? (['google', 'apple'] as const) : (['apple', 'google'] as const)).map((p) => (
                <Pressable
                  key={p}
                  disabled={!!busy}
                  onPress={() => provider(p)}
                  accessibilityRole="button"
                  style={({ pressed }) => [st.provider, p === 'apple' ? st.apple : st.google, pressed && { opacity: 0.85 }, busy && busy !== p && { opacity: 0.5 }]}
                >
                  {busy === p ? (
                    <ActivityIndicator color={p === 'apple' ? C.white : C.night} />
                  ) : (
                    <Ionicons name={p === 'apple' ? 'logo-apple' : 'logo-google'} size={20} color={p === 'apple' ? C.white : '#4285F4'} />
                  )}
                  <Text style={[st.providerText, { color: p === 'apple' ? C.white : '#1F1F1F' }]}>{busy === p ? t('signin.busy') : t(p === 'apple' ? 'signin.apple' : 'signin.google')}</Text>
                </Pressable>
              ))}
              <Pressable
                disabled={!!busy}
                onPress={() => { tap(); setErr(''); setStep('phone'); }}
                accessibilityRole="button"
                style={({ pressed }) => [st.provider, st.phoneBtn, pressed && { opacity: 0.85 }]}
              >
                <Ionicons name="phone-portrait-outline" size={20} color={C.marigold} />
                <Text style={[st.providerText, { color: C.white }]}>{t('signin.phone')}</Text>
              </Pressable>
              <Text style={st.note}>{t('signin.demo')}</Text>
            </View>
          ) : step === 'phone' ? (
            <View style={{ gap: 12 }}>
              <PanelHead title={t('signin.mobile')} onBack={() => setStep('signin')} />
              <View style={st.phoneRow}>
                <View style={st.cc}>
                  <Text style={st.ccText}>+91</Text>
                </View>
                <TextInput
                  value={phone}
                  onChangeText={(v) => setPhone(v.replace(/[^0-9]/g, '').slice(0, 10))}
                  keyboardType="number-pad"
                  placeholder="98765 43210"
                  placeholderTextColor="rgba(255,255,255,0.35)"
                  style={st.input}
                  autoFocus
                  textContentType="telephoneNumber"
                  accessibilityLabel={t('signin.mobile')}
                  onSubmitEditing={sendCode}
                />
              </View>
              {err ? <Text style={st.err}>{err}</Text> : null}
              <Pressable onPress={sendCode} accessibilityRole="button" style={({ pressed }) => [st.provider, st.cta, pressed && { opacity: 0.85 }]}>
                <Text style={[st.providerText, { color: C.night }]}>{t('signin.send')}</Text>
              </Pressable>
            </View>
          ) : step === 'code' ? (
            <View style={{ gap: 12 }}>
              <PanelHead title={t('signin.verify')} onBack={() => setStep('phone')} />
              <Text style={st.sub}>{t('signin.codeFor', { n: phone })}</Text>
              <TextInput
                value={code}
                onChangeText={(v) => setCode(v.replace(/[^0-9]/g, '').slice(0, 6))}
                keyboardType="number-pad"
                placeholder="• • • • • •"
                placeholderTextColor="rgba(255,255,255,0.35)"
                style={[st.input, st.codeInput]}
                autoFocus
                textContentType="oneTimeCode"
                autoComplete="sms-otp"
                accessibilityLabel={t('signin.verify')}
              />
              <Text style={st.note}>{t('signin.codeHint')}</Text>
              <Pressable
                disabled={code.length !== 6}
                onPress={() => { tap(); signedIn(); }}
                accessibilityRole="button"
                style={({ pressed }) => [st.provider, st.cta, code.length !== 6 && { opacity: 0.45 }, pressed && { opacity: 0.85 }]}
              >
                <Text style={[st.providerText, { color: C.night }]}>{t('signin.verify')}</Text>
              </Pressable>
            </View>
          ) : step === 'choose' ? (
            <View style={{ gap: 12 }}>
              <Choice icon="musical-notes" title={t('welcome.guru')} sub={t('welcome.guruSub')} onPress={() => startSignin('owner')} primary />
              <Choice icon="school" title={t('welcome.student')} sub={t('welcome.studentSub')} onPress={() => startSignin('student')} />
              {state.profile.instagram ? (
                <Pressable onPress={() => openLink(`https://www.instagram.com/${state.profile.instagram}`).catch(() => {})} accessibilityRole="link" style={st.insta}>
                  <Ionicons name="logo-instagram" size={18} color={C.marigold} />
                  <Text style={st.instaText}>@{state.profile.instagram}</Text>
                </Pressable>
              ) : null}
              <Text style={st.note}>{t('welcome.demo')}</Text>
            </View>
          ) : (
            <View style={{ gap: 12 }}>
              <PanelHead title={t('welcome.who')} onBack={() => setStep('choose')} />
              <Text style={st.sub}>{t('signin.pick')}</Text>
              <Group>
                {state.students.map((s) => (
                  <Row key={s.id} title={s.name} sub={s.course} left={<Avatar name={s.name} color={s.color} size={36} />} onPress={() => enterStudent(s.id)} />
                ))}
              </Group>
            </View>
          )}
        </View>
      </ScrollView>
    </LinearGradient>
  );
}

function PanelHead({ title, onBack }: { title: string; onBack: () => void }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
      <Text style={[st.pickTitle, { flex: 1 }]}>{title}</Text>
      <Pressable onPress={onBack} hitSlop={10} accessibilityRole="button">
        <Text style={st.back}>{t('welcome.back')}</Text>
      </Pressable>
    </View>
  );
}

function Choice({ icon, title, sub, onPress, primary }: { icon: keyof typeof Ionicons.glyphMap; title: string; sub: string; onPress: () => void; primary?: boolean }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [st.choice, primary ? st.choicePrimary : st.choiceGhost, pressed && { transform: [{ scale: 0.985 }] }]}
    >
      <View style={[st.choiceIcon, { backgroundColor: primary ? 'rgba(34,26,61,0.12)' : 'rgba(242,169,59,0.16)' }]}>
        <Ionicons name={icon} size={22} color={primary ? C.night : C.marigold} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={[st.choiceTitle, { color: primary ? C.night : C.white }]}>{title}</Text>
        <Text style={[st.choiceSub, { color: primary ? 'rgba(34,26,61,0.7)' : 'rgba(255,255,255,0.7)' }]}>{sub}</Text>
      </View>
      <Ionicons name="chevron-forward" size={20} color={primary ? C.night : C.white} />
    </Pressable>
  );
}

const st = StyleSheet.create({
  langRow: { flexDirection: 'row', justifyContent: 'flex-end', gap: 6, paddingHorizontal: 18 },
  lang: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: R.pill, borderWidth: 1, borderColor: 'rgba(255,255,255,0.25)' },
  langOn: { backgroundColor: C.marigold, borderColor: C.marigold },
  langText: { fontFamily: F.semi, fontSize: T.small, color: C.white },
  halo: { position: 'absolute', width: 136, height: 136, borderRadius: 68, borderWidth: 2, borderColor: C.marigold },
  brand: { fontFamily: F.display, fontSize: 42, color: C.white, lineHeight: 52, marginTop: 18 },
  motto: { fontFamily: F.display, fontSize: T.h2, color: C.marigold, marginTop: 2, lineHeight: 32 },
  byline: { fontFamily: F.medium, fontSize: T.h3, color: 'rgba(255,255,255,0.85)', marginTop: 8 },
  raag: { fontFamily: F.body, fontSize: T.body, color: C.marigold, marginTop: 8 },
  choice: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 16, borderRadius: R.card },
  choicePrimary: { backgroundColor: C.marigold },
  choiceGhost: { backgroundColor: 'rgba(255,255,255,0.08)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.18)' },
  choiceIcon: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  choiceTitle: { fontFamily: F.semi, fontSize: T.h3 + 1 },
  choiceSub: { fontFamily: F.body, fontSize: T.small },
  insta: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 10 },
  instaText: { fontFamily: F.semi, fontSize: T.body, color: C.white },
  note: { fontFamily: F.body, fontSize: T.tiny + 0.5, color: 'rgba(255,255,255,0.55)', textAlign: 'center', marginTop: 2 },
  pickTitle: { fontFamily: F.display, fontSize: T.h2 + 2, color: C.white },
  provider: { height: 54, borderRadius: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },
  apple: { backgroundColor: '#000000', borderWidth: 1, borderColor: 'rgba(255,255,255,0.25)' },
  google: { backgroundColor: C.white },
  phoneBtn: { backgroundColor: 'rgba(255,255,255,0.08)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.18)' },
  cta: { backgroundColor: C.marigold },
  providerText: { fontFamily: F.semi, fontSize: T.body + 1 },
  phoneRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  cc: { height: 54, minWidth: 64, paddingHorizontal: 14, borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.08)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.18)', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  ccText: { fontFamily: F.semi, fontSize: T.h3, color: C.white },
  input: { flex: 1, height: 54, borderRadius: 14, paddingHorizontal: 16, backgroundColor: 'rgba(255,255,255,0.08)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.18)', color: C.white, fontFamily: F.semi, fontSize: T.h3 },
  codeInput: { flex: 0, textAlign: 'center', letterSpacing: 10, fontSize: T.h2 },
  sub: { fontFamily: F.body, fontSize: T.body, color: 'rgba(255,255,255,0.75)' },
  err: { fontFamily: F.medium, fontSize: T.small, color: '#FF9B8F' },
  back: { fontFamily: F.semi, fontSize: T.body, color: C.marigold },
});
