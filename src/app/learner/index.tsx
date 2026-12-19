import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { EventCard } from '../../components/EventCard';
import { StudentCheckinCard } from '../../components/Checkin';
import { Btn, Hero, Pill, Section, tap, toneColors, Txt } from '../../components/ui';
import { DAYS, dayOf, endTime, fmtTime, greeting, raagLine, relDay, rupees, todayISO } from '../../lib/date';
import { feeStatus, firstName, nextClass, riyazWeek } from '../../lib/logic';
import { payByUpi } from '../../lib/pay';
import { useMe, useStore } from '../../lib/store';
import { C, F, R, T } from '../../lib/theme';
import { t } from '../../lib/i18n';
import { TappableLogo } from '../../components/LogoReveal';

const ADD = [10, 15, 30] as const;

export default function LearnerHome() {
  const { state, update } = useStore();
  const me = useMe();
  if (!me) return null;
  const today = todayISO();
  const nc = nextClass(me);
  const fee = feeStatus(me, today);
  const rz = riyazWeek(me, today);
  const todayMins = me.riyaz[today] || 0;
  const max = Math.max(30, ...rz.days.map((d) => d.mins));
  const notice = [...state.notices].sort((a, b) => b.date.localeCompare(a.date))[0];
  const nextEvent = state.events.filter((e) => e.date >= today).sort((a, b) => a.date.localeCompare(b.date))[0];

  const logRiyaz = (m: number) => {
    tap();
    update((s) => ({ ...s, students: s.students.map((x) => (x.id === me.id ? { ...x, riyaz: { ...x.riyaz, [today]: (x.riyaz[today] || 0) + m } } : x)) }));
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.mist }} contentContainerStyle={{ paddingBottom: 110 }} showsVerticalScrollIndicator={false}>
      <StatusBar style="light" />
      <Hero>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <View style={{ flex: 1, paddingRight: 70 }}>
            <Text style={st.greet}>{greeting()}</Text>
            <Text style={Txt.hero}>{firstName(me.name)}</Text>
            <Text style={st.raag}>{raagLine()}</Text>
          </View>
          <TappableLogo size={50} />
        </View>

        <View style={st.next}>
          <Text style={st.nextLabel}>{t('sh.next')}</Text>
          {nc ? (
            <>
              <Text style={st.nextWhen}>
                {relDay(nc.date, today) === 'Today' || relDay(nc.date, today) === 'Tomorrow' ? relDay(nc.date, today) : DAYS[dayOf(nc.date)]}, {fmtTime(nc.slot.start)}
              </Text>
              <Text style={st.nextSub}>
                {nc.slot.mins} min  ·  {nc.slot.mode === 'Online' ? t('sh.online') : t('sh.studio')}  ·  {fmtTime(nc.slot.start)} – {fmtTime(endTime(nc.slot.start, nc.slot.mins))}
              </Text>
            </>
          ) : (
            <Text style={st.nextSub}>{t('sh.noTimings')}</Text>
          )}
        </View>
      </Hero>

      <View style={{ padding: 18, gap: 24 }}>
        <StudentCheckinCard />
        <Pressable onPress={() => router.push('/learner/fees')} style={[st.fee, { backgroundColor: toneColors[fee.key].bg }]} accessibilityRole="button">
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={st.feeTitle}>{t('sh.monthlyFee', { amt: rupees(me.monthlyFee) })}</Text>
            <Pill label={fee.label} tone={fee.key} />
          </View>
          {fee.key !== 'paid' ? (
            <Btn small kind="primary" label={t('sh.payNow')} icon="flash" onPress={() => payByUpi(state.profile.upi, state.profile.name, me.monthlyFee, `Gurukul fee ${me.name}`)} />
          ) : (
            <Ionicons name="checkmark-circle" size={28} color={C.peacock} />
          )}
        </Pressable>

        <Section title={t('sh.riyaz')}>
          <View style={st.riyaz}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' }}>
              <View>
                <Text style={st.riyazBig}>{todayMins} min</Text>
                <Text style={Txt.muted}>{t('sh.practisedToday')}</Text>
              </View>
              <View style={{ alignItems: 'flex-end' }}>
                <Text style={st.streak}>{t('sh.streak', { n: rz.streak })}</Text>
                <Text style={Txt.muted}>{t('sh.week', { n: rz.total })}</Text>
              </View>
            </View>
            <View style={st.bars} accessibilityLabel="Riyaz minutes, last 7 days">
              {rz.days.map((d) => (
                <View key={d.date} style={{ flex: 1, alignItems: 'center', gap: 4 }}>
                  <View style={st.barTrack}>
                    <View style={[st.barFill, { height: `${(d.mins / max) * 100}%`, backgroundColor: d.date === today ? C.marigold : C.night3 }]} />
                  </View>
                  <Text style={[st.barDay, d.date === today && { color: C.ink, fontFamily: F.bold }]}>{DAYS[dayOf(d.date)].slice(0, 1)}</Text>
                </View>
              ))}
            </View>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              {ADD.map((m) => (
                <Btn key={m} small kind="ghost" label={`+${m} min`} onPress={() => logRiyaz(m)} style={{ flex: 1 }} />
              ))}
            </View>
          </View>
        </Section>

        {notice ? (
          <Section title={notice.kind === 'Raag' ? t('sh.raag') : t('sh.fromGuru')} action={t('sh.allNotices')} onAction={() => router.push('/notices')}>
            <View style={[st.notice, notice.kind === 'Raag' && { backgroundColor: C.night }]}>
              <Text style={[st.noticeTitle, notice.kind === 'Raag' && { color: C.white }]}>{notice.title}</Text>
              <Text style={[Txt.body, notice.kind === 'Raag' && { color: 'rgba(255,255,255,0.88)' }]}>{notice.body}</Text>
            </View>
          </Section>
        ) : null}

        {nextEvent ? (
          <Section title={t('sh.comingUp')} action={t('sh.allEvents')} onAction={() => router.push('/learner/events')}>
            <EventCard e={nextEvent} onPress={() => router.push(`/event/${nextEvent.id}`)} badge={nextEvent.bookings.some((b) => b.studentId === me.id) ? t('sh.booked') : undefined} />
          </Section>
        ) : null}
      </View>
    </ScrollView>
  );
}

