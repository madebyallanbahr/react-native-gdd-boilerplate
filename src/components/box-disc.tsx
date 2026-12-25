import { useEffect, useState } from 'react';
import { Animated, Platform, StyleSheet, View } from 'react-native';
import { paint } from '@/components/box-colors';
import { type Level, radii } from '@/game/box-levels';

const marks = Array.from({ length: 120 }, (_, i) => i);
// Rim, the two grooves around the inner track and the hub.
const rings = [90, 68, 64, 29];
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
  const line = Math.max(StyleSheet.hairlineWidth, 0.45 * u);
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
      <View style={[circle(97), styles.disc, { borderWidth: line }]} />
      {rings.map((r) => (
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
              {
                width: line * (i % 10 ? 1 : 1.6),
                height: (i % 5 ? 3.4 : 5.6) * u,
                marginTop: (i % 5 ? 6.6 : 4.4) * u,
              },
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
              circle(filled ? 6.2 : 5.2, x, y),
              filled ? styles.pin : styles.hole,
              { borderWidth: Math.max(1, 0.7 * u) },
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
            circle(6.2, ...(hole(lost.hole) as [number, number])),
            styles.pin,
            { borderWidth: Math.max(1, 0.7 * u) },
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
          style={[styles.arm, { top: 13 * u, width: 1.7 * u, height: 104 * u }]}
        />
        <Animated.View
          style={[
            styles.ring,
            {
              top: 91 * u,
              width: 18 * u,
              borderRadius: 9 * u,
              borderWidth: 1.7 * u,
              transform: [{ translateY: Animated.multiply(radius, -u) }],
            },
          ]}
        />
      </Animated.View>
      <View style={[circle(9.5), styles.hub]} />
      <View style={[circle(3.6), styles.eye]} />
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
  taut: { backgroundColor: paint.ink },
  slack: { backgroundColor: paint.hole, opacity: 0.55 },
  arm: { position: 'absolute', backgroundColor: paint.ink },
  ring: { position: 'absolute', aspectRatio: 1, borderColor: paint.ink },
  disc: { backgroundColor: paint.disc, borderColor: paint.ink },
  track: { borderColor: paint.ink },
  hole: { backgroundColor: paint.hole, borderColor: paint.ink },
  pin: {
    backgroundColor: paint.red,
    borderColor: paint.ink,
    overflow: 'hidden',
  },
  hub: { backgroundColor: paint.ink },
  eye: { backgroundColor: paint.disc },
  spark: { flex: 1, backgroundColor: paint.paper },
});
