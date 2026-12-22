import { useEffect, useState } from 'react';
import {
  AccessibilityInfo,
  Animated,
  Platform,
  StyleSheet,
  Text,
} from 'react-native';
import { motion } from '@/components/motion';
import { useReducedMotion } from '@/hooks/use-reduced-motion';
import { describe, type Feedback as Kind } from '@/game/track';

// Text, symbol and border carry the result, so color is never the only cue.
export function Feedback({ kind, tick }: { kind: Kind; tick: number }) {
  const reduced = useReducedMotion();
  const [x] = useState(() => new Animated.Value(0));
  const [scale] = useState(() => new Animated.Value(1));
  const { text, mark } = describe(kind);
  useEffect(() => {
    if (tick === 0) return;
    if (Platform.OS === 'ios') AccessibilityInfo.announceForAccessibility(text);
    const frames = motion(kind, reduced);
    if (frames.length === 0) return;
    const animation = Animated.sequence(
      frames.map((frame) =>
        Animated.parallel([
          Animated.timing(x, {
            toValue: frame.x,
            duration: frame.ms,
            useNativeDriver: Platform.OS !== 'web',
          }),
          Animated.timing(scale, {
            toValue: frame.scale,
            duration: frame.ms,
            useNativeDriver: Platform.OS !== 'web',
          }),
        ]),
      ),
    );
    animation.start();
    return () => {
      animation.stop();
      x.setValue(0);
      scale.setValue(1);
    };
  }, [kind, tick, reduced, text, x, scale]);
  return (
    <Animated.View
      testID="feedback"
      style={[
        styles.box,
        styles[kind],
        { transform: [{ translateX: x }, { scale }] },
      ]}
    >
      <Text
        accessibilityLiveRegion="polite"
        accessibilityLabel={text}
        style={[styles.text, kind === 'miss' && styles.missText]}
      >
        <Text aria-hidden importantForAccessibility="no">
          {mark}{' '}
        </Text>
        {text}
      </Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  box: {
    borderLeftWidth: 6,
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: '#17292e',
  },
  ready: { borderColor: '#53676c' },
  hit: { borderColor: '#c6f97a' },
  win: { borderColor: '#c6f97a' },
  resumed: { borderColor: '#8fd3e8' },
  miss: { borderColor: '#ff9e8a' },
  text: { color: '#faf8eb', fontSize: 18, fontWeight: '600' },
  missText: { color: '#ffd2c8' },
});
