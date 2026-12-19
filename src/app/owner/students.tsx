import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Avatar, Empty, Group, Pill, Row, Screen, tap } from '../../components/ui';
import { rupees, todayISO } from '../../lib/date';
import { feeStatus, FeeKey } from '../../lib/logic';
import { useStore } from '../../lib/store';
import { C, F, R, T } from '../../lib/theme';
import { t } from '../../lib/i18n';

type Filter = 'all' | FeeKey;
const FILTERS: Filter[] = ['all', 'paid', 'due', 'expired'];

export default function Students() {
  const { state } = useStore();
  const params = useLocalSearchParams<{ filter?: string }>();
  const [filter, setFilter] = useState<Filter>('all');
  const [q, setQ] = useState('');
  const today = todayISO();

  useEffect(() => {
    if (params.filter === 'due' || params.filter === 'expired' || params.filter === 'paid') setFilter(params.filter);
  }, [params.filter]);

  const withStatus = useMemo(() => state.students.map((s) => ({ s, f: feeStatus(s, today) })), [state.students, today]);
  const counts = useMemo(() => {
    const c: Record<Filter, number> = { all: withStatus.length, paid: 0, due: 0, expired: 0 };
    withStatus.forEach(({ f }) => c[f.key]++);
    return c;
  }, [withStatus]);

  const order: Record<FeeKey, number> = { expired: 0, due: 1, paid: 2 };
  const list = withStatus
    .filter(({ f }) => filter === 'all' || f.key === filter)
    .filter(({ s }) => !q.trim() || (s.name + ' ' + s.course).toLowerCase().includes(q.trim().toLowerCase()))
    .sort((a, b) => order[a.f.key] - order[b.f.key] || a.f.daysLeft - b.f.daysLeft);

  return (
    <Screen
      title={t('tab.students')}
      subtitle={t('students.sub', { n: state.students.length })}
      back={false}
      right={
        <Pressable onPress={() => router.push('/add-student')} style={st.add} accessibilityRole="button" accessibilityLabel="Add student">
          <Ionicons name="add" size={24} color={C.white} />
        </Pressable>
      }
    >
      <StatusBar style="dark" />
      <View style={st.search}>
        <Ionicons name="search" size={18} color={C.ink3} />
        <TextInput value={q} onChangeText={setQ} placeholder={t('students.search')} placeholderTextColor={C.ink3} style={st.searchInput} />
      </View>

      <View style={st.seg}>
        {FILTERS.map((key) => {
          const f = { key, label: t('filter.' + key) };
          const on = filter === f.key;
          return (
            <Pressable key={f.key} onPress={() => { tap(); setFilter(f.key); }} style={[st.segItem, on && st.segOn]} accessibilityRole="button" accessibilityState={{ selected: on }}>
              <Text style={[st.segText, on && { color: C.white }]} numberOfLines={1}>
                {f.label} {counts[f.key]}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {list.length ? (
        <Group>
          {list.map(({ s, f }) => (
            <Row
              key={s.id}
              title={s.name}
              sub={`${s.course}  ·  ${rupees(s.monthlyFee)}${t('perMonth')}`}
              left={<Avatar name={s.name} color={s.color} />}
              right={<Pill label={f.label} tone={f.key} />}
              chevron={false}
              onPress={() => router.push(`/student/${s.id}`)}
            />
          ))}
        </Group>
      ) : (
        <Empty icon="people-outline" title={q ? 'No match' : 'Nobody here'} sub={q ? 'Try another name.' : 'No students in this list right now.'} />
      )}
    </Screen>
  );
}

const st = StyleSheet.create({
  add: { width: 40, height: 40, borderRadius: 13, backgroundColor: C.night, alignItems: 'center', justifyContent: 'center' },
  search: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: C.card, borderRadius: R.row, paddingHorizontal: 14, borderWidth: 1, borderColor: C.line },
  searchInput: { flex: 1, paddingVertical: 12, fontFamily: F.body, fontSize: T.body, color: C.ink },
  seg: { flexDirection: 'row', gap: 6, marginTop: -8 },
  segItem: { flex: 1, paddingVertical: 8, borderRadius: R.pill, backgroundColor: C.card, alignItems: 'center', borderWidth: 1, borderColor: C.line },
  segOn: { backgroundColor: C.night, borderColor: C.night },
  segText: { fontFamily: F.semi, fontSize: T.tiny + 0.5, color: C.ink },
});
