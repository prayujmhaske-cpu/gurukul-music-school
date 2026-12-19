import { router } from 'expo-router';
import { Avatar, Group, Row, Screen, Txt } from '../components/ui';
import { Text } from 'react-native';
import { useStore } from '../lib/store';

/** Lets the Guru open the student app as any student, to see exactly what they see. */
export default function LearnerPreview() {
  const { state, update } = useStore();
  return (
    <Screen title="Student app preview" subtitle="Pick a student to view their app">
      <Text style={Txt.muted}>You will be signed in as that student. Sign out from their Guru tab to come back.</Text>
      <Group>
        {state.students.map((s) => (
          <Row
            key={s.id}
            title={s.name}
            sub={s.course}
            left={<Avatar name={s.name} color={s.color} size={36} />}
            onPress={() => {
              update((st) => ({ ...st, session: { role: 'student', studentId: s.id } }));
              router.replace('/learner');
            }}
          />
        ))}
      </Group>
    </Screen>
  );
}
