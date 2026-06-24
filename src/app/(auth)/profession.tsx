import React, { useState } from 'react';
import { StyleSheet, View, Pressable, useColorScheme, useWindowDimensions } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';

import { ThemedText } from '@/components/themed-text';
import { useAppStore } from '@/store/use-app-store';
import { Spacing } from '@/constants/theme';

type ProfessionType = 'Nursing' | 'Sports' | 'Technology' | 'MBA';

interface ProfessionCardProps {
  type: ProfessionType;
  title: string;
  icon: string;
  color: string;
  selected: boolean;
  onSelect: () => void;
  size: number;
}

function ProfessionCard({ title, icon, color, selected, onSelect, size }: ProfessionCardProps) {
  const scheme = useColorScheme();
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: scale.value }],
    };
  });

  const handlePressIn = () => {
    scale.value = withSpring(0.96);
  };

  const handlePressOut = () => {
    scale.value = withSpring(selected ? 1.04 : 1);
  };

  const isDark = scheme === 'dark';
  const cardBg = selected
    ? color
    : isDark
    ? '#1E293B'
    : '#FFFFFF';

  const textColor = selected ? '#FFFFFF' : isDark ? '#FFFFFF' : '#000000';
  const borderColor = selected ? color : isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.08)';

  return (
    <Pressable
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      onPress={onSelect}
      style={{ width: size, height: size }}
    >
      <Animated.View
        style={[
          styles.card,
          animatedStyle,
          {
            backgroundColor: cardBg,
            borderColor: borderColor,
            shadowColor: selected ? color : '#000000',
            shadowOpacity: selected ? 0.3 : 0.05,
          },
        ]}
      >
        <ThemedText style={styles.cardIcon}>{icon}</ThemedText>
        <ThemedText
          style={[styles.cardTitle, { color: textColor }]}
          type="smallBold"
        >
          {title}
        </ThemedText>
      </Animated.View>
    </Pressable>
  );
}

export default function OnboardingProfession() {
  const router = useRouter();
  const scheme = useColorScheme();
  const { name = 'User', email = 'user@nexus.com' } = useLocalSearchParams<{ name: string; email: string }>();
  const setOnboarding = useAppStore((state) => state.setOnboarding);
  
  const [selectedProf, setSelectedProf] = useState<ProfessionType | null>(null);

  // Dynamic layout calculations to clamp size on large screens
  const { width: windowWidth } = useWindowDimensions();
  const contentWidth = Math.min(windowWidth - Spacing.four * 2, 440);
  const cardSize = (contentWidth - Spacing.three) / 2;

  const handleConfirm = () => {
    if (!selectedProf) return;
    setOnboarding(name, email, selectedProf);
    router.replace('/(tabs)/home');
  };

  const isDark = scheme === 'dark';

  return (
    <View style={[styles.container, { backgroundColor: isDark ? '#0B0E17' : '#F5F7FF' }]}>
      <SafeAreaView style={[styles.safeArea, { width: contentWidth }]}>
        <View style={styles.content}>
          <View style={styles.header}>
            <ThemedText style={styles.title} type="subtitle">
              Choose your focus
            </ThemedText>
            <ThemedText style={styles.subtitle} type="small" themeColor="textSecondary">
              We will tailor your feeds, academic journals, and Claude AI to match your specific domain.
            </ThemedText>
          </View>

          <View style={styles.grid}>
            <ProfessionCard
              type="Nursing"
              title="Healthcare & Nursing"
              icon="🩺"
              color="#EC4899"
              selected={selectedProf === 'Nursing'}
              onSelect={() => setSelectedProf('Nursing')}
              size={cardSize}
            />
            <ProfessionCard
              type="Sports"
              title="Sports Science"
              icon="🏃"
              color="#10B981"
              selected={selectedProf === 'Sports'}
              onSelect={() => setSelectedProf('Sports')}
              size={cardSize}
            />
            <ProfessionCard
              type="Technology"
              title="Tech & Software"
              icon="💻"
              color="#06B6D4"
              selected={selectedProf === 'Technology'}
              onSelect={() => setSelectedProf('Technology')}
              size={cardSize}
            />
            <ProfessionCard
              type="MBA"
              title="Business & MBA"
              icon="📈"
              color="#F59E0B"
              selected={selectedProf === 'MBA'}
              onSelect={() => setSelectedProf('MBA')}
              size={cardSize}
            />
          </View>

          <View style={styles.actions}>
            <Pressable
              style={({ pressed }) => [
                styles.confirmButton,
                { backgroundColor: selectedProf ? '#6366F1' : isDark ? '#1E293B' : '#E2E8F0' },
                pressed && selectedProf && styles.pressed,
              ]}
              onPress={handleConfirm}
              disabled={!selectedProf}
            >
              <ThemedText
                style={[
                  styles.confirmButtonText,
                  { color: selectedProf ? '#FFFFFF' : isDark ? '#475569' : '#94A3B8' },
                ]}
                type="smallBold"
              >
                Confirm Selection
              </ThemedText>
            </Pressable>
          </View>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  safeArea: {
    flex: 1,
  },
  content: {
    flex: 1,
    justifyContent: 'space-between',
    paddingVertical: Spacing.four,
  },
  header: {
    marginTop: Spacing.two,
    gap: Spacing.one,
  },
  title: {
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 28,
    lineHeight: 34,
  },
  subtitle: {
    fontFamily: 'Sora_400Regular',
    fontSize: 14,
    lineHeight: 20,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.three,
    justifyContent: 'center',
    marginVertical: Spacing.three,
  },
  card: {
    flex: 1,
    borderRadius: 16,
    borderWidth: 1,
    padding: Spacing.three,
    justifyContent: 'center',
    alignItems: 'center',
    gap: Spacing.two,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 8,
    elevation: 3,
  },
  cardIcon: {
    fontSize: 32,
    lineHeight: 40,
  },
  cardTitle: {
    fontFamily: 'SpaceGrotesk_700Bold',
    textAlign: 'center',
    fontSize: 12,
    lineHeight: 16,
  },
  actions: {
    marginBottom: Spacing.two,
  },
  confirmButton: {
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#6366F1',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 4,
  },
  confirmButtonText: {
    fontSize: 15,
    fontFamily: 'SpaceGrotesk_700Bold',
  },
  pressed: {
    opacity: 0.9,
    transform: [{ scale: 0.98 }],
  },
});
