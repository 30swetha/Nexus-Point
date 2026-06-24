import { useFonts, Sora_400Regular, Sora_600SemiBold, Sora_700Bold } from '@expo-google-fonts/sora';
import { SpaceGrotesk_400Regular, SpaceGrotesk_700Bold } from '@expo-google-fonts/space-grotesk';
import { Stack, useRouter, useSegments, ThemeProvider, DarkTheme, DefaultTheme } from 'expo-router';
import { useEffect, useState } from 'react';
import { useColorScheme, ActivityIndicator, View, StyleSheet } from 'react-native';
import { useAppStore } from '@/store/use-app-store';

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const isOnboarded = useAppStore((state) => state.isOnboarded);
  const router = useRouter();
  const segments = useSegments() as string[];
  const [isMounted, setIsMounted] = useState(false);
  const [storeHydrated, setStoreHydrated] = useState(false);

  const [fontsLoaded] = useFonts({
    Sora_400Regular,
    Sora_600SemiBold,
    Sora_700Bold,
    SpaceGrotesk_400Regular,
    SpaceGrotesk_700Bold,
  });

  useEffect(() => {
    setIsMounted(true);

    // Zustand persist hydration listeners
    const checkHydration = () => {
      if (useAppStore.persist.hasHydrated()) {
        setStoreHydrated(true);
      }
    };
    const unsubHydrate = useAppStore.persist.onFinishHydration(() => {
      setStoreHydrated(true);
    });

    checkHydration();
    return () => unsubHydrate();
  }, []);

  useEffect(() => {
    if (!isMounted || !storeHydrated) return;

    const inAuthGroup = segments[0] === '(auth)';
    const inTabsGroup = segments[0] === '(tabs)';

    if (!isOnboarded) {
      // If not onboarded and not in auth screens, redirect to splash onboarding
      if (!inAuthGroup) {
        router.replace('/(auth)/splash');
      }
    } else {
      // If onboarded and trying to access auth screens (or root index), redirect to tabs home
      if (inAuthGroup || (!inTabsGroup && segments.length > 0 && segments[0] !== 'index')) {
        router.replace('/(tabs)/home');
      } else if (segments.length === 0 || segments[0] === 'index') {
        router.replace('/(tabs)/home');
      }
    }
  }, [isOnboarded, segments, isMounted, storeHydrated]);

  if (!isMounted || !fontsLoaded || !storeHydrated) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: colorScheme === 'dark' ? '#0B0E17' : '#FFFFFF' }]}>
        <ActivityIndicator size="large" color="#6366F1" />
      </View>
    );
  }

  const themeValue = colorScheme === 'dark' ? DarkTheme : DefaultTheme;
  // Override background colors for native screen layouts
  themeValue.colors.background = colorScheme === 'dark' ? '#0B0E17' : '#F5F7FF';

  return (
    <ThemeProvider value={themeValue}>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(auth)" options={{ animation: 'fade' }} />
        <Stack.Screen name="(tabs)" options={{ animation: 'fade' }} />
      </Stack>
    </ThemeProvider>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
