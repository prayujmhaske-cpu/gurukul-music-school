import { router } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';
import { SlotEditor } from '../components/SlotEditor';
import { Btn, Chips, Field, Group, notify, Row, Screen, Section, Txt } from '../components/ui';
import { DAYS, addMonths, fmtTime, todayISO } from '../lib/date';
import { uid } from '../lib/logic';
import { useStore } from '../lib/store';
import { avatarColors } from '../lib/theme';
import type { Level, Slot } from '../lib/types';

const COURSES = ['Hindustani Vocal', 'Ghazal & Light Music', 'Sugam Sangeet', 'Harmonium'] as const;

export default function AddStudent() {
  const { state, update } = useStore();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [guardian, setGuardian] = useState('');
  const [course, setCourse] = useState<(typeof COURSES)[number]>('Hindustani Vocal');
  const [level, setLevel] = useState<Level>('Beginner');
  const [fee, setFee] = useState('2000');
  const [paidNow, setPaidNow] = useState<'Yes' | 'Not yet'>('Yes');
  const [slots, setSlots] = useState<Slot[]>([]);

  const save = () => {
    if (!name.trim()) return notify('Add the student’s name');
    if (phone.replace(/\D/g, '').length < 10) return notify('Add a 10-digit phone number', 'Used for fee reminders on WhatsApp.');
    const today = todayISO();
    const monthly = parseInt(fee, 10) || 0;
    const id = uid();
    update((s) => ({
      ...s,
      students: [
        {
          id,
          name: name.trim(),
          phone: phone.trim(),
          guardian: guardian.trim() || undefined,
          course,
          level,
          joined: today,
          monthlyFee: monthly,
          paidUntil: paidNow === 'Yes' ? addMonths(today, 1) : today,
          slots,
          payments: paidNow === 'Yes' ? [{ id: uid(), date: today, amount: monthly, months: 1, method: 'Cash' }] : [],
          riyaz: {},
          color: avatarColors[s.students.length % avatarColors.length],
        },
        ...s.students,
      ],
    }));
    router.replace(`/student/${id}`);
  };

  return (
    <Screen title="New student" subtitle={`Joining ${state.students.length + 1}${state.students.length === 0 ? 'st' : 'th'} in your Gurukul`}>
      <Field label="Full name" value={name} onChangeText={setName} placeholder="e.g. Riya Sawant" autoCapitalize="words" />
      <Field label="Phone (WhatsApp)" value={phone} onChangeText={setPhone} placeholder="10-digit mobile number" keyboardType="phone-pad" />
      <Field label="Parent or guardian (optional)" value={guardian} onChangeText={setGuardian} placeholder="For students under 18" />
      <Chips label="Course" options={COURSES} value={course} onChange={setCourse} />
      <Chips label="Level" options={['Beginner', 'Intermediate', 'Advanced'] as const} value={level} onChange={setLevel} />
      <Field label="Monthly fee (₹)" value={fee} onChangeText={setFee} keyboardType="number-pad" />
      <Chips label="First month's fee paid today?" options={['Yes', 'Not yet'] as const} value={paidNow} onChange={setPaidNow} />

      <Section title="Weekly timings">
        {slots.length ? (
          <Group>
            {slots.map((sl) => (
              <Row key={sl.id} title={`${DAYS[sl.day]} at ${fmtTime(sl.start)}`} sub={`${sl.mins} min  ·  ${sl.mode}`} />
            ))}
          </Group>
        ) : (
          <Text style={Txt.muted}>Add one or more class timings. You can change them anytime.</Text>
        )}
        <View style={{ backgroundColor: '#fff', borderRadius: 18, padding: 14 }}>
          <SlotEditor onSave={(sl) => setSlots((x) => [...x, sl])} saveLabel={slots.length ? 'Add another timing' : 'Add this timing'} />
        </View>
      </Section>

      <Btn label="Save student" icon="checkmark-circle" kind="accent" onPress={save} />
    </Screen>
  );
}
