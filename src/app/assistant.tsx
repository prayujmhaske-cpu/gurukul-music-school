import { Ionicons } from '@expo/vector-icons';
import * as Speech from 'expo-speech';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FloatingNotes } from '../components/Music';
import { Btn, Screen, tap } from '../components/ui';
import { localAnswer, remoteAnswer, suggestions } from '../lib/assistant';
import { Action, ownerCommandExamples, parseCommand, studentCommandExamples } from '../lib/commands';
import { getLang, t } from '../lib/i18n';
import { uid } from '../lib/logic';
import { useStore } from '../lib/store';
import { C, F, R, T } from '../lib/theme';

type Msg = { id: string; from: 'me' | 'bot'; text: string; action?: Action; state?: 'pending' | 'done' | 'cancelled' };

const voiceLang = () => (getLang() === 'mr' ? 'mr-IN' : getLang() === 'hi' ? 'hi-IN' : 'en-IN');

export default function Assistant() {
  const { state, update } = useStore();
  const insets = useSafeAreaInsets();
  const owner = state.session.role === 'owner';
  const session = useRef(uid()).current;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const scroll = useRef<any>(null);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const speakOn = state.settings.speak !== false;
  const [msgs, setMsgs] = useState<Msg[]>([
    {
      id: 'hello',
      from: 'bot',
      text: owner
        ? 'Namaste! Ask me anything, or just tell me what to do. I can mark attendance, record fees, send reminders, schedule meetings, post notices and more. I always check with you before changing anything.'
        : 'Namaste! Ask about your classes and fees, or tell me to log riyaz, book an event seat, or pay fees.',
    },
  ]);

  useEffect(() => () => void Speech.stop(), []);

  const say = (s: string) => {
    if (!speakOn) return;
    Speech.stop();
    Speech.speak(s.replace(/[✅✨🎤"]/g, ''), { language: voiceLang(), rate: 0.98 });
  };

  const push = (m: Omit<Msg, 'id'>) => {
    setMsgs((x) => [...x, { id: uid(), ...m }]);
    setTimeout(() => scroll.current?.scrollToEnd({ animated: true }), 60);
  };

  const send = async (q: string) => {
    const question = q.trim();
    if (!question || busy) return;
    tap();
    setText('');
    push({ from: 'me', text: question });

    const action = parseCommand(state, question);
    if (action) {
      const actionable = !!(action.apply || action.after);
      push({ from: 'bot', text: action.summary, action: actionable ? action : undefined, state: actionable ? 'pending' : undefined });
      say(action.summary);
      return;
    }

    setBusy(true);
    let answer: string | null = null;
    if (state.settings.aiUrl) answer = await remoteAnswer(state.settings.aiUrl, session, question);
    if (!answer) answer = localAnswer(state, question);
    setBusy(false);
    push({ from: 'bot', text: answer });
    say(answer);
  };

  const resolve = (m: Msg, ok: boolean) => {
    tap();
    setMsgs((x) => x.map((y) => (y.id === m.id ? { ...y, state: ok ? 'done' : 'cancelled' } : y)));
    if (ok && m.action) {
      if (m.action.apply) update(m.action.apply);
      if (m.action.after) m.action.after(state);
      push({ from: 'bot', text: t('ai.done') });
      say(t('ai.done'));
    } else {
      push({ from: 'bot', text: t('ai.cancelled') });
    }
  };

  const chips = [...(owner ? ownerCommandExamples() : studentCommandExamples()).slice(0, 4), ...suggestions(state).slice(0, 3)];

  return (
    <Screen
      title={t('ai.title')}
      subtitle={state.settings.aiUrl ? 'Connected to your AI workflow' : t('ai.sub')}
      scroll={false}
      contentStyle={{ padding: 0, paddingBottom: 0, flex: 1, gap: 0 }}
      right={
        <Pressable
          onPress={() => {
            tap();
            if (speakOn) Speech.stop();
            update((s) => ({ ...s, settings: { ...s.settings, speak: !speakOn } }));
          }}
          style={st.speaker}
          accessibilityRole="button"
          accessibilityLabel={speakOn ? 'Turn off spoken replies' : 'Turn on spoken replies'}
        >
          <Ionicons name={speakOn ? 'volume-high' : 'volume-mute'} size={20} color={C.night} />
        </Pressable>
      }
    >
      <View style={{ flex: 1 }}>
        <View style={StyleSheet.absoluteFill} pointerEvents="none">
          <FloatingNotes count={4} color="rgba(242,169,59,0.35)" area={0.8} />
        </View>
        <ScrollView ref={scroll} contentContainerStyle={{ padding: 18, gap: 10 }} onContentSizeChange={() => scroll.current?.scrollToEnd({ animated: true })} keyboardShouldPersistTaps="handled">
          {msgs.map((m) => (
            <View key={m.id} style={[st.bubble, m.from === 'me' ? st.me : st.bot, m.action && st.actionBubble]}>
              {m.from === 'bot' ? <Ionicons name={m.action ? 'flash' : 'sparkles'} size={14} color={C.marigoldDeep} style={{ marginBottom: 2 }} /> : null}
              <Text style={[st.text, m.from === 'me' && { color: C.white }]}>{m.text}</Text>
              {m.action && m.state === 'pending' ? (
                <View style={st.actions}>
                  <Btn small kind="primary" icon="checkmark" label={t('ai.doIt')} onPress={() => resolve(m, true)} style={{ flex: 1 }} />
                  <Btn small kind="ghost" label={t('ai.cancel')} onPress={() => resolve(m, false)} style={{ flex: 1 }} />
                </View>
              ) : null}
              {m.action && m.state === 'done' ? <Text style={st.stateText}>✓ Done</Text> : null}
              {m.action && m.state === 'cancelled' ? <Text style={[st.stateText, { color: C.ink3 }]}>Cancelled</Text> : null}
            </View>
          ))}
          {busy ? (
            <View style={[st.bubble, st.bot, { flexDirection: 'row', gap: 8, alignItems: 'center' }]}>
              <ActivityIndicator size="small" color={C.night2} />
              <Text style={st.text}>…</Text>
            </View>
          ) : null}
          <Text style={st.hint}>{t('ai.voiceHint')}</Text>
        </ScrollView>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingHorizontal: 18, paddingBottom: 10 }} style={{ flexGrow: 0 }} keyboardShouldPersistTaps="handled">
          {chips.map((sg) => (
            <Pressable key={sg} onPress={() => send(sg)} style={st.sugg} accessibilityRole="button">
              <Text style={st.suggText}>{sg}</Text>
            </Pressable>
          ))}
        </ScrollView>

        <View style={[st.inputBar, { paddingBottom: insets.bottom + 10 }]}>
          <TextInput
            value={text}
            onChangeText={setText}
            placeholder={t('ai.placeholder')}
            placeholderTextColor={C.ink3}
            style={st.input}
            onSubmitEditing={() => send(text)}
            returnKeyType="send"
          />
          <Pressable onPress={() => send(text)} style={[st.send, !text.trim() && { opacity: 0.4 }]} disabled={!text.trim() || busy} accessibilityRole="button" accessibilityLabel="Send">
            <Ionicons name="arrow-up" size={20} color={C.night} />
          </Pressable>
        </View>
      </View>
    </Screen>
  );
}

const st = StyleSheet.create({
  speaker: { width: 40, height: 40, borderRadius: 13, backgroundColor: C.marigoldSoft, alignItems: 'center', justifyContent: 'center' },
  bubble: { maxWidth: '88%', borderRadius: R.card, paddingHorizontal: 14, paddingVertical: 10 },
  me: { alignSelf: 'flex-end', backgroundColor: C.night, borderBottomRightRadius: 6 },
  bot: { alignSelf: 'flex-start', backgroundColor: C.card, borderBottomLeftRadius: 6, borderWidth: StyleSheet.hairlineWidth, borderColor: C.line },
  actionBubble: { borderColor: C.marigold, borderWidth: 1.2, backgroundColor: '#FFFBF3' },
  actions: { flexDirection: 'row', gap: 8, marginTop: 10 },
  stateText: { fontFamily: F.semi, fontSize: T.small, color: C.peacock, marginTop: 6 },
  text: { fontFamily: F.body, fontSize: T.body, lineHeight: 22, color: C.ink },
  hint: { fontFamily: F.body, fontSize: T.tiny + 0.5, color: C.ink3, textAlign: 'center', marginTop: 6 },
  sugg: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: R.pill, backgroundColor: C.marigoldSoft, borderWidth: 1, borderColor: '#F4D9A8' },
  suggText: { fontFamily: F.medium, fontSize: T.small, color: C.amber },
  inputBar: { flexDirection: 'row', gap: 10, alignItems: 'center', paddingHorizontal: 14, paddingTop: 10, backgroundColor: C.card, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: C.line },
  input: { flex: 1, backgroundColor: C.mist, borderRadius: R.pill, paddingHorizontal: 16, paddingVertical: 11, fontFamily: F.body, fontSize: T.body, color: C.ink },
  send: { width: 44, height: 44, borderRadius: 22, backgroundColor: C.marigold, alignItems: 'center', justifyContent: 'center' },
});
