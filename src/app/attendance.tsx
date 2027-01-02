import { useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { GuruCheckinPanel } from '../components/Checkin';
import { RadarPanel } from '../components/Radar';
import { Avatar, Btn, Empty, Screen, tap } from '../components/ui';
import { addDays, endTime, fmtDateLong, fmtTime, todayISO } from '../lib/date';
import { classesOn } from '../lib/logic';
import { useStore } from '../lib/store';
import { C, F, R, T } from '../lib/theme';
import type { Mark } from '../lib/types';
import { t } from '../lib/i18n';

const MARKS: { key: Mark; label: string; color: string; soft: string }[] = [
  { key: 'P', label: 'Present', color: C.peacock, soft: C.peacockSoft },
  { key: 'A', label: 'Absent', color: C.sindoor, soft: C.sindoorSoft },
  { key: 'L', label: 'Leave', color: C.amber, soft: C.amberSoft },
];

export default function Attendance() {
  const params = useLocalSearchParams<{ date?: string }>();
  const { state, update } = useStore();
  const today = todayISO();
  const [date, setDate] = useState(params.date && params.date <= today ? params.date : today);
  const items = classesOn(state, date);
  const marks = state.attendance[date] ?? {};
  const done = items.filter((c) => marks[c.student.id]).length;
  const present = items.filter((c) => marks[c.student.id] === 'P').length;

  const setMark = (studentId: string, m: Mark) => {
    tap();
    update((s) => ({ ...s, attendance: { ...s.attendance, [date]: { ...(s.attendance[date] ?? {}), [studentId]: m } } }));
  };
  const allPresent = (ids = items.map((c) => c.student.id)) => {
    tap();
    update((s) => {
      const day = { ...(s.attendance[date] ?? {}) };
      ids.forEach((id) => !day[id] && (day[id] = 'P'));
      return { ...s, attendance: { ...s.attendance, [date]: day } };
    });
  };
  const [q, setQ] = useState('');
  const compact = items.length > 8;
  const groups = useMemo(() => {
    const shown = q.trim() ? items.filter((c) => c.student.name.toLowerCase().includes(q.trim().toLowerCase())) : items;
    const m = new Map<string, typeof items>();
    shown.forEach((c) => m.set(c.slot.start, [...(m.get(c.slot.start) ?? []), c]));
    return Array.from(m.entries());
  }, [items, q]);
  const absent = items.filter((c) => marks[c.student.id] === 'A').length;

  return (
    <Screen title="Attendance" subtitle={fmtDateLong(date)}>
      <View style={st.nav}>
        <Btn small kind="ghost" icon="chevron-back" label="Previous day" onPress={() => setDate(addDays(date, -1))} />
        <Btn small kind="ghost" label="Next day" disabled={date >= today} onPress={() => setDate(addDays(date, 1))} style={{ flexDirection: 'row-reverse' }} icon="chevron-forward" />
      </View>

      <RadarPanel date={date} />
      <GuruCheckinPanel date={date} />

      {items.length ? (
        <>
          <View style={st.summary}>
            <Text style={st.summaryText}>
              {done}/{items.length} marked  ·  {present} present{absent ? `  ·  ${absent} absent` : ''}
            </Text>
            {done < items.length ? <Btn small kind="accent" label="Mark rest present" onPress={() => allPresent()} /> : null}
          </View>
          {items.length > 10 ? (
            <TextInput value={q} onChangeText={setQ} placeholder="Search a student" placeholderTextColor={C.ink3} style={st.search} accessibilityLabel="Search a student" />
          ) : null}
          {groups.map(([start, list]) => (
            <View key={start} style={{ gap: compact ? 0 : 10 }}>
              {groups.length > 1 || compact ? (
                <View style={st.groupHead}>
                  <Text style={st.groupTitle}>
                    {fmtTime(start)}  ·  {list.length} {list.length === 1 ? 'student' : 'students'}
                  </Text>
                  {list.some((c) => !marks[c.student.id]) ? (
                    <Pressable onPress={() => allPresent(list.map((c) => c.student.id))} hitSlop={8} accessibilityRole="button">
                      <Text style={st.groupAction}>All present</Text>
                    </Pressable>
                  ) : null}
                </View>
              ) : null}
              <View style={compact ? st.compactList : { gap: 10 }}>
                {list.map(({ student, slot }, i) =>
                  compact ? (
                    <View key={slot.id} style={[st.row, i > 0 && st.rowLine]}>
                      <Avatar name={student.name} color={student.color} size={32} />
                      <Text style={st.rowName} numberOfLines={1}>
                        {student.name}
                      </Text>
                      <View style={{ flexDirection: 'row', gap: 6 }}>
                        {MARKS.map((m) => {
                          const on = marks[student.id] === m.key;
                          return (
                            <Pressable
                              key={m.key}
                              onPress={() => setMark(student.id, m.key)}
                              style={[st.dot, { backgroundColor: on ? m.color : m.soft }]}
                              accessibilityRole="button"
                              accessibilityState={{ selected: on }}
                              accessibilityLabel={`${student.name} ${m.label}`}
                              hitSlop={4}
                            >
                              <Text style={[st.dotText, { color: on ? C.white : m.color }]}>{m.key}</Text>
                            </Pressable>
                          );
                        })}
                      </View>
                    </View>
                  ) : (
              <View key={slot.id} style={st.card}>
                <View style={st.cardTop}>
                  <Avatar name={student.name} color={student.color} size={38} />
                  <View style={{ flex: 1 }}>
                    <Text style={st.name}>{student.name}</Text>
                    <Text style={st.sub}>
                      {fmtTime(slot.start)} – {fmtTime(endTime(slot.start, slot.mins))}  ·  {slot.mode}
                    </Text>
                  </View>
                </View>
                <View style={st.marks}>
                  {MARKS.map((m) => {
                    const on = marks[student.id] === m.key;
                    return (
                      <Pressable
                        key={m.key}
                        onPress={() => setMark(student.id, m.key)}
                        style={[st.mark, { backgroundColor: on ? m.color : m.soft }]}
                        accessibilityRole="button"
                        accessibilityState={{ selected: on }}
                        accessibilityLabel={`${student.name} ${m.label}`}
                      >
                        <Text style={[st.markText, { color: on ? C.white : m.color }]}>{t('mark.' + m.key)}</Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>
                  )
                )}
              </View>
            </View>
          ))}
        </>
      ) : (
        <Empty icon="calendar-clear-outline" title="No classes on this day" sub="Pick another day to mark attendance." />
      )}
    </Screen>
  );
}

const st = StyleSheet.create({
  nav: { flexDirection: 'row', justifyContent: 'space-between', marginTop: -10 },
  summary: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: C.card, padding: 12, borderRadius: R.row },
  summaryText: { fontFamily: F.semi, fontSize: T.body, color: C.ink },
  card: { backgroundColor: C.card, borderRadius: R.card, padding: 14, gap: 12, borderWidth: StyleSheet.hairlineWidth, borderColor: C.line },
  cardTop: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  name: { fontFamily: F.semi, fontSize: T.body + 0.5, color: C.ink },
  sub: { fontFamily: F.body, fontSize: T.small, color: C.ink2 },
  marks: { flexDirection: 'row', gap: 8 },
  mark: { flex: 1, height: 42, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  markText: { fontFamily: F.semi, fontSize: T.small + 0.5 },
  search: { height: 46, borderRadius: 12, backgroundColor: C.card, paddingHorizontal: 14, fontFamily: F.body, fontSize: 16, color: C.ink, borderWidth: StyleSheet.hairlineWidth, borderColor: C.line },
  groupHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 4, paddingTop: 6, paddingBottom: 8 },
  groupTitle: { fontFamily: F.semi, fontSize: T.small + 0.5, color: C.ink2 },
  groupAction: { fontFamily: F.semi, fontSize: T.small + 0.5, color: C.marigoldDeep },
  compactList: { backgroundColor: C.card, borderRadius: R.card, borderWidth: StyleSheet.hairlineWidth, borderColor: C.line, overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 12, paddingVertical: 9 },
  rowLine: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: C.line },
  rowName: { flex: 1, fontFamily: F.medium, fontSize: T.body, color: C.ink },
  dot: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  dotText: { fontFamily: F.bold, fontSize: T.small },
});
