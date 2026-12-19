import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SlotEditor } from '../../components/SlotEditor';
import { Avatar, Btn, Chips, confirm, Empty, Pill, Screen, Sheet, tap, Txt } from '../../components/ui';
import { addDays, dayOf, DAYS, DAYS_LONG, endTime, fmtDate, fmtTime, parseISO, todayISO } from '../../lib/date';
import { classesOn, firstName } from '../../lib/logic';
import type { Slot } from '../../lib/types';
import { useStore } from '../../lib/store';
import { C, F, R, T } from '../../lib/theme';
import { t } from '../../lib/i18n';

export default function Schedule() {
  const { state, update } = useStore();
  const [adding, setAdding] = useState(false);
  const [pick, setPick] = useState<string | null>(null);
  const [editing, setEditing] = useState<{ studentId: string; slot: Slot } | null>(null);
  const editStudent = editing ? state.students.find((x) => x.id === editing.studentId) : undefined;

  const saveSlot = (studentId: string, slot: Slot) =>
    update((s) => ({
      ...s,
      students: s.students.map((x) =>
        x.id !== studentId ? x : { ...x, slots: x.slots.some((y) => y.id === slot.id) ? x.slots.map((y) => (y.id === slot.id ? slot : y)) : [...x.slots, slot] }
      ),
    }));
  const removeSlot = (studentId: string, slotId: string) =>
    update((s) => ({ ...s, students: s.students.map((x) => (x.id !== studentId ? x : { ...x, slots: x.slots.filter((y) => y.id !== slotId) })) }));
  const today = todayISO();
  const [date, setDate] = useState(today);
  const week = Array.from({ length: 14 }, (_, i) => addDays(today, i));
  const items = classesOn(state, date);
  const marks = state.attendance[date] ?? {};
  const totalMins = items.reduce((a, b) => a + b.slot.mins, 0);

  return (
    <Screen
      title="Timetable"
      subtitle="Every student's class, day by day"
      back={false}
      right={
        <Pressable
          onPress={() => { tap(); setPick(null); setAdding(true); }}
          style={({ pressed }) => [st.plus, pressed && { transform: [{ scale: 0.92 }] }]}
          accessibilityRole="button"
          accessibilityLabel="Add a class"
          hitSlop={8}
        >
          <Ionicons name="add" size={28} color={C.night} />
        </Pressable>
      }
    >
      <StatusBar style="dark" />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }} style={{ marginHorizontal: -18 }}>
        <View style={{ width: 10 }} />
        {week.map((d) => {
          const on = d === date;
          const count = classesOn(state, d).length;
          return (
            <Pressable key={d} onPress={() => { tap(); setDate(d); }} style={[st.day, on && st.dayOn]} accessibilityRole="button" accessibilityState={{ selected: on }}>
              <Text style={[st.dayName, on && { color: C.marigold }]}>{d === today ? 'Today' : DAYS[dayOf(d)]}</Text>
              <Text style={[st.dayNum, on && { color: C.white }]}>{parseISO(d).getDate()}</Text>
              <View style={[st.countDot, { opacity: count ? 1 : 0 }, on && { backgroundColor: C.marigold }]} />
            </Pressable>
          );
        })}
        <View style={{ width: 10 }} />
      </ScrollView>

      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <View>
          <Text style={st.dateTitle}>{DAYS_LONG[dayOf(date)]}</Text>
          <Text style={st.dateSub}>
            {fmtDate(date)}  ·  {items.length} class{items.length === 1 ? '' : 'es'}
            {items.length ? `  ·  ${Math.round((totalMins / 60) * 10) / 10} hr${totalMins === 60 ? '' : 's'} of teaching` : ''}
          </Text>
        </View>
        {items.length && date <= today ? <Btn small label="Attendance" icon="checkmark-done" onPress={() => router.push(`/attendance?date=${date}`)} /> : null}
      </View>

      {items.length ? (
        <View style={{ gap: 0 }}>
          {items.map(({ student, slot }, i) => {
            const m = marks[student.id];
            return (
              <View key={slot.id} style={st.lineRow}>
                <View style={st.timeCol}>
                  <Text style={st.time}>{fmtTime(slot.start)}</Text>
                  <Text style={st.timeEnd}>{fmtTime(endTime(slot.start, slot.mins))}</Text>
                </View>
                <View style={st.rail}>
                  <View style={[st.node, slot.mode === 'Online' && { backgroundColor: C.peacock }]} />
                  {i < items.length - 1 ? <View style={st.railLine} /> : null}
                </View>
                <Pressable onPress={() => { tap(); setEditing({ studentId: student.id, slot }); }} style={({ pressed }) => [st.classCard, pressed && { opacity: 0.85 }]} accessibilityRole="button">
                  <Avatar name={student.name} color={student.color} size={36} />
                  <View style={{ flex: 1 }}>
                    <Text style={st.className} numberOfLines={1}>
                      {student.name}
                    </Text>
                    <Text style={st.classSub} numberOfLines={1}>
                      {student.course}  ·  {slot.mode}
                    </Text>
                  </View>
                  {m ? <Pill label={t('mark.' + m)} tone={m === 'P' ? 'paid' : m === 'A' ? 'expired' : 'due'} /> : null}
                </Pressable>
              </View>
            );
          })}
        </View>
      ) : (
        <Empty icon="leaf-outline" title="A free day" sub="No classes on this day yet." action="Add a class" onAction={() => { setPick(null); setAdding(true); }} />
      )}

      <Sheet visible={adding} onClose={() => setAdding(false)} title="Add a class">
        <ScrollView style={{ maxHeight: 560 }} contentContainerStyle={{ gap: 14 }} keyboardShouldPersistTaps="handled">
          {state.students.length ? (
            <Chips label="Student" options={state.students.map((x) => x.id)} value={pick ?? ''} onChange={setPick} render={(id) => firstName(state.students.find((x) => x.id === id)?.name ?? '')} />
          ) : (
            <Text style={Txt.muted}>Add a student first, then give them a timing.</Text>
          )}
          {pick ? (
            <SlotEditor
              key={`${pick}-${date}`}
              defaultDay={dayOf(date)}
              saveLabel="Add to timetable"
              onSave={(slot) => { saveSlot(pick, slot); setAdding(false); }}
            />
          ) : state.students.length ? (
            <Text style={Txt.muted}>Pick a student to set the day and time.</Text>
          ) : null}
        </ScrollView>
      </Sheet>

      <Sheet visible={!!editing} onClose={() => setEditing(null)} title={editStudent ? `${firstName(editStudent.name)}'s class` : 'Edit class'}>
        {editing ? (
          <ScrollView style={{ maxHeight: 600 }} contentContainerStyle={{ gap: 12 }}>
            <SlotEditor key={editing.slot.id} initial={editing.slot} saveLabel="Save changes" onSave={(slot) => { saveSlot(editing.studentId, slot); setEditing(null); }} />
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <Btn
                small
                kind="ghost"
                icon="person-outline"
                label="Student page"
                style={{ flex: 1 }}
                onPress={() => { const id = editing.studentId; setEditing(null); router.push(`/student/${id}`); }}
              />
              <Btn
                small
                kind="ghost"
                icon="trash-outline"
                label="Remove class"
                style={{ flex: 1 }}
                onPress={() =>
                  confirm('Remove this class?', 'This weekly timing will be taken off the timetable.', () => { removeSlot(editing.studentId, editing.slot.id); setEditing(null); }, 'Remove')
                }
              />
            </View>
          </ScrollView>
        ) : null}
      </Sheet>
    </Screen>
  );
}

