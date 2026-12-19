import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View } from 'react-native';
import { Empty, Group, Pill, Row, Screen, Section, Txt } from '../../components/ui';
import { DAYS_LONG, dayOf, endTime, fmtDate, fmtTime, todayISO } from '../../lib/date';
import { attendanceStats } from '../../lib/logic';
import { useMe, useStore } from '../../lib/store';
import { C, F, R, T } from '../../lib/theme';
import { t } from '../../lib/i18n';

export default function Timings() {
  const { state } = useStore();
  const me = useMe();
  if (!me) return null;
  const att = attendanceStats(state, me.id, 60, todayISO());
  const slots = [...me.slots].sort((a, b) => ((a.day + 6) % 7) - ((b.day + 6) % 7) || a.start.localeCompare(b.start));

  return (
    <Screen title="My classes" subtitle={`${me.course}  ·  ${me.level}`} back={false}>
      <StatusBar style="dark" />
      <Section title="Weekly timings">
        {slots.length ? (
          <Group>
            {slots.map((sl) => (
              <Row
                key={sl.id}
                title={DAYS_LONG[sl.day]}
                sub={`${fmtTime(sl.start)} – ${fmtTime(endTime(sl.start, sl.mins))}`}
                left={<View style={st.day}><Text style={st.dayText}>{DAYS_LONG[sl.day].slice(0, 2)}</Text></View>}
                right={<Pill label={sl.mode} tone={sl.mode === 'Online' ? 'paid' : 'info'} />}
              />
            ))}
          </Group>
        ) : (
          <Empty icon="time-outline" title="No timings yet" sub="Your Guru will add your class timings." />
        )}
        <Text style={Txt.muted}>Need to change a timing? Message your Guru from the Guru tab.</Text>
      </Section>

      <Section title="Attendance">
        <View style={st.attCard}>
          <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 8 }}>
            <Text style={st.pct}>{att.pct === null ? 'No data' : `${att.pct}%`}</Text>
            <Text style={Txt.muted}>in the last 60 days</Text>
          </View>
          <View style={st.legend}>
            <Pill label={`${att.p} present`} tone="paid" />
            <Pill label={`${att.a} absent`} tone="expired" />
            <Pill label={`${att.l} leave`} tone="due" />
          </View>
        </View>
        {att.recent.length ? (
          <Group>
            {att.recent.slice(0, 10).map((r) => (
              <Row
                key={r.date}
                title={fmtDate(r.date)}
                sub={DAYS_LONG[dayOf(r.date)]}
                right={<Pill label={t('mark.' + r.mark)} tone={r.mark === 'P' ? 'paid' : r.mark === 'A' ? 'expired' : 'due'} />}
              />
            ))}
          </Group>
        ) : null}
      </Section>
    </Screen>
  );
}

const st = StyleSheet.create({
  day: { width: 38, height: 38, borderRadius: 12, backgroundColor: '#ECE8F7', alignItems: 'center', justifyContent: 'center' },
  dayText: { fontFamily: F.bold, color: C.night2, fontSize: T.small },
  attCard: { backgroundColor: C.card, borderRadius: R.card, padding: 16, gap: 10, borderWidth: StyleSheet.hairlineWidth, borderColor: C.line },
  pct: { fontFamily: F.display, fontSize: 38, color: C.ink },
  legend: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
});
