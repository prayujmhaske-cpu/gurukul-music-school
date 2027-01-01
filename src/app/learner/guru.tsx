import { openLink } from '../../lib/links';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Image, StyleSheet, Text, View } from 'react-native';
import { Btn, confirm, Group, Hero, IconBadge, Row, Txt } from '../../components/ui';
import { ScrollView } from 'react-native';
import { useMe, useStore } from '../../lib/store';
import { C, F, R, T } from '../../lib/theme';
import { t } from '../../lib/i18n';
import { TappableLogo } from '../../components/LogoReveal';

export default function Guru() {
  const { state, update } = useStore();
  const me = useMe();
  const p = state.profile;
  const phone = p.phone.replace(/\D/g, '');

  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.mist }} contentContainerStyle={{ paddingBottom: 110 }}>
      <StatusBar style="light" />
      <Hero>
        <TappableLogo size={92} style={{ borderWidth: 2, borderColor: C.marigold }} />
        <Text style={[Txt.hero, { marginTop: 14 }]}>{p.name}</Text>
        <Text style={st.school}>{p.school}</Text>
        <Text style={st.title}>{p.title}</Text>
        {p.lineage ? <Text style={st.lineage}>{p.lineage}</Text> : null}
      </Hero>

      <View style={{ padding: 18, gap: 22 }}>
        {p.bio ? <Text style={[Txt.body, { fontSize: T.body + 1, lineHeight: 26 }]}>{p.bio}</Text> : null}

        {p.achievements.length ? (
          <View style={{ gap: 10 }}>
            <Text style={st.h}>{t('guru.honours')}</Text>
            <Group>
              {p.achievements.map((a, i) => (
                <Row key={i} title={a} left={<Ionicons name="star" size={18} color={C.marigold} />} />
              ))}
            </Group>
          </View>
        ) : null}

        <View style={{ gap: 10 }}>
          <Text style={st.h}>{t('guru.reach')}</Text>
          <Group>
            <Row
              title={t('guru.whatsapp')}
              sub={phone ? t('guru.whatsappSub') : t('guru.noNumber')}
              left={<IconBadge name="logo-whatsapp" tone="paid" />}
              onPress={phone ? () => openLink(`https://wa.me/91${phone.slice(-10)}?text=${encodeURIComponent(`Namaste Guruji, this is ${me?.name ?? ''}.`)}`).catch(() => {}) : undefined}
            />
            {p.instagram ? (
              <Row title={t('guru.follow', { h: p.instagram })} sub={`${p.school} on Instagram`} left={<IconBadge name="logo-instagram" tone="expired" />} onPress={() => openLink(`https://www.instagram.com/${p.instagram}`).catch(() => {})} />
            ) : null}
            <Row title={t('guru.notices')} sub={t('guru.noticesSub')} left={<IconBadge name="megaphone" />} onPress={() => router.push('/notices')} />
            <Row title={t('guru.ask')} sub={t('guru.askSub')} left={<IconBadge name="sparkles" tone="due" />} onPress={() => router.push('/assistant')} />
          </Group>
          {p.city ? <Text style={Txt.muted}>{p.school}, {p.city}</Text> : null}
        </View>

        <Btn
          kind="ghost"
          icon="log-out-outline"
          label={t('signOut')}
          onPress={() =>
            confirm('Sign out?', 'You can sign in again from the welcome screen.', () => {
              update((s) => ({ ...s, session: { role: null } }));
              router.replace('/');
            }, 'Sign out')
          }
        />
      </View>
    </ScrollView>
  );
}

const st = StyleSheet.create({
  portrait: { width: 98, height: 98, borderRadius: 49, backgroundColor: C.white, borderWidth: 2, borderColor: C.marigold, alignItems: 'center', justifyContent: 'center' },
  title: { fontFamily: F.medium, fontSize: T.h3, color: 'rgba(255,255,255,0.85)' },
  school: { fontFamily: F.semi, fontSize: T.body, color: C.marigold, marginBottom: 2 },
  lineage: { fontFamily: F.body, fontSize: T.small + 0.5, color: C.marigold, marginTop: 6 },
  h: { fontFamily: F.semi, fontSize: T.h3 + 1, color: C.ink },
});
