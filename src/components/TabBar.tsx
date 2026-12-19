import { Ionicons } from '@expo/vector-icons';
import { Platform } from 'react-native';
import { C, F } from '../lib/theme';

type IconName = keyof typeof Ionicons.glyphMap;

export const tabScreenOptions = {
  headerShown: false,
  tabBarActiveTintColor: C.night,
  tabBarInactiveTintColor: C.ink3,
  tabBarLabelStyle: { fontFamily: F.semi, fontSize: 11.5 },
  tabBarStyle: {
    backgroundColor: C.card,
    borderTopColor: C.line,
    height: Platform.OS === 'ios' ? 88 : 72,
    paddingTop: 6,
    paddingBottom: Platform.OS === 'ios' ? 28 : 12,
  },
  sceneStyle: { backgroundColor: C.mist },
};

export const tabIcon =
  (on: IconName, off: IconName) =>
  ({ focused }: { focused: boolean }) => <Ionicons name={focused ? on : off} size={23} color={focused ? C.night : C.ink3} />;
