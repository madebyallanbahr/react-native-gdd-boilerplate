import { useEffect, useState } from 'react';
import { Animated, Platform, StyleSheet, View } from 'react-native';
import { gray } from '@/components/box-colors';
import { type Level, radii } from '@/game/box-levels';

const marks = Array.from({ length: 120 }, (_, i) => i);
const native = Platform.OS !== 'web';
const place = (at: number, radius: number) => {
  const rad = ((at - 90) * Math.PI) / 180;
  return [100 + radius * Math.cos(rad), 100 + radius * Math.sin(rad)];
};

export type Popped = { hole: number; id: number };

// Everything is measured in disc units: the disc is 200 wide. Only the arm
// updates on each frame. The marks on the rim are the rope that is left.
export function BoxDisc({
  size,
  level,
  pins,
  rope,
  angle,
  radius,
  flashes,
  popped,
  reduced,
}: {
  size: number;
  level: Level;
  pins: readonly number[];
  rope: number;
  angle: Animated.Value;
  radius: Animated.Value;
  flashes: readonly Animated.Value[];
  popped?: Popped;
  reduced: boolean;
}) {
  const u = size / 200;
  const circle = (r: number, x = 100, y = 100) => ({
    position: 'absolute' as const,
    left: (x - r) * u,
    top: (y - r) * u,
    width: 2 * r * u,
    height: 2 * r * u,
    borderRadius: r * u,
  });
  const line = Math.max(1, 0.7 * u);
  const hole = (i: number) =>
    place(level.holes[i].at, radii[level.holes[i].track]);
  // Stays darker than an empty hole, so a sounding pin never looks empty.
  const glints = flashes.map((value) => Animated.multiply(value, 0.4));
  const lit = Math.ceil(rope * marks.length);
  const lost = popped && level.holes[popped.hole] ? popped : undefined;
  return (
    <View
      testID="disc"
      style={[styles.square, { width: size }]}
      aria-hidden
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <View style={[circle(97), styles.disc, { borderWidth: 1.6 * u }]} />
      {radii.slice(0, level.tracks).map((r) => (
        <View
          key={r}
          style={[circle(r), styles.track, { borderWidth: line }]}
        />
      ))}
      {marks.map((i) => (
        <View
          key={i}
          style={[styles.layer, { transform: [{ rotate: `${i * 3}deg` }] }]}
        >
          <View
            style={[
              i < lit ? styles.taut : styles.slack,
              { width: line, height: (i % 5 ? 4 : 7) * u, marginTop: 5 * u },
            ]}
          />
        </View>
      ))}
      {level.holes.map((_, i) => {
        const [x, y] = hole(i);
        const filled = pins.includes(i);
        return (
          <View
            key={i}
            style={[
              circle(filled ? 6.4 : 5.4, x, y),
              filled
                ? styles.pin
                : [styles.hole, { borderWidth: Math.max(1.5, 1.2 * u) }],
            ]}
          >
            {filled ? (
              <Animated.View style={[styles.spark, { opacity: glints[i] }]} />
            ) : null}
          </View>
        );
      })}
      {lost ? (
        <Pop
          key={lost.id}
          style={[
            circle(6.4, ...(hole(lost.hole) as [number, number])),
            styles.pin,
          ]}
          distance={34 * u}
          reduced={reduced}
        />
      ) : null}
      <Animated.View
        testID="arm"
        style={[
          styles.layer,
          {
            transform: [
              {
                rotate: angle.interpolate({
                  inputRange: [0, 360],
                  outputRange: ['0deg', '360deg'],
                }),
              },
            ],
          },
        ]}
      >
        <View
          style={[styles.arm, { top: 13 * u, width: 2.4 * u, height: 102 * u }]}
        />
        <Animated.View
          style={[
            styles.ring,
            {
              top: 90.5 * u,
              width: 19 * u,
              borderRadius: 9.5 * u,
              borderWidth: 2.4 * u,
              transform: [{ translateY: Animated.multiply(radius, -u) }],
            },
          ]}
        />
      </Animated.View>
      <View style={[circle(8), styles.pin]} />
    </View>
  );
}

function Pop({
  style,
  distance,
  reduced,
}: {
  style: object;
  distance: number;
  reduced: boolean;
}) {
  const [flight] = useState(() => new Animated.Value(0));
  useEffect(() => {
    const animation = Animated.timing(flight, {
      toValue: 1,
      duration: reduced ? 0 : 320,
      useNativeDriver: native,
    });
    animation.start();
    return () => animation.stop();
  }, [flight, reduced]);
  return (
    <Animated.View
      style={[
        style,
        {
          opacity: flight.interpolate({
            inputRange: [0, 0.6, 1],
            outputRange: [1, 1, 0],
          }),
          transform: [
            {
              translateY: flight.interpolate({
                inputRange: [0, 0.4, 1],
                outputRange: [0, -distance, distance / 3],
              }),
            },
          ],
        },
      ]}
    />
  );
}

const styles = StyleSheet.create({
  layer: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: 'center',
  },
  square: { aspectRatio: 1 },
  taut: { backgroundColor: gray.ink },
  slack: { backgroundColor: gray.faint },
  arm: { position: 'absolute', backgroundColor: gray.ink },
  ring: { position: 'absolute', aspectRatio: 1, borderColor: gray.ink },
  disc: { backgroundColor: gray.disc, borderColor: gray.ink },
  track: { borderColor: gray.mid },
  hole: { backgroundColor: gray.light, borderColor: gray.ink },
  pin: { backgroundColor: gray.ink, overflow: 'hidden' },
  spark: { flex: 1, backgroundColor: gray.light },
});
