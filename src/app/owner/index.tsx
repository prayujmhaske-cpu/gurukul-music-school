import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Avatar, Btn, Empty, Group, Hero, IconBadge, Pill, Row, Section, tap, Txt } from '../../components/ui';
import { endTime, fmtTime, greeting, raagLine, rupees, todayISO } from '../../lib/date';
import { classesOn, collectedThisMonth, feeStatus, firstName, ownerReminders, pendingAmount } from '../../lib/logic';
import { useStore } from '../../lib/store';
import { C, F, R, T } from '../../lib/theme';
import { t } from '../../lib/i18n';
import { TappableLogo } from '../../components/LogoReveal';

export default function OwnerHome() {
  const { state } = useStore();
  const today = todayISO();
  const todays = classesOn(state, today);
  const reminders = ownerReminders(state, today);
  const marked = state.attendance[today] ?? {};
  const markedCount = todays.filter((c) => marked[c.student.id]).length;
  const unpaid = state.students.filter((s) => feeStatus(s, today).key !== 'paid').length;

  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.mist }} contentContainerStyle={{ paddingBottom: 110 }} showsVerticalScrollIndicator={false}>
      <StatusBar style="light" />
      <Hero>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <View style={{ flex: 1, paddingRight: 70 }}>
            <Text style={st.greet}>{greeting()}</Text>
            <Text style={Txt.hero}>{firstName(state.profile.name)} ji</Text>
            <Text style={st.raag}>{raagLine()}</Text>
          </View>
          <TappableLogo size={50} />
        </View>

        <View style={st.stats}>
          <Stat value={String(todays.length)} label={todays.length === 1 ? t('home.classToday') : t('home.classesToday')} onPress={() => router.push('/owner/schedule')} />
          <View style={st.statDiv} />
          <Stat value={rupees(collectedThisMonth(state, today))} label={t('home.collected')} onPress={() => router.push('/owner/students')} />
          <View style={st.statDiv} />
          <Stat value={String(unpaid)} label={t('home.pending', { amt: rupees(pendingAmount(state, today)) })} onPress={() => router.push('/owner/students?filter=due')} warn={unpaid > 0} />
        </View>
      </Hero>

      <View style={{ padding: 18, gap: 24 }}>
        <Section title={t('home.todaysClasses')} action={todays.length ? t('home.fullTimetable') : undefined} onAction={() => router.push('/owner/schedule')}>
          {todays.length ? (
            <>
              <Group>
                {todays.map(({ student, slot }) => {
                  const m = marked[student.id];
                  return (
                    <Row
                      key={slot.id}
                      title={student.name}
                      sub={`${fmtTime(slot.start)} – ${fmtTime(endTime(slot.start, slot.mins))}  ·  ${slot.mode}`}
                      left={<Avatar name={student.name} color={student.color} />}
                      right={m ? <Pill label={t('mark.' + m)} tone={m === 'P' ? 'paid' : m === 'A' ? 'expired' : 'due'} /> : undefined}
                      onPress={() => router.push(`/student/${student.id}`)}
                    />
                  );
                })}
              </Group>
              <Btn
                label={markedCount === todays.length ? t('home.attendanceDone') : t('home.takeAttendance', { a: markedCount, b: todays.length })}
                icon="checkmark-done"
                kind={markedCount === todays.length ? 'ghost' : 'primary'}
                onPress={() => router.push('/attendance')}
              />
            </>
          ) : (
            <Empty icon="sunny-outline" title={t('home.noClasses')} sub={t('home.noClassesSub')} action={t('home.openTimetable')} onAction={() => router.push('/owner/schedule')} />
          )}
        </Section>

        <Section title={t('home.attention')}>
          {reminders.length ? (
            <Group>
              {reminders.map((r) => (
                <Row
                  key={r.id}
                  title={r.title}
                  sub={r.sub}
                  left={<IconBadge name={r.icon as keyof typeof Ionicons.glyphMap} tone={r.tone} />}
                  onPress={r.href ? () => router.push(r.href as never) : undefined}
                />
              ))}
            </Group>
          ) : (
            <Empty icon="checkmark-circle-outline" title={t('home.caughtUp')} sub={t('home.caughtUpSub')} />
          )}
        </Section>

        <Section title={t('home.quick')}>
          <View style={st.grid}>
            <Quick icon="person-add" label={t('home.addStudent')} onPress={() => router.push('/add-student')} />
            <Quick icon="megaphone" label={t('home.postNotice')} onPress={() => router.push('/notices')} />
            <Quick icon="people-circle" label={t('home.meetings')} onPress={() => router.push('/meetings')} />
            <Quick icon="construct" label={t('home.instruments')} onPress={() => router.push('/instruments')} />
          </View>
        </Section>
      </View>
    </ScrollView>
  );
}

function Stat({ value, label, onPress, warn }: { value: string; label: string; onPress: () => void; warn?: boolean }) {
  return (
    <Pressable onPress={() => { tap(); onPress(); }} style={{ flex: 1, gap: 2 }} accessibilityRole="button">
      <Text style={[st.statValue, warn && { color: C.marigold }]} numberOfLines={1} adjustsFontSizeToFit>
        {value}
      </Text>
      <Text style={st.statLabel} numberOfLines={2}>
        {label}
      </Text>
    </Pressable>
  );
}

function Quick({ icon, label, onPress }: { icon: keyof typeof Ionicons.glyphMap; label: string; onPress: () => void }) {
  return (
    <Pressable onPress={() => { tap(); onPress(); }} style={({ pressed }) => [st.quick, pressed && { opacity: 0.8 }]} accessibilityRole="button">
      <Ionicons name={icon} size={22} color={C.night2} />
      <Text style={st.quickText}>{label}</Text>
    </Pressable>
  );
}

const st = StyleSheet.create({
  greet: { fontFamily: F.medium, fontSize: T.body, color: 'rgba(255,255,255,0.75)' },
  raag: { fontFamily: F.body, fontSize: T.small + 0.5, color: C.marigold, marginTop: 4 },
  logoBadge: { width: 54, height: 54, borderRadius: 27, backgroundColor: C.white, alignItems: 'center', justifyContent: 'center' },
  stats: { flexDirection: 'row', marginTop: 22, backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: R.card, padding: 14, gap: 12, borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)' },
  statDiv: { width: 1, backgroundColor: 'rgba(255,255,255,0.15)' },
  statValue: { fontFamily: F.bold, fontSize: T.h2, color: C.white },
  statLabel: { fontFamily: F.body, fontSize: T.tiny, color: 'rgba(255,255,255,0.7)', lineHeight: 14 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  quick: { flexGrow: 1, flexBasis: '45%', backgroundColor: C.card, borderRadius: R.row, padding: 14, gap: 8, borderWidth: StyleSheet.hairlineWidth, borderColor: C.line },
  quickText: { fontFamily: F.semi, fontSize: T.body, color: C.ink },
});
