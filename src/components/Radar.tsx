import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Modal, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Defs, LinearGradient as SvgGradient, Path, Stop } from 'react-native-svg';
import { todayISO } from '../lib/date';
import { classesOn, firstName } from '../lib/logic';
import { IN_ROOM, radarDriver, type Seen } from '../lib/radar';
import { useStore } from '../lib/store';
import { C, F, R, T } from '../lib/theme';
import type { Student } from '../lib/types';
import { useReduceMotion } from './Music';
import { Btn, tap } from './ui';

/** Card on the Attendance screen that opens the radar. Hidden where no radar driver is available. */
export function RadarPanel({ date }: { date: string }) {
  const { state } = useStore();
  const [open, setOpen] = useState(false);
  const today = classesOn(state, date);
  if (!radarDriver || date !== todayISO() || !today.length) return null;
  return (
    <LinearGradient colors={[C.night, C.night3]} style={st.panel}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <View style={st.icon}>
          <Ionicons name="radio" size={24} color={C.night} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={st.title}>Radar attendance</Text>
          <Text style={st.sub}>Finds students' phones in the room by Bluetooth and marks them present.</Text>
        </View>
      </View>
      <Btn label="Start radar" icon="radio" kind="accent" onPress={() => { tap(); setOpen(true); }} />
      {open ? <RadarLive date={date} onClose={() => setOpen(false)} /> : null}
    </LinearGradient>
  );
}

function RadarLive({ date, onClose }: { date: string; onClose: () => void }) {
  const { state, update } = useStore();
  const insets = useSafeAreaInsets();
  const reduce = useReduceMotion();
  const size = Math.min(useWindowDimensions().width - 40, 340);
  const spin = useRef(new Animated.Value(0)).current;
  const [round, setRound] = useState(0);
  const [seen, setSeen] = useState<Seen[]>([]);

  // Fixed when the radar opens, so marking someone present never restarts the scan.
  const [{ expected, others }] = useState(() => {
    const today = classesOn(state, date);
    const inRoom = today.filter((x) => x.slot.mode !== 'Online');
    const ids = Array.from(new Set((inRoom.length ? inRoom : today).map((x) => x.student.id)));
    return {
      expected: state.students.filter((s) => ids.includes(s.id)),
      others: state.students.filter((s) => !today.some((x) => x.student.id === s.id)),
    };
  });

  useEffect(() => {
    setSeen([]);
    const ids = expected.map((s) => s.id);
    return radarDriver?.start(ids, others.map((s) => s.id), (hit) => {
      setSeen((p) => [...p.filter((x) => x.id !== hit.id), hit]);
      if (hit.signal < IN_ROOM || !ids.includes(hit.id)) return;
      tap();
      // Never overwrites a mark the Guru has already made.
      update((s) => {
        const day = s.attendance[date] ?? {};
        return day[hit.id] ? s : { ...s, attendance: { ...s.attendance, [date]: { ...day, [hit.id]: 'P' } } };
      });
    });
  }, [round, date, expected, others, update]);

  useEffect(() => {
    if (reduce) return;
    const loop = Animated.loop(Animated.timing(spin, { toValue: 1, duration: 3200, easing: Easing.linear, useNativeDriver: true }));
    loop.start();
    return () => loop.stop();
  }, [reduce, spin]);

  const hit = (s: Student) => seen.find((x) => x.id === s.id);
  const present = expected.filter((s) => (hit(s)?.signal ?? 0) >= IN_ROOM);
  const missing = expected.filter((s) => !present.includes(s));
  const extra = others.filter(hit);
  const c = size / 2;

  return (
    <Modal visible animationType="fade" onRequestClose={onClose}>
      <LinearGradient colors={[C.night, '#2B2150', C.night]} style={{ flex: 1, paddingTop: insets.top + 12, paddingBottom: insets.bottom + 12 }}>
        <View style={st.head}>
          <Text style={st.h}>Radar attendance</Text>
          <Pressable onPress={onClose} hitSlop={12} accessibilityRole="button" accessibilityLabel="Close">
            <Ionicons name="close" size={28} color={C.white} />
          </Pressable>
        </View>
        <ScrollView contentContainerStyle={{ alignItems: 'center', gap: 18, padding: 20 }}>
          <View style={st.demo}>
            <Text style={st.demoText}>Demo with made-up students. The installed app would use Bluetooth.</Text>
          </View>
          <View style={{ width: size, height: size }} accessible accessibilityLabel={`Radar. ${present.length} of ${expected.length} students found`}>
            <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
              {[0.98, 0.66, 0.34].map((r) => (
                <Circle key={r} cx={c} cy={c} r={c * r} stroke="rgba(242,169,59,0.35)" strokeWidth={1} fill="rgba(242,169,59,0.04)" />
              ))}
            </Svg>
            {reduce ? null : (
              <Animated.View style={[StyleSheet.absoluteFill, { transform: [{ rotate: spin.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] }) }] }]}>
                <Svg width={size} height={size}>
                  <Defs>
                    <SvgGradient id="sweep" x1="0" y1="0" x2="1" y2="0">
                      <Stop offset="0" stopColor={C.marigold} stopOpacity="0" />
                      <Stop offset="1" stopColor={C.marigold} stopOpacity="0.5" />
                    </SvgGradient>
                  </Defs>
                  <Path d={`M${c} ${c} L${c - c * 0.69} ${c - c * 0.69} A${c * 0.98} ${c * 0.98} 0 0 1 ${c} ${c * 0.02} Z`} fill="url(#sweep)" />
                </Svg>
              </Animated.View>
            )}
            <View style={[st.me, { left: c - 24, top: c - 24 }]}>
              <Ionicons name="phone-portrait" size={22} color={C.night} />
            </View>
            {[...expected, ...extra].map((s, i) => {
              const h = hit(s);
              if (!h) return null;
              const a = i * 2.4 - 0.9; // golden angle keeps the names apart
              const d = c * (0.34 + (1 - h.signal) * 0.6);
              const ok = present.includes(s);
              return (
                <View key={s.id} style={[st.dot, { left: c + Math.cos(a) * d - 36, top: c + Math.sin(a) * d - 20 }]}>
                  <View style={[st.ball, { backgroundColor: ok ? C.peacock : 'rgba(255,255,255,0.25)' }]}>
                    <Ionicons name={ok ? 'checkmark' : 'person'} size={14} color={C.white} />
                  </View>
                  <Text style={st.dotName} numberOfLines={1}>{firstName(s.name)}</Text>
                </View>
              );
            })}
          </View>
          <Text style={st.count}>
            {present.length} <Text style={st.countOf}>of {expected.length} found and marked present</Text>
          </Text>
          <View style={st.list}>
            {missing.length ? <Line icon="ellipse-outline" color={C.marigold} title="Not found yet" names={missing} sub="Not marked absent. You decide on the next screen." /> : null}
            {extra.length ? <Line icon="person" color="rgba(255,255,255,0.7)" title="Nearby, not in today's class" names={extra} sub="Not marked." /> : null}
          </View>
          <View style={{ width: '100%', maxWidth: 420, gap: 10 }}>
            <Btn label="Done" icon="checkmark" kind="accent" onPress={onClose} />
            <Btn label="Scan again" icon="refresh" kind="light" onPress={() => setRound((n) => n + 1)} />
          </View>
        </ScrollView>
      </LinearGradient>
    </Modal>
  );
}

