import { Redirect } from 'expo-router';
import { Tabs } from 'expo-router/js-tabs';
import { tabIcon, tabScreenOptions } from '../../components/TabBar';
import { t } from '../../lib/i18n';
import { useStore } from '../../lib/store';

export default function OwnerTabs() {
  const { state } = useStore();
  if (state.session.role !== 'owner') return <Redirect href="/" />;
  return (
    <Tabs screenOptions={tabScreenOptions}>
      <Tabs.Screen name="index" options={{ title: t('tab.home'), tabBarIcon: tabIcon('home', 'home-outline') }} />
      <Tabs.Screen name="students" options={{ title: t('tab.students'), tabBarIcon: tabIcon('people', 'people-outline') }} />
      <Tabs.Screen name="schedule" options={{ title: t('tab.timetable'), tabBarIcon: tabIcon('calendar', 'calendar-outline') }} />
      <Tabs.Screen name="events" options={{ title: t('tab.events'), tabBarIcon: tabIcon('musical-notes', 'musical-notes-outline') }} />
      <Tabs.Screen name="more" options={{ title: t('tab.more'), tabBarIcon: tabIcon('grid', 'grid-outline') }} />
    </Tabs>
  );
}
