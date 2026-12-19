import { useState } from 'react';
import { Text, View } from 'react-native';
import { Btn, Chips, confirm, Field, IconBadge, notify, Pill, Screen, Sheet, Txt } from '../components/ui';
import { fmtDate, todayISO } from '../lib/date';
import { instrumentStatus, uid } from '../lib/logic';
import { useStore } from '../lib/store';
import { C, F, R, T } from '../lib/theme';

const KINDS = ['Tanpura', 'Harmonium', 'Tabla', 'Swarmandal', 'Sound', 'Other'] as const;
const EVERY = [30, 60, 90, 120, 180, 365] as const;

export default function Instruments() {
  const { state, update } = useStore();
  const today = todayISO();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [kind, setKind] = useState<(typeof KINDS)[number]>('Tanpura');
  const [every, setEvery] = useState<(typeof EVERY)[number]>(180);
  const [notes, setNotes] = useState('');

  const list = [...state.instruments].sort((a, b) => instrumentStatus(a, today).left - instrumentStatus(b, today).left);

  return (
    <Screen title="Instrument care" subtitle="Service reminders for every instrument">
      <Text style={Txt.muted}>Gurukul reminds you on the home screen two weeks before a service is due.</Text>
      {list.map((i) => {
        const st = instrumentStatus(i, today);
        return (
          <View key={i.id} style={{ backgroundColor: C.card, borderRadius: R.card, padding: 14, gap: 10, borderWidth: 0.5, borderColor: C.line }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <IconBadge name="musical-note" tone={st.key} />
              <View style={{ flex: 1 }}>
                <Text style={{ fontFamily: F.semi, fontSize: T.body + 0.5, color: C.ink }}>{i.name}</Text>
                <Text style={Txt.muted}>
                  Last serviced {fmtDate(i.lastService)}  ·  every {i.everyDays} days
                </Text>
              </View>
            </View>
            <Pill label={st.label} tone={st.key} />
            {i.notes ? <Text style={Txt.muted}>{i.notes}</Text> : null}
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <Btn small label="Serviced today" icon="checkmark" kind={st.key === 'paid' ? 'ghost' : 'primary'} onPress={() => update((s) => ({ ...s, instruments: s.instruments.map((x) => (x.id === i.id ? { ...x, lastService: today } : x)) }))} />
              <Btn small kind="ghost" label="Remove" onPress={() => confirm('Remove instrument?', i.name, () => update((s) => ({ ...s, instruments: s.instruments.filter((x) => x.id !== i.id) })), 'Remove')} />
            </View>
          </View>
        );
      })}
      <Btn label="Add instrument" icon="add-circle" kind="accent" onPress={() => setOpen(true)} />

      <Sheet visible={open} onClose={() => setOpen(false)} title="Add instrument">
        <Field label="Name" value={name} onChangeText={setName} placeholder="e.g. Female tanpura, 5 string" />
        <Chips label="Type" options={KINDS} value={kind} onChange={setKind} />
        <Chips label="Service every" options={EVERY} value={every} onChange={setEvery} render={(d) => (d >= 365 ? '1 year' : d >= 180 ? '6 months' : `${d} days`)} />
        <Field label="What to check" value={notes} onChangeText={setNotes} placeholder="e.g. Jawari, strings, tuning" />
        <Btn
          label="Save instrument"
          onPress={() => {
            if (!name.trim()) return notify('Name the instrument');
            update((s) => ({ ...s, instruments: [...s.instruments, { id: uid(), name: name.trim(), kind, lastService: today, everyDays: every, notes: notes.trim() }] }));
            setName('');
            setNotes('');
            setOpen(false);
          }}
        />
      </Sheet>
    </Screen>
  );
}
