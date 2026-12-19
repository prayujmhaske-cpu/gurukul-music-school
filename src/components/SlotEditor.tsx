import { useState } from 'react';
import { Text, View } from 'react-native';
import { DAYS, endTime, fmtTime } from '../lib/date';
import { uid } from '../lib/logic';
import type { Mode, Slot } from '../lib/types';
import { Btn, Chips, Txt } from './ui';

const HOURS = [6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21];
const MINUTES = [0, 15, 30, 45];
const DURATIONS = [30, 45, 60, 75, 90, 120];
const pad = (n: number) => String(n).padStart(2, '0');
const hourLabel = (h: number) => `${h % 12 === 0 ? 12 : h % 12} ${h < 12 ? 'AM' : 'PM'}`;

/** Pick a weekly class slot: day, start time, length, studio or online. Pass `initial` to edit one. */
export function SlotEditor({
  onSave,
  saveLabel = 'Add this timing',
  initial,
  defaultDay = 1,
}: {
  onSave: (slot: Slot) => void;
  saveLabel?: string;
  initial?: Slot;
  defaultDay?: number;
}) {
  const [h0, m0] = (initial?.start ?? '17:00').split(':').map(Number);
  const [day, setDay] = useState(initial?.day ?? defaultDay);
  const [hour, setHour] = useState(h0);
  const [minute, setMinute] = useState(m0);
  const [mins, setMins] = useState(initial?.mins ?? 60);
  const [mode, setMode] = useState<Mode>(initial?.mode ?? 'Studio');
  const hours = HOURS.includes(h0) ? HOURS : [...HOURS, h0].sort((a, b) => a - b);
  const minutes = MINUTES.includes(m0) ? MINUTES : [...MINUTES, m0].sort((a, b) => a - b);
  const durations = DURATIONS.includes(mins) ? DURATIONS : [...DURATIONS, mins].sort((a, b) => a - b);
  const start = `${pad(hour)}:${pad(minute)}`;
  return (
    <View style={{ gap: 14 }}>
      <Chips label="Day" options={[1, 2, 3, 4, 5, 6, 0]} value={day} onChange={setDay} render={(d) => DAYS[d]} />
      <Chips label="Hour" options={hours} value={hour} onChange={setHour} render={hourLabel} />
      <Chips label="Minutes" options={minutes} value={minute} onChange={setMinute} render={(m) => `:${pad(m)}`} />
      <Chips label="Length" options={durations} value={mins} onChange={setMins} render={(m) => (m < 60 ? `${m} min` : m % 60 ? `${Math.floor(m / 60)} hr ${m % 60} min` : `${m / 60} hr`)} />
      <Chips label="Where" options={['Studio', 'Online'] as const} value={mode} onChange={setMode} />
      <Text style={Txt.muted}>
        Every {DAYS[day]}, {fmtTime(start)} to {fmtTime(endTime(start, mins))}, {mode.toLowerCase()}.
      </Text>
      <Btn label={saveLabel} icon={initial ? 'checkmark-circle' : 'add-circle'} onPress={() => onSave({ id: initial?.id ?? uid(), day, start, mins, mode })} />
    </View>
  );
}
