import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Btn, Chips, Empty, Group, Pill, Row, Screen, Section, toneColors, Txt } from '../../components/ui';
import { fmtDate, rupees, todayISO } from '../../lib/date';
import { applyPayment, feeStatus } from '../../lib/logic';
import { payByUpi } from '../../lib/pay';
import { useMe, useStore } from '../../lib/store';
import { C, F, R, T } from '../../lib/theme';
import { t } from '../../lib/i18n';

export default function Fees() {
  const { state } = useStore();
  const me = useMe();
  const [months, setMonths] = useState<1 | 3 | 6>(1);
  if (!me) return null;
  const today = todayISO();
  const f = feeStatus(me, today);
  const tone = toneColors[f.key];
  const amount = me.monthlyFee * months;

  return (
    <Screen title={t('fees.title')} back={false}>
      <StatusBar style="dark" />
      <View style={[st.card, { backgroundColor: tone.bg, borderColor: tone.fg + '40' }]}>
        <Pill label={f.label} tone={f.key} />
        <Text style={st.amount}>{rupees(me.monthlyFee)}</Text>
        <Text style={Txt.muted}>{t('fees.perMonthPaidUp', { d: fmtDate(me.paidUntil) })}</Text>
      </View>

      <Section title={t('fees.pay')}>
        <Chips options={[1, 3, 6] as const} value={months} onChange={setMonths} render={(m) => (m > 1 ? t('months', { n: m }) : t('month1'))} />
        <View style={st.payBox}>
          <View style={{ flex: 1 }}>
            <Text style={st.payAmount}>{rupees(amount)}</Text>
            <Text style={Txt.muted}>{t('fees.covers', { d: fmtDate(applyPayment(me, months, 'UPI', today).paidUntil) })}</Text>
          </View>
          <Btn label={t('fees.payUpi')} icon="flash" kind="accent" onPress={() => payByUpi(state.profile.upi, state.profile.name, amount, `Gurukul fee ${me.name} ${months}m`)} />
        </View>
        <View style={st.note}>
          <Ionicons name="shield-checkmark-outline" size={18} color={C.ink2} />
          <Text style={[Txt.muted, { flex: 1 }]}>{t('fees.note')}</Text>
        </View>
      </Section>

      <Section title={t('fees.history')}>
        {me.payments.length ? (
          <Group>
            {me.payments.map((p) => (
              <Row key={p.id} title={rupees(p.amount)} sub={`${fmtDate(p.date)}  ·  ${p.method}  ·  ${p.months} month${p.months > 1 ? 's' : ''}`} left={<Ionicons name="receipt-outline" size={22} color={C.peacock} />} />
            ))}
          </Group>
        ) : (
          <Empty icon="receipt-outline" title="No payments yet" />
        )}
      </Section>
    </Screen>
  );
}

const st = StyleSheet.create({
  card: { borderRadius: R.card, padding: 18, gap: 6, borderWidth: 1, alignItems: 'flex-start' },
  amount: { fontFamily: F.display, fontSize: 40, color: C.ink, marginTop: 4 },
  payBox: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: C.card, borderRadius: R.card, padding: 16, borderWidth: StyleSheet.hairlineWidth, borderColor: C.line },
  payAmount: { fontFamily: F.display, fontSize: T.h1, color: C.ink },
  note: { flexDirection: 'row', gap: 8, alignItems: 'flex-start' },
});
