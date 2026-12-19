import { Redirect } from 'expo-router';
import { Tabs } from 'expo-router/js-tabs';
import { tabIcon, tabScreenOptions } from '../../components/TabBar';
import { t } from '../../lib/i18n';
import { useMe, useStore } from '../../lib/store';

export default function LearnerTabs() {
  const { state } = useStore();
  const me = useMe();
  if (state.session.role !== 'student' || !me) return <Redirect href="/" />;
  return (
    <Tabs screenOptions={tabScreenOptions}>
      <Tabs.Screen name="index" options={{ title: t('tab.home'), tabBarIcon: tabIcon('home', 'home-outline') }} />
      <Tabs.Screen name="timings" options={{ title: t('tab.classes'), tabBarIcon: tabIcon('calendar', 'calendar-outline') }} />
      <Tabs.Screen name="fees" options={{ title: t('tab.fees'), tabBarIcon: tabIcon('wallet', 'wallet-outline') }} />
      <Tabs.Screen name="events" options={{ title: t('tab.events'), tabBarIcon: tabIcon('musical-notes', 'musical-notes-outline') }} />
      <Tabs.Screen name="guru" options={{ title: t('tab.guru'), tabBarIcon: tabIcon('flower', 'flower-outline') }} />
    </Tabs>
  );
}
