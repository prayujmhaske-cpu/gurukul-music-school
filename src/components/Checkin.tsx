import { Ionicons } from '@expo/vector-icons';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useMemo, useState } from 'react';
import { Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { activeCheckin, codeAt, codeFromQr, codeMatches, expected, newSecret, qrValue, secondsLeft, WINDOW } from '../lib/checkin';
import { fmtTime, todayISO } from '../lib/date';
import { firstName } from '../lib/logic';
import { useMe, useStore } from '../lib/store';
import { C, F, R, T } from '../lib/theme';
import type { State } from '../lib/types';
import { Avatar, Btn, Chips, confirm, tap, Txt } from './ui';

function useNow(ms = 1000) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), ms);
    return () => clearInterval(id);
  }, [ms]);
  return now;
}

const markPresent = (s: State, studentId: string, time: number): State => {
  const c = s.checkin;
  if (!c) return s;
  return {
    ...s,
    attendance: { ...s.attendance, [c.date]: { ...(s.attendance[c.date] ?? {}), [studentId]: 'P' } },
    checkin: { ...c, checkedIn: { ...c.checkedIn, [studentId]: time } },
  };
};

/* ---------------- Guru side ---------------- */

/** Card on the Attendance screen: start a code check-in, or reopen the live one. */
export function GuruCheckinPanel({ date }: { date: string }) {
  const { state, update } = useStore();
  const now = useNow(5000);
  const live = activeCheckin(state, now);
  const [open, setOpen] = useState(false);
  const [batch, setBatch] = useState('all');
  const mins = state.settings.checkinMins ?? 10;
  const items = useMemo(() => expected(state, { date, batch: 'all' }), [state, date]);
  const batches = useMemo(() => Array.from(new Set(items.map((x) => x.slot.start))), [items]);

  if (date !== todayISO() || !items.length) return null;

  const start = () => {
    tap();
    const t0 = Date.now();
    update((s) => ({ ...s, checkin: { date, secret: newSecret(), startedAt: t0, endsAt: t0 + mins * 60_000, batch, checkedIn: {} } }));
    setOpen(true);
  };

  return (
    <LinearGradient colors={[C.night, C.night2]} style={st.panel}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <View style={st.panelIcon}>
          <Ionicons name="qr-code" size={22} color={C.night} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={st.panelTitle}>{live ? 'Code check-in is open' : 'Big class? Let students check in'}</Text>
          <Text style={st.panelSub}>
            {live
              ? `${Object.keys(live.checkedIn).length} of ${expected(state, live).length} checked in · closes in ${Math.max(1, Math.ceil((live.endsAt - now) / 60000))} min`
              : 'Show a code or QR. Students enter or scan it in their app and are marked present.'}
          </Text>
        </View>
      </View>
      {live ? (
        <Btn label="Show code" icon="expand" kind="accent" onPress={() => setOpen(true)} />
      ) : (
        <>
          {batches.length > 1 ? (
            <Chips
              options={['all', ...batches]}
              value={batch}
              onChange={setBatch}
              render={(b) => (b === 'all' ? `All today (${items.length})` : `${fmtTime(b)} (${items.filter((x) => x.slot.start === b).length})`)}
            />
          ) : null}
          <Btn label={`Start check-in · ${mins} min`} icon="play" kind="accent" onPress={start} />
        </>
      )}
      <CheckinLive visible={open} onClose={() => setOpen(false)} />
    </LinearGradient>
  );
}

