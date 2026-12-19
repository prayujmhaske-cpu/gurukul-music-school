import { router } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';
import { Btn, Chips, confirm, Field, notify, Screen, Section, Txt } from '../components/ui';
import { LANGS, t, type Lang } from '../lib/i18n';
import { dayOf, addMonths, todayISO } from '../lib/date';
import { uid } from '../lib/logic';
import { useStore } from '../lib/store';
import type { Student } from '../lib/types';
import { C, R } from '../lib/theme';

export default function SettingsScreen() {
  const { state, update, reset, cloud } = useStore();
  const [upi, setUpi] = useState(state.profile.upi);
  const [aiUrl, setAiUrl] = useState(state.settings.aiUrl);

  return (
    <Screen title={t('settings')}>
      <Section title={t('language')}>
        <Chips
          options={LANGS.map((l) => l.key)}
          value={(state.settings.lang ?? 'en') as Lang}
          onChange={(lang) => update((s) => ({ ...s, settings: { ...s.settings, lang } }))}
          render={(k) => LANGS.find((l) => l.key === k)!.label}
        />
      </Section>
      <Section title="Logo sound">
        <Chips
          options={['On', 'Off'] as const}
          value={state.settings.sound === false ? 'Off' : 'On'}
          onChange={(v) => update((s) => ({ ...s, settings: { ...s.settings, sound: v === 'On' } }))}
          render={(v) => (v === 'On' ? 'Play sitar when the logo opens' : 'Silent')}
        />
      </Section>
      <Section title="AI voice">
        <Chips
          options={['On', 'Off'] as const}
          value={state.settings.speak === false ? 'Off' : 'On'}
          onChange={(v) => update((s) => ({ ...s, settings: { ...s.settings, speak: v === 'On' } }))}
          render={(v) => (v === 'On' ? 'Assistant speaks replies' : 'Silent')}
        />
      </Section>
      <Section title="Cloud sync">
        <View style={{ backgroundColor: C.card, borderRadius: R.card, padding: 14, gap: 6 }}>
          <Text style={[Txt.body, { fontWeight: '600' }]}>
            {cloud === 'live' ? '● Live: changes appear on every phone' : cloud === 'connecting' ? '● Connecting…' : cloud === 'error' ? '● Could not reach the cloud' : '● Off: data stays on this phone'}
          </Text>
          <Text style={Txt.muted}>
            {cloud === 'off'
              ? 'Add the Supabase keys to the .env file to share data between the Guru and students.'
              : cloud === 'error'
              ? 'Check the internet connection and the Supabase setup. Changes are kept on this phone meanwhile.'
              : 'Fees, attendance, timings, events and check-ins are shared between all phones.'}
          </Text>
        </View>
      </Section>
      <Section title="Attendance check-in">
        <Chips
          options={[5, 10, 15, 30]}
          value={state.settings.checkinMins ?? 10}
          onChange={(checkinMins) => update((s) => ({ ...s, settings: { ...s.settings, checkinMins } }))}
          render={(m) => `${m} min`}
        />
        <Text style={Txt.muted}>How long the code check-in stays open. The code itself changes every 30 seconds, so it can't be shared on WhatsApp.</Text>
      </Section>
      <Section title="Fee reminders">
        <Chips
          options={[1, 3, 7]}
          value={state.settings.feeReminderDays ?? 3}
          onChange={(feeReminderDays) => update((s) => ({ ...s, settings: { ...s.settings, feeReminderDays } }))}
          render={(d) => (d === 1 ? '1 day before' : `${d} days before`)}
        />
        <Text style={Txt.muted}>When students get a reminder before their fees are due.</Text>
      </Section>
      <Section title="Notifications">
        <View style={{ backgroundColor: C.card, borderRadius: R.card, padding: 14, gap: 12 }}>
          {([
            ['classes', 'Class reminders, 1 hour before'],
            ['fees', 'Fee due and payment received'],
            ['events', 'New events and meetings'],
            ['riyaz', 'Daily riyaz nudge for students'],
          ] as const).map(([k, label]) => (
            <Chips
              key={k}
              label={label}
              options={['On', 'Off'] as const}
              value={state.settings.notify?.[k] === false ? 'Off' : 'On'}
              onChange={(v) => update((s) => ({ ...s, settings: { ...s.settings, notify: { ...s.settings.notify, [k]: v === 'On' } } }))}
            />
          ))}
          <Text style={Txt.muted}>Phone notifications start working in the App Store and Play Store version.</Text>
        </View>
      </Section>
      <Section title="Payments">
        <Field
          label="Your UPI ID"
          value={upi}
          onChangeText={setUpi}
          placeholder="name@bank"
          autoCapitalize="none"
          hint="Students tap Pay and their UPI app (GPay, PhonePe, Paytm) opens with the amount filled in. Money comes straight to you."
        />
      </Section>

      <Section title="AI assistant">
        <Field
          label="n8n chat link (optional)"
          value={aiUrl}
          onChangeText={setAiUrl}
          placeholder="http://192.168.1.5:5678/webhook/…/chat"
          autoCapitalize="none"
          hint="Leave empty and the assistant still answers from Gurukul's own data. Add your n8n chat link for full AI answers."
        />
      </Section>

      <Btn
        label="Save settings"
        icon="checkmark"
        onPress={() => {
          update((s) => ({ ...s, profile: { ...s.profile, upi: upi.trim() }, settings: { ...s.settings, aiUrl: aiUrl.trim() } }));
          notify('Settings saved');
        }}
      />

      <Section title="Demo data">
        <View style={{ backgroundColor: C.card, borderRadius: R.card, padding: 14, gap: 10 }}>
          <Text style={Txt.muted}>
            The students, events and payments you see now are sample data so you can try every feature. Everything is saved on this phone only.
          </Text>
          <Btn
            kind="ghost"
            icon="people"
            label="Add a 40-student group batch"
            onPress={() => {
              const first = ['Aditi', 'Rahul', 'Sneha', 'Om', 'Pooja', 'Yash', 'Gauri', 'Siddharth', 'Kavya', 'Pranav', 'Mrunal', 'Tejas', 'Isha', 'Varad', 'Sakshi', 'Atharva', 'Rutuja', 'Kunal', 'Neha', 'Sahil'];
              const last = ['Patil', 'Joshi', 'Kulkarni', 'Deshmukh', 'Shinde', 'Pawar', 'Gokhale', 'Jadhav'];
              const today = todayISO();
              const batch: Student[] = Array.from({ length: 40 }, (_, i) => ({
                id: uid(),
                name: `${first[i % first.length]} ${last[(i * 3) % last.length]}`,
                phone: `98${String(20000000 + i * 7919).slice(0, 8)}`,
                course: 'Group Batch',
                level: 'Beginner',
                joined: today,
                monthlyFee: 800,
                paidUntil: addMonths(today, 1),
                slots: [{ id: uid(), day: dayOf(today), start: '19:00', mins: 60, mode: 'Studio' }],
                payments: [],
                riyaz: {},
                color: ['#7A4FB5', '#0E7C7B', '#C7801A', '#C23B3B', '#3B6FB6'][i % 5],
              }));
              update((s) => ({ ...s, students: [...s.students, ...batch] }));
              notify('Added 40 students to a 7:00 PM group batch today. Try Attendance now.');
            }}
          />
          <Btn
            kind="danger"
            label="Reset to sample data"
            onPress={() =>
              confirm('Reset all data?', 'Your changes will be replaced with the sample students and events.', () => {
                reset();
                router.back();
              }, 'Reset')
            }
          />
        </View>
      </Section>
    </Screen>
  );
}
