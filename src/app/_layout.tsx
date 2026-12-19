import { Mukta_400Regular, Mukta_500Medium, Mukta_600SemiBold, Mukta_700Bold, useFonts } from '@expo-google-fonts/mukta';
import { RozhaOne_400Regular } from '@expo-google-fonts/rozha-one';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { Platform, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AssistantFab } from '../components/AssistantFab';
import { LogoRevealProvider } from '../components/LogoReveal';
import { C } from '../lib/theme';
import { StoreProvider, useStore } from '../lib/store';

SplashScreen.preventAutoHideAsync().catch(() => {});

function Gate() {
  const { ready } = useStore();
  const [fontsLoaded, fontError] = useFonts({ RozhaOne_400Regular, Mukta_400Regular, Mukta_500Medium, Mukta_600SemiBold, Mukta_700Bold });
  const done = ready && (fontsLoaded || !!fontError);

  useEffect(() => {
    if (done) SplashScreen.hideAsync().catch(() => {});
  }, [done]);

  if (!done) return null;
  return (
    <LogoRevealProvider>
    <View style={web.outer}>
    <View style={web.inner}>
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: C.mist }, animation: 'slide_from_right' }}>
      <Stack.Screen name="index" options={{ animation: 'fade' }} />
      <Stack.Screen name="owner" options={{ animation: 'fade' }} />
      <Stack.Screen name="learner" options={{ animation: 'fade' }} />
    </Stack>
    <AssistantFab />
    </View>
    </View>
    </LogoRevealProvider>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <StoreProvider>
        <StatusBar style="auto" />
        <Gate />
      </StoreProvider>
    </SafeAreaProvider>
  );
}

// On a computer's browser, show the app in a phone-width column instead of stretching it.
const isWeb = Platform.OS === 'web';
const web = {
  outer: { flex: 1, backgroundColor: isWeb ? C.night : undefined, alignItems: isWeb ? ('center' as const) : undefined },
  inner: { flex: 1, width: '100%' as const, maxWidth: isWeb ? 480 : undefined, overflow: isWeb ? ('hidden' as const) : undefined },
};
