import { openLink } from '../../lib/links';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View } from 'react-native';
import { TappableLogo } from '../../components/LogoReveal';
import { Btn, confirm, Group, IconBadge, Row, Screen, Txt } from '../../components/ui';
import { diffDays, todayISO } from '../../lib/date';
import { instrumentStatus } from '../../lib/logic';
import { t } from '../../lib/i18n';
import { useStore } from '../../lib/store';
import { C, F, R, T } from '../../lib/theme';

export default function More() {
  const { state, update } = useStore();
  const today = todayISO();
  const nextMeeting = state.meetings.filter((m) => m.date >= today).sort((a, b) => a.date.localeCompare(b.date))[0];
  const servicesDue = state.instruments.filter((i) => instrumentStatus(i, today).key !== 'paid').length;

  return (
    <Screen title={t('more.title')} back={false}>
      <StatusBar style="dark" />
      <View style={st.profile}>
        <TappableLogo size={58} style={{ borderWidth: 2, borderColor: C.marigold }} />
        <View style={{ flex: 1 }}>
          <Text style={st.name}>{state.profile.name}</Text>
          <Text style={Txt.muted}>{state.profile.school}</Text>
        </View>
        <Btn small kind="ghost" label="Edit" onPress={() => router.push('/profile')} />
      </View>

      <Group>
        <Row title="AI assistant" sub="Ask about fees, classes and events" left={<IconBadge name="sparkles" tone="due" />} onPress={() => router.push('/assistant')} />
        <Row title="Notices and raag of the week" sub={`${state.notices.length} posted`} left={<IconBadge name="megaphone" />} onPress={() => router.push('/notices')} />
        <Row
          title="Meetings"
          sub={nextMeeting ? `Next: ${nextMeeting.title}, ${diffDays(nextMeeting.date, today) === 0 ? 'today' : diffDays(nextMeeting.date, today) === 1 ? 'tomorrow' : `in ${diffDays(nextMeeting.date, today)} days`}` : 'Monthly, staff and parents meetings'}
          left={<IconBadge name="people" />}
          onPress={() => router.push('/meetings')}
        />
        <Row title="Instrument care" sub={servicesDue ? `${servicesDue} service${servicesDue > 1 ? 's' : ''} due` : 'All instruments in good shape'} left={<IconBadge name="construct" tone={servicesDue ? 'expired' : 'paid'} />} onPress={() => router.push('/instruments')} />
        <Row title="Attendance" sub="Mark today's classes" left={<IconBadge name="checkmark-done" tone="paid" />} onPress={() => router.push('/attendance')} />
      </Group>

      <Group>
        <Row title="See the student app" sub="Preview what your students see" left={<IconBadge name="phone-portrait-outline" tone="neutral" />} onPress={() => router.push('/learner-preview')} />
        {state.profile.instagram ? (
          <Row title={`@${state.profile.instagram}`} sub="Open your Gurukul's Instagram" left={<IconBadge name="logo-instagram" tone="expired" />} onPress={() => openLink(`https://www.instagram.com/${state.profile.instagram}`).catch(() => {})} />
        ) : null}
        <Row title={t('settings')} sub="Language, UPI ID, AI voice, demo data" left={<IconBadge name="settings-outline" tone="neutral" />} onPress={() => router.push('/settings')} />
      </Group>

      <Btn
        kind="ghost"
        icon="log-out-outline"
        label={t('signOut')}
        onPress={() =>
          confirm('Sign out?', 'You can sign in again as the Guru or a student.', () => {
            update((s) => ({ ...s, session: { role: null } }));
            router.replace('/');
          }, 'Sign out')
        }
      />
    </Screen>
  );
}

const st = StyleSheet.create({
  profile: { flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: C.card, borderRadius: R.card, padding: 16, borderWidth: StyleSheet.hairlineWidth, borderColor: C.line },
  name: { fontFamily: F.display, fontSize: T.h2 + 1, color: C.ink },
});
