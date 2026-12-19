import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { EventCard } from '../../components/EventCard';
import { Btn, Chips, Empty, Field, notify, Screen, Section, Sheet } from '../../components/ui';
import { addDays, fmtDate, fmtTime, todayISO } from '../../lib/date';
import { uid } from '../../lib/logic';
import { useStore } from '../../lib/store';
import { C } from '../../lib/theme';

const WHEN = [3, 7, 14, 30, 60] as const;
const TIMES = ['10:00', '11:00', '16:00', '18:00', '19:00', '19:30'] as const;

export default function Events() {
  const { state, update } = useStore();
  const today = todayISO();
  const upcoming = state.events.filter((e) => e.date >= today).sort((a, b) => a.date.localeCompare(b.date));
  const past = state.events.filter((e) => e.date < today).sort((a, b) => b.date.localeCompare(a.date));

  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [venue, setVenue] = useState('Gurukul studio');
  const [sponsor, setSponsor] = useState('');
  const [fee, setFee] = useState('0');
  const [cap, setCap] = useState('50');
  const [desc, setDesc] = useState('');
  const [inDays, setInDays] = useState<(typeof WHEN)[number]>(14);
  const [time, setTime] = useState<(typeof TIMES)[number]>('18:00');

  const save = () => {
    if (!title.trim()) return notify('Give the event a name');
    update((s) => ({
      ...s,
      events: [
        ...s.events,
        {
          id: uid(),
          title: title.trim(),
          date: addDays(today, inDays),
          time,
          venue: venue.trim() || 'Gurukul studio',
          sponsor: sponsor.trim() || undefined,
          entryFee: parseInt(fee, 10) || 0,
          capacity: parseInt(cap, 10) || 50,
          description: desc.trim(),
          bookings: [],
        },
      ],
    }));
    setOpen(false);
    setTitle('');
    setSponsor('');
    setDesc('');
  };

  return (
    <Screen
      title="Events"
      subtitle="Concerts, baithaks and workshops"
      back={false}
      right={
        <Pressable onPress={() => setOpen(true)} style={st.add} accessibilityRole="button" accessibilityLabel="Create event">
          <Ionicons name="add" size={24} color={C.white} />
        </Pressable>
      }
    >
      <StatusBar style="dark" />
      <Section title="Coming up">
        {upcoming.length ? (
          upcoming.map((e) => <EventCard key={e.id} e={e} onPress={() => router.push(`/event/${e.id}`)} />)
        ) : (
          <Empty icon="musical-notes-outline" title="No upcoming events" sub="Plan a baithak or a concert for your students." action="Create event" onAction={() => setOpen(true)} />
        )}
      </Section>
      {past.length ? (
        <Section title="Past events">
          {past.map((e) => (
            <EventCard key={e.id} e={e} onPress={() => router.push(`/event/${e.id}`)} />
          ))}
        </Section>
      ) : null}

      <Sheet visible={open} onClose={() => setOpen(false)} title="Create event">
        <Field label="Event name" value={title} onChangeText={setTitle} placeholder="e.g. Guru Purnima Utsav" />
        <Chips label="When" options={WHEN} value={inDays} onChange={setInDays} render={(d) => `${fmtDate(addDays(today, d))}`} />
        <Chips label="Time" options={TIMES} value={time} onChange={setTime} render={fmtTime} />
        <Field label="Venue" value={venue} onChangeText={setVenue} />
        <Field label="Sponsor (optional)" value={sponsor} onChangeText={setSponsor} placeholder="Name of sponsor" />
        <Field label="Entry fee per seat (₹, 0 for free)" value={fee} onChangeText={setFee} keyboardType="number-pad" />
        <Field label="Seats available" value={cap} onChangeText={setCap} keyboardType="number-pad" />
        <Field label="About the event" value={desc} onChangeText={setDesc} multiline placeholder="What will happen, who will perform" />
        <Btn label="Create event" icon="checkmark" onPress={save} />
      </Sheet>
    </Screen>
  );
}

const st = StyleSheet.create({
  add: { width: 40, height: 40, borderRadius: 13, backgroundColor: C.night, alignItems: 'center', justifyContent: 'center' },
});
