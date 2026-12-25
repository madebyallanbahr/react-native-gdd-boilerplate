import { useEffect, useState } from 'react';
import {
  Animated,
  Easing,
  Image,
  Platform,
  StyleSheet,
  View,
} from 'react-native';
import { grain, roads, stars } from '@/components/box-art';
import { paint } from '@/components/box-colors';
import { Dust, Effect, Iris } from '@/components/box-effects';
import { DRAWING, drawn, flash, iris } from '@/components/box-moves';
import {
  type Beat,
  Cut,
  Fade,
  Fox,
  Pair,
  Spot,
  useDrawings,
} from '@/components/box-puppet';
import {
  cuts,
  frame,
  press,
  type Prop,
  type Scene,
  scenes,
  TALL,
} from '@/components/box-scenes';

// A paper theatre. Every hole of a phase paints one thing of the scene, in the
// order of the holes.
export type StageProps = {
  level: number;
  pins: readonly number[];
  flashes: readonly Animated.Value[];
  beat: Beat; // counts the notes heard, so the puppets keep time
  gone: boolean; // the wind already took the hat
  reduced: boolean;
  width: number;
  height: number;
};
type Shown = Pick<StageProps, 'level' | 'pins' | 'gone'>;
type Old = Shown & { clock: Animated.Value };

export function BoxStage(props: StageProps) {
  const { level, pins, gone, reduced, width, height } = props;
  const [shown, setShown] = useState<Shown>({ level, pins, gone });
  const [old, setOld] = useState<Old>();
  const [open, setOpen] = useState(true); // the iris already let the old go
  if (shown.level !== level) {
    if (!reduced) {
      setOld({ ...shown, clock: new Animated.Value(0) });
      setOpen(false);
    }
    setShown({ level, pins, gone });
  } else if (shown.pins !== pins || shown.gone !== gone)
    setShown({ level, pins, gone });
  useEffect(() => {
    if (!old) return;
    const move = Animated.timing(old.clock, {
      toValue: iris.length,
      duration: iris.length * DRAWING,
      easing: Easing.linear,
      useNativeDriver: Platform.OS !== 'web',
    });
    move.start();
    // The new scene loads under the old one, which goes while all is ink.
    const change = setTimeout(
      () => setOpen(true),
      (iris.holes.length + iris.shut / 2) * DRAWING,
    );
    const end = setTimeout(() => setOld(undefined), iris.length * DRAWING);
    return () => {
      move.stop();
      clearTimeout(change);
      clearTimeout(end);
    };
  }, [old]);
  return (
    <View
      testID="stage"
      style={[styles.stage, { width, height }]}
      aria-hidden
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Set key={level} {...props} />
      {old && !open ? (
        <Set
          key={old.level}
          {...props}
          level={old.level}
          pins={old.pins}
          gone={old.gone}
          still
        />
      ) : null}
      {old ? <Iris clock={old.clock} width={width} height={height} /> : null}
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
  still = false,
}: StageProps & { still?: boolean }) {
  const scene = scenes[level];
  const { u, x, y, top, moon } = frame(width, height);
  const on = (note: number) => pins.includes(note);
  const moves = !reduced && !still;
  const nod = useDrawings(`${beat.count}`, 5, moves && beat.count > 0);
  const prop = (p: Prop, i: number) => {
    const s = (p.scale ?? 1) * u;
    const { w, h } = cuts[p.piece];
    const left = x(p.at[0]);
    // Nothing outside the stage is worth drawing.
    if (left + w * s < -20 || left > width + 20) return null;
    const pivot = p.pivot ?? [w / 2, h];
    return (
      <Animated.View
        key={`${p.piece}-${i}`}
        style={[
          styles.piece,
          {
            left,
            top: y(p.at[1]),
            width: w * s,
            height: h * s,
            transformOrigin:
              p.piece === 'woman'
                ? '100% 100%'
                : `${(pivot[0] / w) * 100}% ${(pivot[1] / h) * 100}%`,
            transform: moves ? motion(p, flashes[p.note], nod, u, on) : [],
          },
        ]}
      >
        <Cut piece={p.piece} on={on(p.note)} reduced={reduced} />
      </Animated.View>
    );
  };
  const spots = [...scene.back, ...scene.front].flatMap(({ spot }) =>
    spot ? [spot] : [],
  );
  const lit = on(scene.sky);
  const night = on(scene.moon);
  const effect = {
    beat,
    pins,
    gone,
    moves,
    x,
    y,
    u,
    on: on(scene.ambientNote),
    kind: scene.ambient,
  };
  const { fox } = scene;
  return (
    <View style={styles.set}>
      <Fade on={lit} reduced={reduced} style={styles.night} />
      <Tiles kind="sky" from={top} to={scene.horizon} {...{ x, y, u, width }} />
      <Fade on={night} reduced={reduced} style={styles.all}>
        <Stars scene={scene} tint={paint.paper} {...{ x, y, u }} />
      </Fade>
      {night ? null : (
        <Stars scene={scene} tint={paint.plainStar} {...{ x, y, u }} />
      )}
      <Animated.View
        style={[
          styles.moon,
          {
            left: x(scene.moonAt[0] - 88),
            top: y(moon(scene.moonAt[1]) - 88),
            width: 176 * u,
            borderRadius: 88 * u,
            transform: [
              {
                // It hangs from a thread and dips at its note.
                translateY: moves
                  ? flashes[scene.moon].interpolate(flash(12 * u))
                  : 0,
              },
            ],
          },
        ]}
      >
        <Fade on={night} reduced={reduced} style={styles.moonlight} />
      </Animated.View>
      {scene.ambient === 'mist' ? <Effect {...effect} /> : null}
      <View style={[styles.floor, { top: y(scene.horizon) }]}>
        <Fade on={on(scene.ground)} reduced={reduced} style={styles.earth} />
      </View>
      <Pair
        plain={roads[scene.road]}
        painted={roads[scene.road]}
        tints={[paint.plainRoad, paint.road]}
        on={on(scene.ground)}
        reduced={reduced}
        style={[
          styles.piece,
          {
            left: x(-140),
            top: y(scene.horizon),
            width: 940 * u,
            height: (TALL - scene.horizon) * u,
          },
        ]}
      />
      <Tiles
        kind="ground"
        from={scene.horizon}
        to={TALL}
        {...{ x, y, u, width }}
      />
      {spots.map(([left, at, w]) => (
        <Spot key={left} x={x(left)} y={y(at)} w={w * u} />
      ))}
      {scene.back.map(prop)}
      {scene.ambient === 'mist' ? null : <Effect {...effect} />}
      {fox ? (
        <Fox
          {...fox}
          {...{ pins, beat, gone, reduced, x, y, u }}
          still={!moves}
          dusty={scene.dust ? <Dust {...{ beat, fox, x, y, u }} /> : null}
        />
      ) : null}
      {scene.front.map(prop)}
    </View>
  );
}

