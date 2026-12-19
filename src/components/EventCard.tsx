import { Pressable, StyleSheet, Text, View } from 'react-native';
import { fmtTime, monthShort, parseISO, rupees } from '../lib/date';
import { seatsBooked } from '../lib/logic';
import { C, F, R, T } from '../lib/theme';
import type { EventItem } from '../lib/types';
import { Pill, tap } from './ui';

export function EventCard({ e, onPress, badge }: { e: EventItem; onPress: () => void; badge?: string }) {
  const booked = seatsBooked(e);
  const pct = Math.min(1, booked / Math.max(1, e.capacity));
  return (
    <Pressable onPress={() => { tap(); onPress(); }} style={({ pressed }) => [st.card, pressed && { opacity: 0.9 }]} accessibilityRole="button">
      <View style={st.date}>
        <Text style={st.dateDay}>{parseISO(e.date).getDate()}</Text>
        <Text style={st.dateMon}>{monthShort(e.date)}</Text>
      </View>
      <View style={{ flex: 1, gap: 4 }}>
        <Text style={st.title} numberOfLines={1}>
          {e.title}
        </Text>
        <Text style={st.sub} numberOfLines={1}>
          {fmtTime(e.time)}  ·  {e.venue}
        </Text>
        {e.sponsor ? (
          <Text style={st.sponsor} numberOfLines={1}>
            Sponsored by {e.sponsor}
          </Text>
        ) : null}
        <View style={st.meta}>
          <Pill label={e.entryFee ? `${rupees(e.entryFee)} entry` : 'Free entry'} tone={e.entryFee ? 'info' : 'paid'} />
          {badge ? <Pill label={badge} tone="due" /> : null}
        </View>
        <View style={st.bar}>
          <View style={[st.barFill, { width: `${pct * 100}%` }]} />
        </View>
        <Text style={st.seats}>
          {booked} of {e.capacity} seats booked
        </Text>
      </View>
    </Pressable>
  );
}

const st = StyleSheet.create({
  card: { flexDirection: 'row', gap: 14, backgroundColor: C.card, borderRadius: R.card, padding: 14, borderWidth: StyleSheet.hairlineWidth, borderColor: C.line },
  date: { width: 56, height: 64, borderRadius: 14, backgroundColor: C.night, alignItems: 'center', justifyContent: 'center' },
  dateDay: { fontFamily: F.display, fontSize: 24, color: C.white, lineHeight: 28 },
  dateMon: { fontFamily: F.semi, fontSize: T.tiny, color: C.marigold },
  title: { fontFamily: F.semi, fontSize: T.h3, color: C.ink },
  sub: { fontFamily: F.body, fontSize: T.small, color: C.ink2 },
  sponsor: { fontFamily: F.medium, fontSize: T.tiny + 0.5, color: C.marigoldDeep },
  meta: { flexDirection: 'row', gap: 6, marginTop: 2 },
  bar: { height: 5, borderRadius: 3, backgroundColor: C.mist, marginTop: 6, overflow: 'hidden' },
  barFill: { height: '100%', backgroundColor: C.marigold, borderRadius: 3 },
  seats: { fontFamily: F.body, fontSize: T.tiny, color: C.ink3 },
});
