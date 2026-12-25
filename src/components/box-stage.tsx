import { useEffect, useState } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import { art, type Piece } from '@/components/box-art';
import { paint } from '@/components/box-colors';
import {
  Cut,
  degrees,
  Fade,
  Fox,
  run,
  Shadow,
  Spot,
} from '@/components/box-puppet';

// A paper theatre. Every hole of a phase paints one thing of the scene, in the
// order of the holes. Units: a scene is 780 wide and 1006 tall, from the top of
// the screen to the edge of the stage.
const TALL = 1006;
const HORIZON = 800;
type Side = 'left' | 'middle' | 'right' | 'all';
type Prop = {
  piece: Piece;
  note: number;
  side: Side;
  at: [number, number];
  scale?: number;
  sway?: number; // degrees at its note
  pivot?: string;
  foot?: [number, number, number, number]; // shadow of a wall: x, y, w, slope
  round?: [number, number, number]; // shadow of a figure: centre x, y and width
};
type Scene = {
  sky: number;
  moon: number;
  moonAt?: [number, number]; // centre, when it is not in the middle
  ground: number;
  back: Prop[];
  fox?: { note: number; hat?: number; at: [number, number] };
  front: Prop[];
};

const rowFoot: Prop['foot'] = [0, 630, 316, -17];

const scenes: Scene[] = [
  {
    sky: 0,
    moon: 1,
    moonAt: [140, 300],
    ground: 2,
    back: [{ piece: 'wall', note: 2, side: 'left', at: [-32, 398], sway: -3 }],
    front: [
      { piece: 'near', note: 2, side: 'right', at: [238, -46], sway: 0.6 },
      {
        piece: 'sill',
        note: 3,
        side: 'right',
        at: [238 + 239.5, -46 + 215.7],
        sway: 0,
      },
    ],
  },
  {
    sky: 0,
    moon: 1,
    ground: 6,
    back: [
      { piece: 'shop', note: 3, side: 'left', at: [-54, 262] },
      { piece: 'lane', note: 4, side: 'right', at: [472, 300] },
    ],
    fox: { note: 7, at: [196, 440] },
    front: [
      { piece: 'row', note: 2, side: 'left', at: [-108, 292], foot: rowFoot },
      {
        piece: 'house',
        note: 5,
        side: 'right',
        at: [533, 226],
        foot: [86, 668, 200, 22.4],
      },
      {
        piece: 'window',
        note: 5,
        side: 'right',
        at: [533 + 110.7, 226 + 274.9],
        sway: 0,
      },
    ],
  },
  {
    sky: 0,
    moon: 1,
    ground: 5,
    back: [
      {
        piece: 'willow',
        note: 3,
        side: 'right',
        at: [340, 116],
        sway: -3,
        pivot: '40% 100%',
      },
    ],
    fox: { note: 7, hat: 8, at: [84, 420] },
    front: [
      { piece: 'row', note: 2, side: 'left', at: [-172, 320], foot: rowFoot },
      {
        piece: 'runner',
        note: 4,
        side: 'right',
        at: [478, 671],
        scale: 1.15,
        sway: -4,
        pivot: '64% 98%',
        round: [172, 162, 92],
      },
      {
        piece: 'reeds',
        note: 6,
        side: 'all',
        at: [0, 872],
        sway: -1.5,
        pivot: '50% 100%',
      },
    ],
  },
];

export type StageProps = {
  level: number;
  pins: readonly number[];
  flashes: readonly Animated.Value[];
  beat: number; // counts the notes heard, so the puppets keep time
  gone: boolean; // the wind already took the hat
  reduced: boolean;
  width: number;
  height: number;
};

export function BoxStage(props: StageProps) {
  const { level, pins, reduced, width, height } = props;
  // The scene that leaves keeps its paint while the next one slides in.
  const [shown, setShown] = useState({ level, pins });
  const [old, setOld] = useState<{ level: number; pins: readonly number[] }>();
  if (shown.level !== level) {
    setOld(reduced ? undefined : shown);
    setShown({ level, pins });
  } else if (shown.pins !== pins) setShown({ level, pins });
  const [slide] = useState(() => new Animated.Value(1));
  useEffect(() => {
    if (!old) return;
    slide.setValue(0);
    const move = run(slide, 1, 760, Easing.inOut(Easing.cubic));
    move.start(({ finished }) => {
      if (finished) setOld(undefined);
    });
    return () => move.stop();
  }, [old, slide]);
  const lit = (at: number, on: readonly number[]) =>
    on.includes(scenes[at].sky);
  return (
    <View
      testID="stage"
      style={[styles.stage, { width, height }]}
      aria-hidden
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Fade on={lit(level, pins)} reduced={reduced} style={styles.night} />
      <Set key={level} {...props} away={old ? slide : undefined} />
      {/* The old scene leaves over the new one, so its floor never cuts it. */}
      {old ? (
        <Set
          key={old.level}
          {...props}
          level={old.level}
          pins={old.pins}
          away={slide}
          still
        />
      ) : null}
    </View>
  );
}