const st = StyleSheet.create({
  plus: { width: 46, height: 46, borderRadius: 23, backgroundColor: C.marigold, alignItems: 'center', justifyContent: 'center', shadowColor: C.marigoldDeep, shadowOpacity: 0.35, shadowRadius: 8, shadowOffset: { width: 0, height: 3 }, elevation: 4 },
  day: { width: 58, paddingVertical: 10, borderRadius: R.row, backgroundColor: C.card, alignItems: 'center', gap: 2, borderWidth: 1, borderColor: C.line },
  dayOn: { backgroundColor: C.night, borderColor: C.night },
  dayName: { fontFamily: F.semi, fontSize: T.tiny, color: C.ink2 },
  dayNum: { fontFamily: F.bold, fontSize: T.h2, color: C.ink },
  countDot: { width: 5, height: 5, borderRadius: 3, backgroundColor: C.night3 },
  dateTitle: { fontFamily: F.display, fontSize: T.h2 + 2, color: C.ink },
  dateSub: { fontFamily: F.body, fontSize: T.small, color: C.ink2 },
  lineRow: { flexDirection: 'row', alignItems: 'stretch', minHeight: 76 },
  timeCol: { width: 64, paddingTop: 12 },
  time: { fontFamily: F.semi, fontSize: T.small + 0.5, color: C.ink },
  timeEnd: { fontFamily: F.body, fontSize: T.tiny, color: C.ink3 },
  rail: { width: 20, alignItems: 'center' },
  node: { width: 11, height: 11, borderRadius: 6, backgroundColor: C.marigold, marginTop: 17, borderWidth: 2, borderColor: C.mist },
  railLine: { flex: 1, width: 2, backgroundColor: C.line, marginTop: 2 },
  classCard: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: C.card, borderRadius: R.row, padding: 12, marginBottom: 10, borderWidth: StyleSheet.hairlineWidth, borderColor: C.line },
  className: { fontFamily: F.semi, fontSize: T.body, color: C.ink },
  classSub: { fontFamily: F.body, fontSize: T.tiny + 0.5, color: C.ink2 },
});
