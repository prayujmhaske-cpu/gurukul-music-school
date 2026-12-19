import { useState } from 'react';
import { Text, View } from 'react-native';
import { Btn, Chips, confirm, Empty, Field, IconBadge, notify, Screen, Section, Sheet, Tone, Txt } from '../components/ui';
import { addDays, diffDays, fmtDateLong, fmtTime, relDay, todayISO } from '../lib/date';
import { uid } from '../lib/logic';
import { useStore } from '../lib/store';
import { C, F, R, T } from '../lib/theme';
import type { Meeting, MeetingKind } from '../lib/types';

const KIND: Record<MeetingKind, { icon: 'people' | 'briefcase' | 'calendar'; tone: Tone; label: string }> = {
  Parents: { icon: 'people', tone: 'info', label: 'Parents meet' },
  Staff: { icon: 'briefcase', tone: 'due', label: 'Staff meeting' },
  Monthly: { icon: 'calendar', tone: 'paid', label: 'Monthly meeting' },
};
const WHEN = [0, 1, 2, 3, 7, 14, 30] as const;
const TIMES = ['10:00', '11:00', '15:00', '16:00', '18:00', '20:00'] as const;

export default function Meetings() {
  const { state, update } = useStore();
  const today = todayISO();
  const upcoming = state.meetings.filter((m) => m.date >= today).sort((a, b) => a.date.localeCompare(b.date));
  const past = state.meetings.filter((m) => m.date < today).sort((a, b) => b.date.localeCompare(a.date));
  const [open, setOpen] = useState(false);
  const [kind, setKind] = useState<MeetingKind>('Parents');
  const [title, setTitle] = useState('');
  const [inDays, setInDays] = useState<(typeof WHEN)[number]>(7);
  const [time, setTime] = useState<(typeof TIMES)[number]>('11:00');
  const [agenda, setAgenda] = useState('');

  const save = () => {
    const t = title.trim() || KIND[kind].label;
    if (!agenda.trim()) return notify('Add an agenda', 'A line or two so everyone knows what to prepare.');
    update((s) => ({ ...s, meetings: [...s.meetings, { id: uid(), kind, title: t, date: addDays(today, inDays), time, agenda: agenda.trim() }] }));
    setOpen(false);
    setTitle('');
    setAgenda('');
  };

  const card = (m: Meeting, isPast = false) => (
    <View key={m.id} style={{ backgroundColor: C.card, borderRadius: R.card, padding: 14, gap: 8, opacity: isPast ? 0.7 : 1, borderWidth: 0.5, borderColor: C.line }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <IconBadge name={KIND[m.kind].icon} tone={KIND[m.kind].tone} />
        <View style={{ flex: 1 }}>
          <Text style={{ fontFamily: F.semi, fontSize: T.body + 0.5, color: C.ink }}>{m.title}</Text>
          <Text style={Txt.muted}>
            {Math.abs(diffDays(m.date, today)) < 7 ? `${relDay(m.date, today)}  ·  ` : ''}{fmtDateLong(m.date)}  ·  {fmtTime(m.time)}
          </Text>
        </View>
      </View>
      <Text style={Txt.body}>{m.agenda}</Text>
      {!isPast ? (
        <Btn small kind="ghost" label="Cancel meeting" onPress={() => confirm('Cancel this meeting?', m.title, () => update((s) => ({ ...s, meetings: s.meetings.filter((x) => x.id !== m.id) })), 'Cancel meeting')} style={{ alignSelf: 'flex-start' }} />
      ) : null}
    </View>
  );

  return (
    <Screen title="Meetings" subtitle="Monthly, staff and parents meetings">
      <Btn label="Schedule a meeting" icon="add-circle" onPress={() => setOpen(true)} />
      <Section title="Upcoming">{upcoming.length ? upcoming.map((m) => card(m)) : <Empty icon="calendar-outline" title="Nothing scheduled" />}</Section>
      {past.length ? <Section title="Past">{past.map((m) => card(m, true))}</Section> : null}

      <Sheet visible={open} onClose={() => setOpen(false)} title="Schedule a meeting">
        <Chips label="Type" options={['Parents', 'Staff', 'Monthly'] as const} value={kind} onChange={setKind} render={(k) => KIND[k].label} />
        <Field label="Title (optional)" value={title} onChangeText={setTitle} placeholder={KIND[kind].label} />
        <Chips label="When" options={WHEN} value={inDays} onChange={setInDays} render={(d) => relDay(addDays(today, d), today)} />
        <Chips label="Time" options={TIMES} value={time} onChange={setTime} render={fmtTime} />
        <Field label="Agenda" value={agenda} onChangeText={setAgenda} multiline placeholder="What will you discuss?" />
        <Btn label="Schedule meeting" icon="checkmark" onPress={save} />
      </Sheet>
    </Screen>
  );
}
