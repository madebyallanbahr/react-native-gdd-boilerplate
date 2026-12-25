import { Animated, StyleSheet, Text, View } from 'react-native';

const marks = Array.from({ length: 60 }, (_, i) => i * 6);
const apart = (a: number, b: number) => {
  const d = Math.abs(a - b) % 360;
  return Math.min(d, 360 - d);
};

// Angles are in degrees. Only the moving signal updates on each frame.
export function OrbitDial({
  size,
  angle,
  gap,
  half,
  score,
}: {
  size: number;
  angle: Animated.Value;
  gap: number;
  half: number;
  score: number;
}) {
  const rotate = angle.interpolate({
    inputRange: [0, 360],
    outputRange: ['0deg', '360deg'],
  });
  return (
    <View
      testID="dial"
      style={[styles.dial, { width: size, height: size }]}
      aria-hidden
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      {marks
        .filter((mark) => apart(mark, gap) > half + 2)
        .map((mark) => (
          <Spoke key={mark} at={mark} style={styles.mark} />
        ))}
      <Spoke at={gap - half} style={styles.post} />
      <Spoke at={gap + half} style={styles.post} />
      <Animated.View testID="signal" style={[styles.arm, { transform: [{ rotate }] }]}>
        <View style={styles.signal} />
      </Animated.View>
      <View style={styles.center}>
        <Text style={styles.score} maxFontSizeMultiplier={1.4}>
          {score}
        </Text>
      </View>
    </View>
  );
}

function Spoke({ at, style }: { at: number; style: object }) {
  return (
    <View style={[styles.arm, { transform: [{ rotate: `${at}deg` }] }]}>
      <View style={style} />
    </View>
  );
}

const styles = StyleSheet.create({
  dial: { alignSelf: 'center' },
  arm: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: 'center',
    pointerEvents: 'none',
  },
  mark: { width: 3, height: 14, marginTop: 10, backgroundColor: '#70878d' },
  post: { width: 6, height: 34, borderRadius: 3, backgroundColor: '#c6f97a' },
  signal: {
    width: 24,
    height: 24,
    marginTop: 34,
    borderRadius: 12,
    backgroundColor: '#faf8eb',
  },
  center: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  score: { color: '#faf8eb', fontSize: 72, fontWeight: '800' },
});
