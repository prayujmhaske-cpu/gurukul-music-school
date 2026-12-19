import { useState } from 'react';
import { Text, View } from 'react-native';
import { Btn, Chips, confirm, Empty, Field, notify, Pill, Screen } from '../components/ui';
import { relDay, todayISO } from '../lib/date';
import { uid } from '../lib/logic';
import { useStore } from '../lib/store';
import { C, F, R, T } from '../lib/theme';

export default function Notices() {
  const { state, update } = useStore();
  const isOwner = state.session.role === 'owner';
  const [kind, setKind] = useState<'Notice' | 'Raag'>('Notice');
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const list = [...state.notices].sort((a, b) => b.date.localeCompare(a.date));

  return (
    <Screen title="Notices" subtitle={isOwner ? 'Students see these on their home screen' : 'From your Guru'}>
      {isOwner ? (
        <View style={{ backgroundColor: C.card, borderRadius: R.card, padding: 14, gap: 12 }}>
          <Chips options={['Notice', 'Raag'] as const} value={kind} onChange={setKind} render={(k) => (k === 'Raag' ? 'Raag of the week' : 'Notice')} />
          <Field label="Title" value={title} onChangeText={setTitle} placeholder={kind === 'Raag' ? 'Raag of the week: Bhoop' : 'e.g. No class on Monday'} />
          <Field label={kind === 'Raag' ? 'Aaroh, avroh, pakad and practice tip' : 'Message'} value={body} onChangeText={setBody} multiline />
          <Btn
            label="Post to students"
            icon="send"
            onPress={() => {
              if (!title.trim() || !body.trim()) return notify('Add a title and a message');
              update((s) => ({ ...s, notices: [{ id: uid(), date: todayISO(), kind, title: title.trim(), body: body.trim() }, ...s.notices] }));
              setTitle('');
              setBody('');
            }}
          />
        </View>
      ) : null}
      {list.length ? (
        list.map((n) => (
          <View key={n.id} style={{ backgroundColor: n.kind === 'Raag' ? C.night : C.card, borderRadius: R.card, padding: 16, gap: 8, borderWidth: 0.5, borderColor: C.line }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <Pill label={n.kind === 'Raag' ? 'Raag of the week' : 'Notice'} tone={n.kind === 'Raag' ? 'due' : 'info'} />
              <Text style={{ fontFamily: F.body, fontSize: T.tiny + 0.5, color: n.kind === 'Raag' ? 'rgba(255,255,255,0.6)' : C.ink3 }}>{relDay(n.date)}</Text>
            </View>
            <Text style={{ fontFamily: F.semi, fontSize: T.h3 + 1, color: n.kind === 'Raag' ? C.white : C.ink }}>{n.title}</Text>
            <Text style={{ fontFamily: F.body, fontSize: T.body, lineHeight: 23, color: n.kind === 'Raag' ? 'rgba(255,255,255,0.88)' : C.ink }}>{n.body}</Text>
            {isOwner ? (
              <Btn small kind={n.kind === 'Raag' ? 'light' : 'ghost'} label="Delete" style={{ alignSelf: 'flex-start' }} onPress={() => confirm('Delete notice?', n.title, () => update((s) => ({ ...s, notices: s.notices.filter((x) => x.id !== n.id) })), 'Delete')} />
            ) : null}
          </View>
        ))
      ) : (
        <Empty icon="megaphone-outline" title="No notices yet" />
      )}
    </Screen>
  );
}
