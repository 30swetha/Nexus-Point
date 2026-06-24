import React, { useEffect } from 'react';
import { StyleSheet, View, Dimensions } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withDelay,
  withTiming,
  withSequence,
  runOnJS,
} from 'react-native-reanimated';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const COLORS = ['#6366F1', '#10B981', '#F59E0B', '#EF4444', '#EC4899', '#06B6D4', '#8B5CF6'];

interface ConfettiProps {
  active: boolean;
  onAnimationEnd?: () => void;
}

interface ParticleConfig {
  id: number;
  xStart: number;
  xEnd: number;
  yEnd: number;
  color: string;
  size: number;
  rotation: number;
  delay: number;
  duration: number;
}

export function Confetti({ active, onAnimationEnd }: ConfettiProps) {
  if (!active) return null;

  // Generate 40 random particles
  const particles: ParticleConfig[] = Array.from({ length: 45 }).map((_, idx) => {
    const size = Math.random() * 8 + 6;
    const xStart = SCREEN_WIDTH / 2;
    // Spread across screen width
    const xEnd = Math.random() * SCREEN_WIDTH;
    const yEnd = SCREEN_HEIGHT + 50;
    const color = COLORS[Math.floor(Math.random() * COLORS.length)];
    const rotation = Math.random() * 720 - 360;
    const delay = Math.random() * 500;
    const duration = Math.random() * 1500 + 1500;

    return {
      id: idx,
      xStart,
      xEnd,
      yEnd,
      color,
      size,
      rotation,
      delay,
      duration,
    };
  });

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {particles.map((p) => (
        <ConfettiParticle
          key={p.id}
          config={p}
          onFinished={p.id === particles.length - 1 ? onAnimationEnd : undefined}
        />
      ))}
    </View>
  );
}

function ConfettiParticle({ config, onFinished }: { config: ParticleConfig; onFinished?: () => void }) {
  const transX = useSharedValue(config.xStart);
  const transY = useSharedValue(-20);
  const rotateVal = useSharedValue(0);
  const opacityVal = useSharedValue(1);

  useEffect(() => {
    transX.value = withDelay(
      config.delay,
      withTiming(config.xEnd, { duration: config.duration })
    );

    transY.value = withDelay(
      config.delay,
      withTiming(config.yEnd, { duration: config.duration }, (finished) => {
        if (finished && onFinished) {
          runOnJS(onFinished)();
        }
      })
    );

    rotateVal.value = withDelay(
      config.delay,
      withTiming(config.rotation, { duration: config.duration })
    );

    opacityVal.value = withDelay(
      config.delay,
      withSequence(
        withTiming(1, { duration: config.duration * 0.7 }),
        withTiming(0, { duration: config.duration * 0.3 })
      )
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [
        { translateX: transX.value },
        { translateY: transY.value },
        { rotate: `${rotateVal.value}deg` },
      ],
      opacity: opacityVal.value,
    };
  });

  return (
    <Animated.View
      style={[
        styles.particle,
        animatedStyle,
        {
          backgroundColor: config.color,
          width: config.size,
          height: config.size,
          borderRadius: Math.random() > 0.5 ? config.size / 2 : 2,
        },
      ]}
    />
  );
}

const styles = StyleSheet.create({
  particle: {
    position: 'absolute',
    top: 0,
    left: 0,
    zIndex: 9999,
  },
});
