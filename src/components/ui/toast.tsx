import React, { useEffect } from 'react';
import { StyleSheet, useColorScheme } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  runOnJS,
} from 'react-native-reanimated';

import { ThemedText } from '../themed-text';
import { ThemedView } from '../themed-view';
import { Spacing, Colors } from '@/constants/theme';

interface ToastProps {
  message: string;
  type?: 'success' | 'info' | 'error';
  visible: boolean;
  onDismiss: () => void;
}

export function Toast({ message, type = 'success', visible, onDismiss }: ToastProps) {
  const scheme = useColorScheme();
  const colors = Colors[scheme === 'dark' ? 'dark' : 'light'];

  const translateY = useSharedValue(-100);
  const opacity = useSharedValue(0);

  useEffect(() => {
    if (visible) {
      // Slide down and fade in
      translateY.value = withSpring(40, { damping: 15 });
      opacity.value = withTiming(1, { duration: 250 });

      // Dismiss after 2800ms
      const timer = setTimeout(() => {
        hideToast();
      }, 2800);

      return () => clearTimeout(timer);
    } else {
      hideToast();
    }
  }, [visible]);

  const hideToast = () => {
    translateY.value = withTiming(-100, { duration: 200 });
    opacity.value = withTiming(0, { duration: 200 }, (finished) => {
      if (finished) {
        runOnJS(onDismiss)();
      }
    });
  };

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ translateY: translateY.value }],
      opacity: opacity.value,
    };
  });

  if (!visible && opacity.value === 0) return null;

  // Curated theme styles based on warning type
  let accentColor = '#6366F1'; // violet
  if (type === 'success') accentColor = '#10B981'; // emerald
  if (type === 'error') accentColor = '#EF4444'; // rose

  return (
    <Animated.View style={[styles.container, animatedStyle]}>
      <ThemedView
        style={[
          styles.content,
          {
            borderColor: accentColor,
            backgroundColor: scheme === 'dark' ? '#1E293B' : '#FFFFFF',
            shadowColor: accentColor,
          },
        ]}
      >
        <ThemedText style={styles.message} type="smallBold">
          {message}
        </ThemedText>
      </ThemedView>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 9999,
    alignItems: 'center',
    paddingHorizontal: Spacing.four,
  },
  content: {
    borderLeftWidth: 4,
    borderRadius: 8,
    paddingVertical: Spacing.two + 2,
    paddingHorizontal: Spacing.four,
    width: '100%',
    maxWidth: 450,
    flexDirection: 'row',
    alignItems: 'center',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 6,
  },
  message: {
    flex: 1,
  },
});
