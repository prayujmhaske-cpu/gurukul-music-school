import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { EventCard } from '../../components/EventCard';
import { Empty, Screen, Section } from '../../components/ui';
import { todayISO } from '../../lib/date';
import { useMe, useStore } from '../../lib/store';

export default function LearnerEvents() {
  const { state } = useStore();
  const me = useMe();
  const today = todayISO();
  const upcoming = state.events.filter((e) => e.date >= today).sort((a, b) => a.date.localeCompare(b.date));
  return (
    <Screen title="Events" subtitle="Book your seat for concerts and baithaks" back={false}>
      <StatusBar style="dark" />
      <Section title="Coming up">
        {upcoming.length ? (
          upcoming.map((e) => (
            <EventCard key={e.id} e={e} badge={me && e.bookings.some((b) => b.studentId === me.id) ? 'Booked' : undefined} onPress={() => router.push(`/event/${e.id}`)} />
          ))
        ) : (
          <Empty icon="musical-notes-outline" title="No upcoming events" sub="Your Guru will announce the next one here." />
        )}
      </Section>
    </Screen>
  );
}
