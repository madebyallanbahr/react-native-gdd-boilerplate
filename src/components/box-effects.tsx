// Flat effects, each one with a cause on the stage: a note, a landing or the
// wind. One that lives in the scene and one that answers, never over the disc
// or the fox. With reduced motion only the ones that are part of the picture
// stay, without moving.
import { useState } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import { dust, leaves, mist } from '@/components/box-art';
import { paint } from '@/components/box-colors';
import { drawn, iris } from '@/components/box-moves';
import { type Beat, useDrawings } from '@/components/box-puppet';
import { type Scene, sole } from '@/components/box-scenes';

type Where = {
  x: (value: number) => number;
  y: (value: number) => number;
  u: number;
};

// Dust jumps from under the foot and settles in five drawings.
const puffs = [
  { side: -1, far: 34, size: 0.62 },
  { side: 1, far: 38, size: 0.66 },
  { side: -1, far: 0, size: 1 },
  { side: 1, far: 0, size: 0.9 },
];
export function Dust({
  beat,
  fox,
  x,
  y,
  u,
}: Where & { beat: Beat; fox: NonNullable<Scene['fox']> }) {
  const clock = useDrawings(`${beat.count}`, 6, beat.count > 0);
  const left = x(fox.at[0] + sole[0]);
  return puffs.map(({ side, far, size }, i) => {
    const w = 84 * size * u;
    const grow = [0.55, 0.95, 1, 0.7, 0.38, 0.38];
    const run = [22, 44, 60, 70, 76, 76];
    return (
      <Animated.Image
        key={i}
        source={dust}
        fadeDuration={0}
        style={[
          styles.tinted,
          {
            left: left - w / 2,
            top: y(fox.floor + 3) - w * 0.28,
            width: w,
            height: w * 0.28,
            tintColor: paint.dust,
            transformOrigin: '50% 100%',
            opacity: clock.interpolate(drawn([far ? 0 : 1, 1, 1, 1, 1, 0])),
            transform: [
              {
                translateX: clock.interpolate(
                  drawn(
                    run.map((r, j) => side * (r + (far * (j + 1)) / 3) * u),
                  ),
                ),
              },
              { scale: clock.interpolate(drawn(grow)) },
              { scaleX: side },
            ],
          },
        ]}
      />
    );
  });
}

const flies = [
  [84, 548],
  [214, 640],
  [58, 806],
  [184, 728],
] as const;
// Each note keeps one firefly lit, and every beat moves them a little.
function Fireflies({ beat, pins, moves, x, y, u }: Ambient) {
  const clock = useDrawings(`${beat.count}`, 4, moves);
  return flies.slice(0, pins.length).map(([left, top], i) => {
    const hop = (n: number) => 12 * Math.sin((beat.count + n) * 2.1 + i * 1.7);
    const rise = (n: number) => 9 * Math.cos((beat.count + n) * 1.6 + i * 2.3);
    const path = (go: (n: number) => number) =>
      [0, 0.35, 0.8, 1].map((t) => (go(-1) + (go(0) - go(-1)) * t) * u);
    const size = (i % 2 ? 11 : 14) * u;
    return (
      <Animated.View
        key={i}
        style={[
          styles.fly,
          {
            left: x(left),
            top: y(top),
            width: size,
            height: size,
            borderRadius: size / 2,
            transform: moves
              ? [
                  { translateX: clock.interpolate(drawn(path(hop))) },
                  { translateY: clock.interpolate(drawn(path(rise))) },
                ]
              : [],
          },
        ]}
      />
    );
  });
}

// Low mist behind the roofs, in the shape of a printed cloud.
function Mist({ beat, on, moves, x, y, u }: Ambient) {
  const clock = useDrawings(`${beat.count}`, 4, moves);
  if (!on) return null;
  const drift = (n: number) => 14 * Math.sin((beat.count + n) * 0.7);
  return [
    { left: 330, top: 556, w: 300, side: 1 },
    { left: 60, top: 592, w: 230, side: -1 },
  ].map(({ left, top, w, side }, i) => (
    <Animated.Image
      key={i}
      source={mist}
      fadeDuration={0}
      resizeMode="stretch"
      style={[
        styles.tinted,
        {
          left: x(left),
          top: y(top),
          width: w * u,
          height: w * 0.42 * u,
          tintColor: paint.mist,
          transform: [
            {
              translateX: moves
                ? clock.interpolate(
                    drawn(
                      [0, 0.35, 0.8, 1].map(
                        (t) =>
                          side * (drift(-1) + (drift(0) - drift(-1)) * t) * u,
                      ),
                    ),
                  )
                : 0,
            },
            { scaleX: side },
          ],
        },
      ]}
    />
  ));
}