/** Full-screen code + QR for the class to see, with a live list of who has checked in. */
function CheckinLive({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const { state, update } = useStore();
  const insets = useSafeAreaInsets();
  const now = useNow(500);
  const c = state.checkin;
  if (!c) return null;
  const live = now < c.endsAt;
  const code = codeAt(c.secret, now);
  const exp = expected(state, c);
  const inIds = Object.keys(c.checkedIn);
  const waiting = exp.filter((x) => !c.checkedIn[x.student.id]);
  const frac = (now % WINDOW) / WINDOW;

  const end = (markRestAbsent: boolean) => {
    tap();
    update((s) => {
      if (!s.checkin) return s;
      const day = { ...(s.attendance[s.checkin.date] ?? {}) };
      if (markRestAbsent) expected(s, s.checkin).forEach((x) => !day[x.student.id] && (day[x.student.id] = 'A'));
      return { ...s, attendance: { ...s.attendance, [s.checkin.date]: day }, checkin: { ...s.checkin, endsAt: Math.min(s.checkin.endsAt, Date.now()) } };
    });
    onClose();
  };

  return (
    <Modal visible={visible} animationType="fade" onRequestClose={onClose}>
      <LinearGradient colors={[C.night, '#2B2150', C.night]} style={{ flex: 1, paddingTop: insets.top + 12, paddingBottom: insets.bottom + 12 }}>
        <View style={st.liveHead}>
          <Text style={st.liveTitle}>Attendance check-in</Text>
          <Pressable onPress={onClose} hitSlop={12} accessibilityRole="button" accessibilityLabel="Close">
            <Ionicons name="close" size={28} color={C.white} />
          </Pressable>
        </View>
        <ScrollView contentContainerStyle={{ alignItems: 'center', gap: 18, padding: 20 }}>
          {live ? (
            <>
              <Text style={st.liveHint}>Open the Gurukul app → Home → enter this code, or scan the QR</Text>
              <Text style={st.code} accessibilityLabel={`Code ${code.split('').join(' ')}`}>
                {code}
              </Text>
              <View style={st.bar}>
                <View style={[st.barFill, { width: `${(1 - frac) * 100}%` }]} />
              </View>
              <Text style={st.liveHint}>New code in {secondsLeft(now)} s</Text>
              <View style={st.qr}>
                <QRCode value={qrValue(code)} size={190} color={C.night} backgroundColor="#FFFFFF" />
              </View>
            </>
          ) : (
            <Text style={[st.code, { fontSize: 34 }]}>Check-in closed</Text>
          )}
          <Text style={st.count}>
            {inIds.length} <Text style={{ color: 'rgba(255,255,255,0.6)', fontSize: T.h3 }}>of {exp.length} checked in</Text>
          </Text>
          <View style={st.chips}>
            {exp
              .filter((x) => c.checkedIn[x.student.id])
              .sort((a, b) => c.checkedIn[b.student.id] - c.checkedIn[a.student.id])
              .map((x) => (
                <View key={x.slot.id} style={st.inChip}>
                  <Ionicons name="checkmark-circle" size={16} color={C.peacock} />
                  <Text style={st.inChipText}>{firstName(x.student.name)}</Text>
                </View>
              ))}
          </View>
          {waiting.length && live ? (
            <Text style={st.liveHint}>
              Waiting: {waiting.slice(0, 10).map((x) => firstName(x.student.name)).join(', ')}
              {waiting.length > 10 ? ` and ${waiting.length - 10} more` : ''}
            </Text>
          ) : null}
          <View style={{ width: '100%', gap: 10, maxWidth: 420 }}>
            {live ? (
              <>
                <Btn label="Close check-in" icon="stop-circle" kind="accent" onPress={() => end(false)} />
                <Btn
                  label="Close and mark the rest absent"
                  kind="ghost"
                  onPress={() => confirm('Mark the rest absent?', `${waiting.length} students who have not checked in will be marked Absent.`, () => end(true), 'Mark absent')}
                  style={{ borderColor: 'rgba(255,255,255,0.3)' }}
                />
              </>
            ) : (
              <Btn label="Done" kind="accent" onPress={onClose} />
            )}
          </View>
        </ScrollView>
      </LinearGradient>
    </Modal>
  );
}

/* ---------------- Student side ---------------- */

/** Shows on the student's Home while the Guru's check-in is open. */
export function StudentCheckinCard() {
  const { state, update } = useStore();
  const me = useMe();
  const now = useNow(1000);
  const c = activeCheckin(state, now);
  const [code, setCode] = useState('');
  const [err, setErr] = useState('');
  const [scan, setScan] = useState(false);
  if (!c || !me) return null;
  const isExpected = expected(state, c).some((x) => x.student.id === me.id);
  const done = !!c.checkedIn[me.id];
  if (!isExpected && !done) return null;

  const submit = (input: string) => {
    const latest = state.checkin;
    if (!latest || Date.now() >= latest.endsAt) return setErr('Check-in has closed. Ask your Guru to mark you.');
    if (!codeMatches(latest, input)) return setErr('That code did not match. Check the latest code on the screen.');
    tap();
    setErr('');
    update((s) => markPresent(s, me.id, Date.now()));
  };

  return (
    <View style={st.stuCard}>
      {done ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <Ionicons name="checkmark-circle" size={34} color={C.peacock} />
          <View style={{ flex: 1 }}>
            <Text style={st.stuTitle}>You're marked present</Text>
            <Text style={Txt.muted}>Checked in at {new Date(c.checkedIn[me.id]).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}</Text>
          </View>
        </View>
      ) : (
        <>
          <Text style={st.stuTitle}>Attendance is open</Text>
          <Text style={Txt.muted}>Enter the 4-digit code your Guru is showing, or scan the QR.</Text>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <TextInput
              value={code}
              onChangeText={(v) => {
                const d = v.replace(/[^0-9]/g, '').slice(0, 4);
                setCode(d);
                if (d.length === 4) submit(d);
              }}
              keyboardType="number-pad"
              placeholder="• • • •"
              placeholderTextColor={C.ink3}
              style={st.codeInput}
              accessibilityLabel="Attendance code"
              maxLength={4}
            />
            <Pressable onPress={() => { tap(); setScan(true); }} style={st.scanBtn} accessibilityRole="button" accessibilityLabel="Scan QR code">
              <Ionicons name="scan" size={24} color={C.white} />
            </Pressable>
          </View>
          {err ? <Text style={st.err}>{err}</Text> : null}
          <Text style={st.demo}>Demo only: the code on the Guru's screen right now is {codeAt(c.secret, now)}</Text>
        </>
      )}
      <Scanner
        visible={scan}
        onClose={() => setScan(false)}
        onCode={(cd) => {
          setScan(false);
          setCode(cd);
          submit(cd);
        }}
      />
    </View>
  );
}