const st = StyleSheet.create({
  greet: { fontFamily: F.medium, fontSize: T.body, color: 'rgba(255,255,255,0.75)' },
  raag: { fontFamily: F.body, fontSize: T.small + 0.5, color: C.marigold, marginTop: 4 },
  logoBadge: { width: 54, height: 54, borderRadius: 27, backgroundColor: C.white, alignItems: 'center', justifyContent: 'center' },
  next: { marginTop: 20, backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: R.card, padding: 16, borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)', gap: 2 },
  nextLabel: { fontFamily: F.medium, fontSize: T.small, color: 'rgba(255,255,255,0.7)' },
  nextWhen: { fontFamily: F.display, fontSize: T.h1, color: C.white },
  nextSub: { fontFamily: F.body, fontSize: T.small, color: 'rgba(255,255,255,0.8)' },
  fee: { flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: R.card, padding: 16 },
  feeTitle: { fontFamily: F.semi, fontSize: T.body + 0.5, color: C.ink, marginBottom: 4 },
  riyaz: { backgroundColor: C.card, borderRadius: R.card, padding: 16, gap: 16, borderWidth: StyleSheet.hairlineWidth, borderColor: C.line },
  riyazBig: { fontFamily: F.display, fontSize: T.h1 + 3, color: C.ink },
  streak: { fontFamily: F.bold, fontSize: T.h3, color: C.marigoldDeep },
  bars: { flexDirection: 'row', gap: 8, height: 96 },
  barTrack: { flex: 1, width: '100%', maxWidth: 26, backgroundColor: C.mist, borderRadius: 8, justifyContent: 'flex-end', overflow: 'hidden' },
  barFill: { width: '100%', borderRadius: 8 },
  barDay: { fontFamily: F.semi, fontSize: T.tiny, color: C.ink3 },
  notice: { backgroundColor: C.card, borderRadius: R.card, padding: 16, gap: 6, borderWidth: StyleSheet.hairlineWidth, borderColor: C.line },
  noticeTitle: { fontFamily: F.semi, fontSize: T.h3 + 1, color: C.ink },
});