function Line({ icon, color, title, names, sub }: { icon: 'ellipse-outline' | 'person'; color: string; title: string; names: Student[]; sub: string }) {
  return (
    <View style={{ flexDirection: 'row', gap: 10 }}>
      <Ionicons name={icon} size={18} color={color} style={{ marginTop: 2 }} />
      <View style={{ flex: 1 }}>
        <Text style={st.lineT}>{title}: {names.map((s) => firstName(s.name)).join(', ')}</Text>
        <Text style={st.sub}>{sub}</Text>
      </View>
    </View>
  );
}

const st = StyleSheet.create({
  panel: { borderRadius: R.card, padding: 16, gap: 14 },
  icon: { width: 44, height: 44, borderRadius: 14, backgroundColor: C.marigold, alignItems: 'center', justifyContent: 'center' },
  title: { fontFamily: F.semi, fontSize: T.body + 1, color: C.white },
  sub: { fontFamily: F.body, fontSize: T.small, color: 'rgba(255,255,255,0.72)', lineHeight: T.small * 1.4 },
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20 },
  h: { fontFamily: F.display, fontSize: T.h2, color: C.white },
  demo: { backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 12, paddingHorizontal: 14, paddingVertical: 8 },
  demoText: { fontFamily: F.body, fontSize: T.small, color: C.white, textAlign: 'center' },
  me: { position: 'absolute', width: 48, height: 48, borderRadius: 24, backgroundColor: C.marigold, alignItems: 'center', justifyContent: 'center' },
  dot: { position: 'absolute', width: 72, alignItems: 'center' },
  ball: { width: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  dotName: { fontFamily: F.semi, fontSize: T.small, color: C.white },
  count: { fontFamily: F.bold, fontSize: 40, color: C.white, textAlign: 'center' },
  countOf: { color: 'rgba(255,255,255,0.7)', fontSize: T.h3, fontFamily: F.medium },
  list: { width: '100%', maxWidth: 420, gap: 12 },
  lineT: { fontFamily: F.semi, fontSize: T.body, color: C.white },
});
