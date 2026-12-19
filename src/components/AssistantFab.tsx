import { Ionicons } from '@expo/vector-icons';
import { router, usePathname } from 'expo-router';
import { Platform, Pressable, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStore } from '../lib/store';
import { C } from '../lib/theme';
import { tap } from './ui';

const TAB_SCREENS = /^\/(owner|learner)(\/(students|schedule|events|more|timings|fees|guru))?\/?$/;

/** Floating AI assistant button, bottom right, on every screen for the Guru and students. */
export function AssistantFab() {
  const path = usePathname();
  const { state } = useStore();
  const insets = useSafeAreaInsets();
  if (!state.session.role || path === '/' || path.startsWith('/assistant')) return null;
  const tabBar = Platform.OS === 'ios' ? 88 : 72;
  const bottom = TAB_SCREENS.test(path) ? tabBar + 14 : insets.bottom + 20;
  return (
    <Pressable
      onPress={() => {
        tap();
        router.push('/assistant');
      }}
      accessibilityRole="button"
      accessibilityLabel="Open AI assistant"
      style={({ pressed }) => [st.fab, { bottom }, pressed && { transform: [{ scale: 0.94 }] }]}
    >
      <Ionicons name="sparkles" size={24} color={C.night} />
    </Pressable>
  );
}

const st = StyleSheet.create({
  fab: {
    position: 'absolute',
    right: 18,
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: C.marigold,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: C.white,
    shadowColor: C.night,
    shadowOpacity: 0.3,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 8,
  },
});