const lines = [
  [560, 372, 120],
  [470, 420, 80],
  [650, 462, 150],
] as const;
// A leaf leaves the willow at each beat. When the wind takes the hat, strokes
// of wind run the same way.
function Leaves({ beat, on, gone, moves, x, y, u }: Ambient) {
  const clock = useDrawings(`${beat.count}`, 11, moves);
  const [landed] = useState(gone);
  const wind = useDrawings(`${gone}`, 9, moves && gone && !landed);
  if (!moves) return null;
  const steps = Array.from({ length: 11 }, (_, i) => i / 10);
  const which = beat.count % 2;
  const turns = drawn(
    steps.map((t) => 60 * which + 40 * Math.sin(t * 9) - 130 * t),
  );
  return (
    <>
      {on && beat.count > 0 ? (
        <Animated.Image
          source={leaves[which]}
          fadeDuration={0}
          resizeMode="contain"
          style={[
            styles.tinted,
            {
              left: x(450 + 60 * which),
              top: y(424),
              width: 32 * u,
              height: 32 * u,
              tintColor: paint.leaf,
              opacity: clock.interpolate(
                drawn(steps.map((t) => (t < 1 ? 1 : 0))),
              ),
              transform: [
                {
                  translateX: clock.interpolate(
                    drawn(steps.map((t) => -330 * t * u)),
                  ),
                },
                {
                  translateY: clock.interpolate(
                    drawn(
                      steps.map((t) => (50 * t + 14 * Math.sin(t * 8)) * u),
                    ),
                  ),
                },
                {
                  rotate: clock.interpolate({
                    ...turns,
                    outputRange: turns.outputRange.map((v) => `${v}deg`),
                  }),
                },
              ],
            },
          ]}
        />
      ) : null}
      {gone && !landed
        ? lines.map(([left, top, w], i) => (
            <Animated.View
              key={i}
              style={[
                styles.wind,
                {
                  left: x(left),
                  top: y(top),
                  width: w * u,
                  height: 3 * u,
                  opacity: wind.interpolate(
                    drawn(
                      Array.from({ length: 9 }, (_, j) =>
                        j >= i && j < i + 6 ? 1 : 0,
                      ),
                    ),
                  ),
                  transform: [
                    {
                      translateX: wind.interpolate(
                        drawn(Array.from({ length: 9 }, (_, j) => -75 * j * u)),
                      ),
                    },
                  ],
                },
              ]}
            />
          ))
        : null}
    </>
  );
}

type Ambient = Where & {
  beat: Beat;
  pins: readonly number[];
  on: boolean;
  gone: boolean;
  moves: boolean;
};
export function Effect({
  kind,
  ...rest
}: Ambient & { kind: Scene['ambient'] }) {
  if (kind === 'fireflies') return <Fireflies {...rest} />;
  if (kind === 'mist') return <Mist {...rest} />;
  return <Leaves {...rest} />;
}

// Rings of ink with smaller and smaller holes, shown one at a time.
export function Iris({
  clock,
  width,
  height,
}: {
  clock: Animated.Value;
  width: number;
  height: number;
}) {
  const across = Math.hypot(width, height);
  const { holes, shut, length } = iris;
  const frames = Array.from({ length: length + 1 }, (_, i) => i);
  return (
    <View testID="iris" style={StyleSheet.absoluteFill}>
      {holes.map((hole, i) => {
        const half = hole * across + across;
        return (
          <Animated.View
            key={i}
            style={[
              styles.ring,
              {
                left: width / 2 - half,
                top: height * 0.6 - half,
                width: half * 2,
                borderWidth: across,
                borderRadius: half,
                opacity: clock.interpolate(
                  drawn(
                    frames.map((f) =>
                      f === i || f === length - 1 - i ? 1 : 0,
                    ),
                  ),
                ),
              },
            ]}
          />
        );
      })}
      <Animated.View
        style={[
          styles.shut,
          {
            opacity: clock.interpolate(
              drawn(
                frames.map((f) =>
                  f >= holes.length && f < holes.length + shut ? 1 : 0,
                ),
              ),
            ),
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  tinted: { position: 'absolute' },
  fly: { position: 'absolute', backgroundColor: paint.moon },
  wind: { position: 'absolute', backgroundColor: paint.paper },
  ring: { position: 'absolute', aspectRatio: 1, borderColor: paint.ink },
  shut: { ...StyleSheet.absoluteFill, backgroundColor: paint.ink },
});
