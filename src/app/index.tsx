import React, { useEffect } from 'react';
import { useRouter } from 'expo-router';
import { ActivityIndicator, View, StyleSheet, useColorScheme } from 'react-native';
import { useAppStore } from '@/store/use-app-store';

export default function IndexRedirect() {
  const router = useRouter();
  const isOnboarded = useAppStore((state) => state.isOnboarded);
  const scheme = useColorScheme();

  useEffect(() => {
    if (isOnboarded) {
      router.replace('/(tabs)/home');
    } else {
      router.replace('/(auth)/splash');
    }
  }, [isOnboarded]);

  return (
    <View style={[styles.container, { backgroundColor: scheme === 'dark' ? '#0B0E17' : '#FFFFFF' }]}>
      <ActivityIndicator size="large" color="#6366F1" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
