import React, { useEffect } from 'react';
import { StyleSheet, View, Pressable, useColorScheme, Dimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withDelay,
  Easing,
} from 'react-native-reanimated';

import { ThemedText } from '@/components/themed-text';
import { AnimatedIcon } from '@/components/animated-icon';
import { Spacing } from '@/constants/theme';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

export default function OnboardingSplash() {
  const router = useRouter();
  const scheme = useColorScheme();
  
  // Animation values for fading elements in
  const logoOpacity = useSharedValue(0);
  const logoScale = useSharedValue(0.7);
  const textOpacity = useSharedValue(0);
  const textTranslateY = useSharedValue(30);
  const buttonOpacity = useSharedValue(0);
  const buttonTranslateY = useSharedValue(30);

  useEffect(() => {
    // Run animations in sequence
    logoOpacity.value = withTiming(1, { duration: 800 });
    logoScale.value = withTiming(1, { duration: 1000, easing: Easing.out(Easing.back(1.5)) });

    textOpacity.value = withDelay(400, withTiming(1, { duration: 600 }));
    textTranslateY.value = withDelay(400, withTiming(0, { duration: 600, easing: Easing.out(Easing.quad) }));

    buttonOpacity.value = withDelay(800, withTiming(1, { duration: 600 }));
    buttonTranslateY.value = withDelay(800, withTiming(0, { duration: 600, easing: Easing.out(Easing.quad) }));
  }, []);

  const logoStyle = useAnimatedStyle(() => {
    return {
      opacity: logoOpacity.value,
      transform: [{ scale: logoScale.value }],
    };
  });

  const textStyle = useAnimatedStyle(() => {
    return {
      opacity: textOpacity.value,
      transform: [{ translateY: textTranslateY.value }],
    };
  });

  const buttonStyle = useAnimatedStyle(() => {
    return {
      opacity: buttonOpacity.value,
      transform: [{ translateY: buttonTranslateY.value }],
    };
  });

  const handleGetStarted = () => {
    router.push('/(auth)/login');
  };

  const isDark = scheme === 'dark';

  return (
    <View style={[styles.container, { backgroundColor: isDark ? '#0B0E17' : '#F5F7FF' }]}>
      {/* Decorative gradient overlay or glows */}
      <View style={[styles.glowOverlay, { backgroundColor: '#6366F1', opacity: isDark ? 0.08 : 0.04 }]} />

      <SafeAreaView style={styles.content}>
        <Animated.View style={[styles.logoSection, logoStyle]}>
          <AnimatedIcon />
        </Animated.View>

        <Animated.View style={[styles.textSection, textStyle]}>
          <ThemedText style={styles.title} type="title">
            NEXUS POINT
          </ThemedText>
          <ThemedText style={styles.subtitle} type="default" themeColor="textSecondary">
            Accelerate your professional intelligence.
          </ThemedText>
        </Animated.View>

        <Animated.View style={[styles.buttonSection, buttonStyle]}>
          <Pressable
            style={({ pressed }) => [
              styles.button,
              { backgroundColor: '#6366F1' },
              pressed && styles.pressed,
            ]}
            onPress={handleGetStarted}
          >
            <ThemedText style={styles.buttonText} type="default">
              Get Started
            </ThemedText>
          </Pressable>
        </Animated.View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  glowOverlay: {
    position: 'absolute',
    top: SCREEN_HEIGHT / 4,
    left: -100,
    width: 600,
    height: 600,
    borderRadius: 300,
    transform: [{ scale: 1.5 }],
  },
  content: {
    flex: 1,
    width: '100%',
    maxWidth: 480,
    paddingHorizontal: Spacing.five,
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.six,
  },
  logoSection: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  textSection: {
    alignItems: 'center',
    gap: Spacing.two,
    marginBottom: Spacing.five,
  },
  title: {
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 40,
    lineHeight: 46,
    letterSpacing: 2,
    textAlign: 'center',
  },
  subtitle: {
    fontFamily: 'Sora_400Regular',
    fontSize: 16,
    lineHeight: 24,
    textAlign: 'center',
    paddingHorizontal: Spacing.four,
  },
  buttonSection: {
    width: '100%',
    maxWidth: 320,
    marginBottom: Spacing.four,
  },
  button: {
    width: '100%',
    paddingVertical: Spacing.three + 2,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#6366F1',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.35,
    shadowRadius: 15,
    elevation: 8,
  },
  buttonText: {
    fontFamily: 'SpaceGrotesk_700Bold',
    color: '#FFFFFF',
    fontSize: 16,
    letterSpacing: 0.5,
  },
  pressed: {
    opacity: 0.9,
    transform: [{ scale: 0.98 }],
  },
});
