import { openLink } from '../../lib/links';
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SlotEditor } from '../../components/SlotEditor';
import { Avatar, Btn, Chips, confirm, Empty, Field, Group, Pill, Row, Screen, Section, Sheet, toneColors, Txt } from '../../components/ui';
import { DAYS_LONG, endTime, fmtDate, fmtTime, rupees, todayISO } from '../../lib/date';
import { applyPayment, attendanceStats, feeStatus, firstName, riyazWeek } from '../../lib/logic';
import { useStore } from '../../lib/store';
import type { Student } from '../../lib/types';
import { C, F, R, T } from '../../lib/theme';

export default function StudentDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { state, update } = useStore();
  const s = state.students.find((x) => x.id === id);
  const [paySheet, setPaySheet] = useState(false);
  const [slotSheet, setSlotSheet] = useState(false);
  const [editSheet, setEditSheet] = useState(false);
  const [months, setMonths] = useState<1 | 3 | 6 | 12>(1);
  const [method, setMethod] = useState<'UPI' | 'Cash' | 'Bank'>('UPI');
  const [fee, setFee] = useState('');
  const [phone, setPhone] = useState('');

  if (!s) {
    return (
      <Screen title="Student">
        <Empty icon="person-outline" title="Student not found" sub="They may have been removed." />
      </Screen>
    );
  }

  const today = todayISO();
  const f = feeStatus(s, today);
  const att = attendanceStats(state, s.id, 30, today);
  const riyaz = riyazWeek(s, today);
  const tone = toneColors[f.key];

  const setStudent = (fn: (x: Student) => Student) => update((st) => ({ ...st, students: st.students.map((x) => (x.id === id ? fn(x) : x)) }));

  const sendReminder = () => {
    const pay = state.profile.upi ? ` You can pay by UPI to ${state.profile.upi}.` : '';
    const msg =
      f.key === 'expired'
        ? `Namaste ${firstName(s.name)}, a gentle reminder from ${state.profile.school}: your monthly fee of ${rupees(s.monthlyFee)} was due on ${fmtDate(s.paidUntil)}.${pay} Thank you!`
        : `Namaste ${firstName(s.name)}, a gentle reminder from ${state.profile.school}: your monthly fee of ${rupees(s.monthlyFee)} is due on ${fmtDate(s.paidUntil)}.${pay} Thank you!`;
    const num = s.phone.replace(/\D/g, '');
    openLink(`https://wa.me/${num.length === 10 ? '91' + num : num}?text=${encodeURIComponent(msg)}`).catch(() => {});
  };

  return (
    <Screen title={s.name} subtitle={`${s.course}  ·  ${s.level}`}>
      <View style={st.top}>
        <Avatar name={s.name} color={s.color} size={64} />
        <View style={{ flex: 1, gap: 8 }}>
          <Text style={Txt.muted}>
            Learning since {fmtDate(s.joined)}
            {s.guardian ? `  ·  Parent: ${s.guardian}` : ''}
          </Text>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Btn small kind="ghost" icon="call" label="Call" onPress={() => openLink(`tel:${s.phone}`).catch(() => {})} />
            <Btn small kind="ghost" icon="logo-whatsapp" label="WhatsApp" onPress={() => openLink(`https://wa.me/91${s.phone.replace(/\D/g, '').slice(-10)}`).catch(() => {})} />
          </View>
        </View>
      </View>

      <View style={[st.fee, { borderColor: tone.fg + '40', backgroundColor: tone.bg }]}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Text style={[st.feeLabel, { color: tone.fg }]}>Fees</Text>
          <Pill label={f.label} tone={f.key} />
        </View>
        <Text style={st.feeAmount}>{rupees(s.monthlyFee)} a month</Text>
        <Text style={Txt.muted}>Paid up to {fmtDate(s.paidUntil)}</Text>
        <View style={{ flexDirection: 'row', gap: 10, marginTop: 6 }}>
          <Btn label="Record payment" icon="cash" onPress={() => setPaySheet(true)} style={{ flex: 1 }} />
          {f.key !== 'paid' ? <Btn label="Remind" icon="logo-whatsapp" kind="accent" onPress={sendReminder} /> : null}
        </View>
      </View>

      <Section title="Weekly timings" action="Add timing" onAction={() => setSlotSheet(true)}>
        {s.slots.length ? (
          <Group>
            {[...s.slots]
              .sort((a, b) => ((a.day + 6) % 7) - ((b.day + 6) % 7) || a.start.localeCompare(b.start))
              .map((sl) => (
                <Row
                  key={sl.id}
                  title={DAYS_LONG[sl.day]}
                  sub={`${fmtTime(sl.start)} – ${fmtTime(endTime(sl.start, sl.mins))}  ·  ${sl.mode}`}
                  left={<View style={st.dayDot}><Text style={st.dayDotText}>{DAYS_LONG[sl.day].slice(0, 2)}</Text></View>}
                  right={
                    <Pressable
                      hitSlop={10}
                      accessibilityLabel="Remove timing"
                      onPress={() => confirm('Remove this timing?', `${DAYS_LONG[sl.day]} at ${fmtTime(sl.start)}`, () => setStudent((x) => ({ ...x, slots: x.slots.filter((y) => y.id !== sl.id) })), 'Remove')}
                    >
                      <Ionicons name="trash-outline" size={19} color={C.ink3} />
                    </Pressable>
                  }
                />
              ))}
          </Group>
        ) : (
          <Empty icon="time-outline" title="No timings yet" action="Add timing" onAction={() => setSlotSheet(true)} />
        )}
      </Section>

      <Section title="Last 30 days">
        <View style={st.tiles}>
          <Tile value={att.pct === null ? 'No data' : `${att.pct}%`} label="attendance" />
          <Tile value={`${att.p}/${att.p + att.a}`} label="classes attended" />
          <Tile value={`${riyaz.total} min`} label="riyaz this week" />
        </View>
        {att.recent.length ? (
          <View style={st.dots}>
            {att.recent.slice(0, 16).reverse().map((r) => (
              <View key={r.date} style={[st.attDot, { backgroundColor: r.mark === 'P' ? C.peacock : r.mark === 'A' ? C.sindoor : C.marigold }]} accessibilityLabel={`${fmtDate(r.date)} ${r.mark}`} />
            ))}
            <Text style={[Txt.muted, { marginLeft: 6 }]}>recent classes</Text>
          </View>
        ) : null}
      </Section>

      <Section title="Payment history">
        {s.payments.length ? (
          <Group>
            {s.payments.slice(0, 8).map((p) => (
              <Row key={p.id} title={rupees(p.amount)} sub={`${fmtDate(p.date)}  ·  ${p.method}  ·  ${p.months} month${p.months > 1 ? 's' : ''}`} left={<Ionicons name="receipt-outline" size={22} color={C.peacock} />} />
            ))}
          </Group>
        ) : (
          <Empty icon="receipt-outline" title="No payments recorded" />
        )}
      </Section>

      <View style={{ gap: 10 }}>
        <Btn
          kind="ghost"
          icon="create-outline"
          label="Edit fee or phone"
          onPress={() => {
            setFee(String(s.monthlyFee));
            setPhone(s.phone);
            setEditSheet(true);
          }}
        />
        <Btn
          kind="danger"
          icon="person-remove-outline"
          label="Remove student"
          onPress={() =>
            confirm('Remove student?', `${s.name} and their records will be deleted from this phone.`, () => {
              update((st) => ({ ...st, students: st.students.filter((x) => x.id !== s.id) }));
              router.back();
            }, 'Remove')
          }
        />
      </View>

      <Sheet visible={paySheet} onClose={() => setPaySheet(false)} title="Record payment">
        <Chips label="For how long" options={[1, 3, 6, 12] as const} value={months} onChange={setMonths} render={(m) => `${m} month${m > 1 ? 's' : ''}`} />
        <Chips label="Paid by" options={['UPI', 'Cash', 'Bank'] as const} value={method} onChange={setMethod} />
        <View style={st.summary}>
          <Text style={st.summaryAmount}>{rupees(s.monthlyFee * months)}</Text>
          <Text style={Txt.muted}>Fees will be paid up to {fmtDate(applyPayment(s, months, method, today).paidUntil)}</Text>
        </View>
        <Btn
          label="Save payment"
          icon="checkmark"
          onPress={() => {
            setStudent((x) => applyPayment(x, months, method, today));
            setPaySheet(false);
          }}
        />
      </Sheet>

      <Sheet visible={slotSheet} onClose={() => setSlotSheet(false)} title="Add a weekly timing">
        <SlotEditor
          onSave={(slot) => {
            setStudent((x) => ({ ...x, slots: [...x.slots, slot] }));
            setSlotSheet(false);
          }}
        />
      </Sheet>

      <Sheet visible={editSheet} onClose={() => setEditSheet(false)} title="Edit details">
        <Field label="Monthly fee (₹)" value={fee} onChangeText={setFee} keyboardType="number-pad" />
        <Field label="Phone" value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
        <Btn
          label="Save changes"
          onPress={() => {
            const n = parseInt(fee, 10);
            setStudent((x) => ({ ...x, monthlyFee: isNaN(n) ? x.monthlyFee : n, phone: phone.trim() || x.phone }));
            setEditSheet(false);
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
  top: { flexDirection: 'row', gap: 14, alignItems: 'center' },
  fee: { borderRadius: R.card, padding: 16, gap: 4, borderWidth: 1 },
  feeLabel: { fontFamily: F.semi, fontSize: T.small },
  feeAmount: { fontFamily: F.display, fontSize: T.h1, color: C.ink, marginTop: 2 },
  dayDot: { width: 38, height: 38, borderRadius: 12, backgroundColor: '#ECE8F7', alignItems: 'center', justifyContent: 'center' },
  dayDotText: { fontFamily: F.bold, color: C.night2, fontSize: T.small },
  tiles: { flexDirection: 'row', gap: 10 },
  tile: { flex: 1, backgroundColor: C.card, borderRadius: R.row, padding: 12, borderWidth: StyleSheet.hairlineWidth, borderColor: C.line },
  tileValue: { fontFamily: F.bold, fontSize: T.h2, color: C.ink },
  tileLabel: { fontFamily: F.body, fontSize: T.tiny + 0.5, color: C.ink2 },
  dots: { flexDirection: 'row', alignItems: 'center', gap: 5, flexWrap: 'wrap' },
  attDot: { width: 12, height: 12, borderRadius: 4 },
  summary: { backgroundColor: C.card, borderRadius: R.row, padding: 14, gap: 2 },
  summaryAmount: { fontFamily: F.display, fontSize: T.h1, color: C.ink },
});