// What each kind of piece does at its note. Houses only give in, so their base
// never rises from the ground.
function motion(
  p: Prop,
  value: Animated.Value,
  nod: Animated.Value,
  u: number,
  on: (note: number) => boolean,
) {
  if (p.piece === 'woman') {
    // She follows every note once her window is lit.
    const turn = drawn(on(p.note) ? [0, 1.4, 2, 1.2, 0] : [0]);
    return [
      {
        rotate: nod.interpolate({
          ...turn,
          outputRange: turn.outputRange.map((v) => `${v}deg`),
        }),
      },
    ];
  }
  if (p.move === 'press') {
    const give = flash(-press);
    return [
      {
        scaleY: value.interpolate({
          ...give,
          outputRange: give.outputRange.map((v) => 1 + v),
        }),
      },
    ];
  }
  if (p.move === 'slide')
    return [{ translateX: value.interpolate(flash((p.by ?? 0) * u)) }];
  if (p.move === 'turn') {
    const turn = flash(p.by ?? 0);
    return [
      {
        rotate: value.interpolate({
          ...turn,
          outputRange: turn.outputRange.map((v) => `${v}deg`),
        }),
      },
    ];
  }
  return [];
}

type Space = {
  x: (value: number) => number;
  y: (value: number) => number;
  u: number;
};
// Snowflakes of a print, as dots left in the paper.
function Stars({
  scene,
  tint,
  x,
  y,
  u,
}: Space & { scene: Scene; tint: string }) {
  return scene.stars.map(([left, at], i) => {
    const size = [9, 6, 5, 7][i % 4] * u;
    return (
      <Image
        key={i}
        source={stars[i % stars.length]}
        fadeDuration={0}
        style={[
          styles.piece,
          { left: x(left), top: y(at), width: size, height: size },
          { tintColor: tint },
        ]}
      />
    );
  });
}

// The grain of the printed ink repeats without a seam, at its own size.
const TILE = 340;
function Tiles({
  kind,
  from,
  to,
  width,
  x,
  y,
  u,
}: Space & {
  kind: keyof typeof grain;
  from: number;
  to: number;
  width: number;
}) {
  const up = kind === 'sky';
  const rows = Math.ceil((to - from) / TILE);
  const columns = Math.ceil(width / u / TILE);
  return (
    <View style={[styles.tiles, { top: y(from), height: (to - from) * u }]}>
      {Array.from({ length: rows * columns }, (_, i) => {
        const row = Math.floor(i / columns);
        return (
          <Image
            key={i}
            source={grain[kind]}
            fadeDuration={0}
            style={[
              styles.piece,
              {
                left: x(780 - TILE * ((i % columns) + 1)),
                top: (up ? to - from - TILE * (row + 1) : TILE * row) * u,
                width: TILE * u,
                height: TILE * u,
              },
            ]}
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  stage: { overflow: 'hidden', backgroundColor: paint.plainSky },
  set: { ...StyleSheet.absoluteFill, backgroundColor: paint.plainSky },
  all: StyleSheet.absoluteFill,
  night: { ...StyleSheet.absoluteFill, backgroundColor: paint.night },
  moon: {
    position: 'absolute',
    aspectRatio: 1,
    overflow: 'hidden',
    backgroundColor: paint.plainMoon,
  },
  moonlight: { flex: 1, backgroundColor: paint.moon },
  tiles: { position: 'absolute', left: 0, right: 0, overflow: 'hidden' },
  floor: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: paint.plainGround,
  },
  earth: { flex: 1, backgroundColor: paint.ground },
  piece: { position: 'absolute' },
});