function Set({
  level,
  pins,
  flashes,
  beat,
  gone,
  reduced,
  width,
  height,
  away,
  still = false,
}: StageProps & {
  away?: Animated.Value;
  still?: boolean;
}) {
  const scene = scenes[level];
  // Wide stages crop the empty sky first, so the puppets stay large.
  const u = Math.min(width / 780, height / (TALL - 190));
  const y = (value: number) => height - (TALL - value) * u;
  const x = (side: Side, value: number) =>
    side === 'left'
      ? value * u
      : side === 'right'
        ? width - (780 - value) * u
        : width / 2 + (value - 390) * u;
  const on = (note: number) => pins.includes(note);
  // Wings leave by the sides, the rest goes down through the floor. The scene
  // that arrives makes the same move backwards.
  const path = (far: number) => (still ? [0, far] : [far, 0]);
  const shift = (side: Side) => {
    if (!away) return [];
    const far =
      side === 'left' ? -width * 0.6 : side === 'right' ? width * 0.75 : height;
    const move = away.interpolate({
      inputRange: [0, 1],
      outputRange: path(far),
    });
    return side === 'left' || side === 'right'
      ? [{ translateX: move }]
      : [{ translateY: move }];
  };
  const prop = (p: Prop, i: number) => {
    const { w, h } = art[p.piece];
    const s = (p.scale ?? 1) * u;
    const all = p.side === 'all';
    const sway = p.sway ?? (p.side === 'left' ? -1.4 : 1.4);
    return (
      <Animated.View
        key={`${p.piece}-${i}`}
        style={[
          styles.piece,
          {
            left: all ? -12 : x(p.side, p.at[0]),
            top: y(p.at[1]),
            width: all ? width + 24 : w * s,
            height: h * s,
            transformOrigin:
              p.pivot ?? (p.side === 'left' ? '0% 100%' : '100% 100%'),
            transform: [
              ...shift(p.side),
              {
                rotate:
                  reduced || still || !sway
                    ? '0deg'
                    : degrees(flashes[p.note], sway),
              },
            ],
          },
        ]}
      >
        {p.foot ? (
          <View
            style={[
              styles.foot,
              {
                left: p.foot[0] * s,
                top: p.foot[1] * s,
                width: p.foot[2] * s,
                height: 20 * u,
                transform: [{ skewY: `${p.foot[3]}deg` }],
              },
            ]}
          />
        ) : null}
        {p.round ? (
          <Spot x={p.round[0] * s} y={p.round[1] * s} w={p.round[2] * s} />
        ) : null}
        {p.piece === 'window' || p.piece === 'sill' ? null : (
          <Shadow piece={p.piece} lift={7 * u} />
        )}
        <Cut piece={p.piece} on={on(p.note)} reduced={reduced} />
      </Animated.View>
    );
  };
  const moon = scene.moonAt
    ? y(scene.moonAt[1] - 100)
    : Math.max(y(130), Math.min(height * 0.1, 40));
  return (
    <>
      <Animated.View
        style={[
          styles.moon,
          {
            left: scene.moonAt
              ? (scene.moonAt[0] - 100) * u
              : width / 2 - 100 * u,
            top: moon,
            width: 200 * u,
            borderRadius: 100 * u,
            transform: [
              {
                translateY: away
                  ? away.interpolate({
                      inputRange: [0, 1],
                      outputRange: path(-moon - 200 * u),
                    })
                  : flashes[scene.moon].interpolate({
                      inputRange: [0, 1],
                      // It hangs from a thread and dips at its note.
                      outputRange: [0, reduced ? 0 : 16 * u],
                    }),
              },
            ],
          },
        ]}
      >
        <Fade on={on(scene.moon)} reduced={reduced} style={styles.moonlight} />
      </Animated.View>
      {scene.back.map(prop)}
      <Animated.View
        style={[
          styles.floor,
          {
            top: y(HORIZON),
            opacity:
              away && still
                ? away.interpolate({
                    inputRange: [0, 0.4, 1],
                    outputRange: [1, 0, 0],
                  })
                : 1,
          },
        ]}
      >
        <Fade on={on(scene.ground)} reduced={reduced} style={styles.earth} />
      </Animated.View>
      {scene.fox ? (
        <Fox
          {...scene.fox}
          left={x('middle', scene.fox.at[0])}
          top={y(scene.fox.at[1])}
          u={u}
          pins={pins}
          beat={beat}
          gone={gone}
          still={reduced || still}
          reduced={reduced}
          shift={shift('middle')}
        />
      ) : null}
      {scene.front.map(prop)}
    </>
  );
}

const styles = StyleSheet.create({
  stage: { overflow: 'hidden', backgroundColor: paint.plainSky },
  night: { ...StyleSheet.absoluteFill, backgroundColor: paint.night },
  moon: {
    position: 'absolute',
    aspectRatio: 1,
    overflow: 'hidden',
    backgroundColor: paint.plainMoon,
  },
  moonlight: { flex: 1, backgroundColor: paint.moon },
  floor: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: paint.plainGround,
  },
  earth: { flex: 1, backgroundColor: paint.ground },
  piece: { position: 'absolute' },
  foot: {
    position: 'absolute',
    transformOrigin: '0% 0%',
    backgroundColor: paint.shade,
    opacity: 0.35,
  },
});