function Scanner({ visible, onClose, onCode }: { visible: boolean; onClose: () => void; onCode: (code: string) => void }) {
  const [perm, request] = useCameraPermissions();
  const insets = useSafeAreaInsets();
  const [handled, setHandled] = useState(false);
  useEffect(() => {
    if (visible) setHandled(false);
    if (visible && perm && !perm.granted && perm.canAskAgain) request();
  }, [visible, perm, request]);

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={{ flex: 1, backgroundColor: '#000' }}>
        {perm?.granted && Platform.OS !== 'web' ? (
          <CameraView
            style={{ flex: 1 }}
            facing="back"
            barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
            onBarcodeScanned={({ data }) => {
              const cd = codeFromQr(data);
              if (cd && !handled) {
                setHandled(true);
                onCode(cd);
              }
            }}
          />
        ) : (
          <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 30, gap: 14 }}>
            <Ionicons name="camera-outline" size={44} color={C.white} />
            <Text style={[st.liveHint, { fontSize: T.body }]}>
              {Platform.OS === 'web' ? 'Scanning works in the phone app. Type the code instead.' : 'Allow camera access to scan the QR, or type the code instead.'}
            </Text>
            {Platform.OS !== 'web' && perm && !perm.granted ? <Btn label="Allow camera" kind="accent" onPress={request} /> : null}
          </View>
        )}
        <View style={[st.scanTop, { top: insets.top + 12 }]}>
          <Text style={st.liveTitle}>Scan the check-in QR</Text>
          <Pressable onPress={onClose} hitSlop={12} accessibilityRole="button" accessibilityLabel="Close">
            <Ionicons name="close" size={28} color={C.white} />
          </Pressable>
        </View>
        <View pointerEvents="none" style={st.frame} />
      </View>
    </Modal>
  );
}

const st = StyleSheet.create({
  panel: { borderRadius: R.card, padding: 16, gap: 14 },
  panelIcon: { width: 44, height: 44, borderRadius: 14, backgroundColor: C.marigold, alignItems: 'center', justifyContent: 'center' },
  panelTitle: { fontFamily: F.semi, fontSize: T.body + 1, color: C.white },
  panelSub: { fontFamily: F.body, fontSize: T.small, color: 'rgba(255,255,255,0.72)', lineHeight: T.small * 1.4 },
  liveHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20 },
  liveTitle: { fontFamily: F.display, fontSize: T.h2, color: C.white },
  liveHint: { fontFamily: F.body, fontSize: T.small + 1, color: 'rgba(255,255,255,0.75)', textAlign: 'center' },
  code: { fontFamily: F.display, fontSize: 92, color: C.marigold, letterSpacing: 14, lineHeight: 110 },
  bar: { width: 240, height: 6, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.15)', overflow: 'hidden' },
  barFill: { height: 6, backgroundColor: C.marigold },
  qr: { padding: 14, backgroundColor: '#fff', borderRadius: 20 },
  count: { fontFamily: F.bold, fontSize: 40, color: C.white },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center', maxWidth: 520 },
  inChip: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: 'rgba(255,255,255,0.1)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999 },
  inChipText: { fontFamily: F.medium, fontSize: T.small, color: C.white },
  stuCard: { backgroundColor: C.marigoldSoft, borderRadius: R.card, padding: 16, gap: 10, borderWidth: 1, borderColor: C.marigold },
  stuTitle: { fontFamily: F.semi, fontSize: T.h3, color: C.ink },
  codeInput: { flexGrow: 1, flexShrink: 1, flexBasis: 0, minWidth: 0, height: 56, borderRadius: 14, backgroundColor: C.white, borderWidth: 1, borderColor: C.line, textAlign: 'center', fontFamily: F.bold, fontSize: 26, letterSpacing: 12, color: C.ink },
  scanBtn: { width: 56, height: 56, borderRadius: 14, backgroundColor: C.night, alignItems: 'center', justifyContent: 'center' },
  err: { fontFamily: F.medium, fontSize: T.small, color: C.sindoor },
  demo: { fontFamily: F.body, fontSize: T.small, color: C.ink2, fontStyle: 'italic' },
  scanTop: { position: 'absolute', left: 20, right: 20, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  frame: { position: 'absolute', alignSelf: 'center', top: '30%', width: 240, height: 240, borderRadius: 24, borderWidth: 3, borderColor: C.marigold },
});
