import React, { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { ThemedView } from '../themed-view';
import { Spacing } from '@/constants/theme';

export function SkeletonCard() {
  const opacity = useSharedValue(0.3);

  useEffect(() => {
    // Pulse animation from 0.3 to 0.7 opacity and back
    opacity.value = withRepeat(
      withSequence(
        withTiming(0.7, { duration: 800 }),
        withTiming(0.3, { duration: 800 })
      ),
      -1,
      true
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      opacity: opacity.value,
    };
  });

  return (
    <Animated.View style={[styles.card, animatedStyle]}>
      <ThemedView type="backgroundElement" style={styles.titleLine} />
      <ThemedView type="backgroundElement" style={styles.authorLine} />
      <ThemedView type="backgroundElement" style={styles.bodyLine1} />
      <ThemedView type="backgroundElement" style={styles.bodyLine2} />
      <ThemedView type="backgroundElement" style={styles.footerLine} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 12,
    padding: Spacing.three,
    marginBottom: Spacing.three,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    gap: Spacing.two,
  },
  titleLine: {
    height: 18,
    width: '80%',
    borderRadius: 4,
  },
  authorLine: {
    height: 12,
    width: '45%',
    borderRadius: 4,
  },
  bodyLine1: {
    height: 14,
    width: '100%',
    borderRadius: 4,
    marginTop: Spacing.one,
  },
  bodyLine2: {
    height: 14,
    width: '90%',
    borderRadius: 4,
  },
  footerLine: {
    height: 32,
    width: '100%',
    borderRadius: 6,
    marginTop: Spacing.two,
  },
});
