import { openLink } from '../../lib/links';
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Btn, Chips, confirm, Empty, Field, Group, notify, Pill, Row, Screen, Section, Sheet, Txt } from '../../components/ui';
import { fmtDateLong, fmtTime, rupees, todayISO } from '../../lib/date';
import { eventCollection, seatsBooked, uid } from '../../lib/logic';
import { useMe, useStore } from '../../lib/store';
import type { EventItem } from '../../lib/types';
import { C, F, R, T } from '../../lib/theme';

export default function EventDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { state, update } = useStore();
  const me = useMe();
  const isOwner = state.session.role === 'owner';
  const e = state.events.find((x) => x.id === id);
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [seats, setSeats] = useState<1 | 2 | 3 | 4 | 5>(1);
  const [paid, setPaid] = useState<'Paid' | 'Pay later'>('Paid');

  if (!e) {
    return (
      <Screen title="Event">
        <Empty icon="musical-notes-outline" title="Event not found" />
      </Screen>
    );
  }

  const booked = seatsBooked(e);
  const left = Math.max(0, e.capacity - booked);
  const past = e.date < todayISO();
  const myBooking = me ? e.bookings.find((b) => b.studentId === me.id) : undefined;

  const setEvent = (fn: (x: EventItem) => EventItem) => update((s) => ({ ...s, events: s.events.map((x) => (x.id === id ? fn(x) : x)) }));

  const addBooking = (bName: string, n: number, isPaid: boolean, studentId?: string) => {
    if (n > left) return notify('Not enough seats', `Only ${left} seat${left === 1 ? '' : 's'} left.`);
    setEvent((x) => ({ ...x, bookings: [...x.bookings, { id: uid(), name: bName, seats: n, paid: isPaid, studentId }] }));
  };

  const payUpi = (amount: number) => {
    if (!state.profile.upi) return notify('Online payment not set up yet', 'Please pay at the venue or ask your Guru for UPI details.');
    const url = `upi://pay?pa=${encodeURIComponent(state.profile.upi)}&pn=${encodeURIComponent(state.profile.name)}&am=${amount}&cu=INR&tn=${encodeURIComponent(e.title + ' entry')}`;
    openLink(url).catch(() => notify('No UPI app found', `Pay ${rupees(amount)} to ${state.profile.upi}`));
  };

  return (
    <Screen title={e.title} subtitle={fmtDateLong(e.date)}>
      <View style={st.hero}>
        <View style={st.heroRow}>
          <Ionicons name="time-outline" size={18} color={C.marigold} />
          <Text style={st.heroText}>{fmtTime(e.time)}</Text>
        </View>
        <View style={st.heroRow}>
          <Ionicons name="location-outline" size={18} color={C.marigold} />
          <Text style={st.heroText}>{e.venue}</Text>
        </View>
        {e.sponsor ? (
          <View style={st.heroRow}>
            <Ionicons name="ribbon-outline" size={18} color={C.marigold} />
            <Text style={st.heroText}>Sponsored by {e.sponsor}</Text>
          </View>
        ) : null}
        <View style={st.heroRow}>
          <Ionicons name="ticket-outline" size={18} color={C.marigold} />
          <Text style={st.heroText}>{e.entryFee ? `${rupees(e.entryFee)} per seat` : 'Free entry'}  ·  {left} seats left</Text>
        </View>
      </View>

      {e.description ? <Text style={Txt.body}>{e.description}</Text> : null}

      {isOwner ? (
        <>
          <View style={st.tiles}>
            <Tile value={`${booked}/${e.capacity}`} label="seats booked" />
            <Tile value={rupees(eventCollection(e))} label="collected" />
            <Tile value={rupees(e.bookings.filter((b) => !b.paid).reduce((a, b) => a + b.seats * e.entryFee, 0))} label="to collect" />
          </View>
          <Section title="Bookings" action={past ? undefined : 'Add booking'} onAction={() => setOpen(true)}>
            {e.bookings.length ? (
              <Group>
                {e.bookings.map((b) => (
                  <Row
                    key={b.id}
                    title={b.name}
                    sub={`${b.seats} seat${b.seats > 1 ? 's' : ''}${e.entryFee ? `  ·  ${rupees(b.seats * e.entryFee)}` : ''}${b.studentId ? '  ·  student' : ''}`}
                    right={
                      e.entryFee ? (
                        <Pressable onPress={() => setEvent((x) => ({ ...x, bookings: x.bookings.map((y) => (y.id === b.id ? { ...y, paid: !y.paid } : y)) }))} accessibilityRole="button" accessibilityLabel={b.paid ? 'Mark unpaid' : 'Mark paid'}>
                          <Pill label={b.paid ? 'Paid' : 'Unpaid'} tone={b.paid ? 'paid' : 'due'} />
                        </Pressable>
                      ) : undefined
                    }
                  />
                ))}
              </Group>
            ) : (
              <Empty icon="ticket-outline" title="No bookings yet" sub="Share the event with students from their app." />
            )}
          </Section>
          <Btn
            kind="danger"
            icon="trash-outline"
            label="Delete event"
            onPress={() =>
              confirm('Delete event?', e.title, () => {
                update((s) => ({ ...s, events: s.events.filter((x) => x.id !== e.id) }));
                router.back();
              }, 'Delete')
            }
          />
        </>
      ) : me && !past ? (
        myBooking ? (
          <View style={st.booked}>
            <Ionicons name="checkmark-circle" size={28} color={C.peacock} />
            <View style={{ flex: 1 }}>
              <Text style={st.bookedTitle}>You're booked: {myBooking.seats} seat{myBooking.seats > 1 ? 's' : ''}</Text>
              <Text style={Txt.muted}>{e.entryFee ? (myBooking.paid ? 'Payment received.' : `Pay ${rupees(myBooking.seats * e.entryFee)} before the event.`) : 'See you there!'}</Text>
            </View>
            {e.entryFee && !myBooking.paid ? <Btn small kind="accent" label="Pay" onPress={() => payUpi(myBooking.seats * e.entryFee)} /> : null}
          </View>
        ) : (
          <View style={{ gap: 12 }}>
            <Chips label="Seats" options={[1, 2, 3, 4, 5] as const} value={seats} onChange={setSeats} />
            <Btn
              kind="accent"
              icon="ticket"
              label={e.entryFee ? `Book ${seats} seat${seats > 1 ? 's' : ''}  ·  ${rupees(seats * e.entryFee)}` : `Book ${seats} free seat${seats > 1 ? 's' : ''}`}
              disabled={left === 0}
              onPress={() => {
                if (seats > left) return notify('Not enough seats', `Only ${left} seat${left === 1 ? '' : 's'} left.`);
                addBooking(me.name, seats, e.entryFee === 0, me.id);
                if (e.entryFee) payUpi(seats * e.entryFee);
              }}
            />
          </View>
        )
      ) : null}

      <Sheet visible={open} onClose={() => setOpen(false)} title="Add booking">
        <Field label="Name" value={name} onChangeText={setName} placeholder="Guest or student name" />
        <Chips label="Seats" options={[1, 2, 3, 4, 5] as const} value={seats} onChange={setSeats} />
        {e.entryFee ? <Chips label="Payment" options={['Paid', 'Pay later'] as const} value={paid} onChange={setPaid} /> : null}
        <Btn
          label="Save booking"
          onPress={() => {
            if (!name.trim()) return notify('Add a name for the booking');
            addBooking(name.trim(), seats, e.entryFee === 0 || paid === 'Paid');
            setName('');
            setOpen(false);
          }}
        />
      </Sheet>
    </Screen>
  );
}

function Tile({ value, label }: { value: string; label: string }) {
  return (
    <View style={st.tile}>
      <Text style={st.tileValue} numberOfLines={1} adjustsFontSizeToFit>
        {value}
      </Text>
      <Text style={st.tileLabel}>{label}</Text>
    </View>
  );
}

const st = StyleSheet.create({
  hero: { backgroundColor: C.night, borderRadius: R.card, padding: 16, gap: 10 },
  heroRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  heroText: { fontFamily: F.medium, fontSize: T.body, color: C.white, flex: 1 },
  tiles: { flexDirection: 'row', gap: 10 },
  tile: { flex: 1, backgroundColor: C.card, borderRadius: R.row, padding: 12, borderWidth: StyleSheet.hairlineWidth, borderColor: C.line },
  tileValue: { fontFamily: F.bold, fontSize: T.h2, color: C.ink },
  tileLabel: { fontFamily: F.body, fontSize: T.tiny + 0.5, color: C.ink2 },
  booked: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: C.peacockSoft, borderRadius: R.card, padding: 14 },
  bookedTitle: { fontFamily: F.semi, fontSize: T.body, color: C.ink },
});
