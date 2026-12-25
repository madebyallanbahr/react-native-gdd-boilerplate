import { Fragment, type ReactNode, useEffect, useState } from 'react';
import {
  Animated,
  Easing,
  Image,
  type ImageStyle,
  Platform,
  type StyleProp,
  StyleSheet,
  View,
} from 'react-native';
import {
  art,
  type Drawing,
  fox,
  hat as hats,
  loose,
} from '@/components/box-art';
import { paint } from '@/components/box-colors';
import {
  dance,
  DRAWING,
  drawn,
  lift,
  type Pose,
  poses,
} from '@/components/box-moves';
import { type Piece, type Scene, sole } from '@/components/box-scenes';

const native = Platform.OS !== 'web';
// One beat: how many notes sounded so far and the time until the next one that
// is already on the disc.
export type Beat = { count: number; next: number };

// A clock that counts drawings, not time. Each new key starts a fresh one, so
// no drawing of the last move shows in the first frame of the next.
export function useDrawings(key: string, length: number, runs: boolean) {
  const [state, setState] = useState(() => ({
    key: '',
    clock: new Animated.Value(0),
  }));
  let { clock } = state;
  if (state.key !== key) {
    clock = new Animated.Value(0);
    setState({ key, clock });
  }
  useEffect(() => {
    if (!runs) return;
    const move = Animated.timing(clock, {
      toValue: length,
      duration: length * DRAWING,
      easing: Easing.linear,
      useNativeDriver: native,
    });
    move.start();
    return () => move.stop();
  }, [clock, length, runs]);
  return clock;
}

// All the drawings of the fox stand in a row behind a window that fits only one.
// A single number chooses which one is seen, so two can never be seen at once,
// and the hat on the head cannot be from another drawing. Fading each drawing
// on its own failed on phones: a style that stops being animated there keeps
// its last value, and the last drawing stayed under the next one.
const all = poses.flatMap((pose) => [fox[pose], hats[pose]]);
const box = {
  x: Math.min(...all.map((d) => d.x)),
  y: Math.min(...all.map((d) => d.y)),
  right: Math.max(...all.map((d) => d.x + d.w)),
  bottom: Math.max(...all.map((d) => d.y + d.h)),
};

// Path of the hat in the wind, one place per drawing.
const flight = Array.from({ length: 28 }, (_, i) => {
  const t = i / 27;
  const out = 1 - (1 - t) ** 2;
  return {
    x: -18 * Math.sin(t * 5) - 44 * out,
    y: -190 * out + 20 * t * t,
    turn: 12 * Math.sin(t * 3.4) - 12 * out,
  };
});

// The fox is a set of drawings of the same print. It lands on every note once
// it has colour, and on its hat too, when the hat has a note of its own.
export function Fox({
  at,
  note,
  hat,
  floor,
  pins,
  beat,
  gone,
  still,
  reduced,
  x,
  y,
  u,
  dusty,
}: NonNullable<Scene['fox']> & {
  pins: readonly number[];
  beat: Beat;
  gone: boolean;
  still: boolean; // a scene that leaves, or reduced motion
  reduced: boolean;
  x: (value: number) => number;
  y: (value: number) => number;
  u: number;
  dusty: ReactNode;
}) {
  const painted = pins.includes(note);
  const covered = hat === undefined ? painted : pins.includes(hat);
  const dances = painted && covered && !still && beat.count > 0;
  const [first] = useState(beat.count);
  const moves: Pose[] =
    dances && beat.count > first
      ? dance(beat.count % 2 ? 'd' : 'e', beat.next)
      : ['fica-d'];
  // It runs even for a single drawing. At rest the phone would not hear of it.
  const clock = useDrawings(`${beat.count} ${moves}`, moves.length, true);
  // On the last page the hat is already gone. It does not leave twice.
  const [landed] = useState(gone);
  const wind = useDrawings(
    `${gone}`,
    flight.length,
    gone && !reduced && !landed,
  );
  const away = hat !== undefined && gone;
  const settled = reduced || landed;
  const view = {
    left: Math.floor(box.x * u),
    top: Math.floor(box.y * u),
    width: Math.ceil((box.right - box.x) * u) + 2,
    height: Math.ceil((box.bottom - box.y) * u) + 2,
  };
  // The gap between two drawings is as wide as the window.
  const step = view.width * 2;
  const row = clock.interpolate(
    drawn(moves.map((move) => -poses.indexOf(move) * step)),
  );
  const up = clock.interpolate(drawn(moves.map((move) => -lift(move) * u)));
  const spread = clock.interpolate(
    drawn(moves.map((move) => 1 - lift(move) / 130)),
  );
  const place = (d: Drawing, left = 0, top = 0) => ({
    left: d.x * u + left,
    top: d.y * u + top,
    width: d.w * u,
    height: d.h * u,
  });
  // Opacity goes on the image itself: Android clips a faded view to its box.
  const drawing = (key: string, d: Drawing, more?: object) => (
    <Animated.Image
      key={key}
      source={d.source}
      fadeDuration={0}
      resizeMode="stretch"
      style={[styles.piece, place(d), more]}
    />
  );
  // Never animated: React alone decides if these are seen.
  const print = (
    d: Drawing,
    [left, top]: readonly [number, number],
    more?: ImageStyle,
  ) => (
    <Image
      source={d.source}
      fadeDuration={0}
      resizeMode="stretch"
      style={[styles.piece, place(d, left, top), more]}
    />
  );
  const last = flight[flight.length - 1];
  const blown = (key: 'x' | 'y') =>
    settled
      ? last[key] * u
      : wind.interpolate(drawn(flight.map((f) => f[key] * u)));
  // For two drawings the hat still has the holes of the paw and the ear. Then
  // it is clear of them and the whole hat takes over, so no paw disappears.
  const torn = wind.interpolate(drawn([1, 1, 0]));
  const whole = wind.interpolate(drawn([0, 0, 1]));
  const flying = [{ translateX: blown('x') }, { translateY: blown('y') }];
  const turns = drawn(flight.map((f) => f.turn));
  const turning = settled
    ? `${last.turn}deg`
    : wind.interpolate({
        ...turns,
        outputRange: turns.outputRange.map((v) => `${v}deg`),
      });
  return (
    <>
      <Animated.View
        style={[
          styles.piece,
          { left: x(at[0] + sole[0] + 4), top: y(floor) },
          { transform: [{ scaleX: spread }] },
        ]}
      >
        <Spot x={0} y={0} w={170 * u} />
      </Animated.View>
      {dances ? dusty : null}
      <Animated.View
        testID="fox"
        style={[
          styles.piece,
          { left: x(at[0]), top: y(at[1]), transform: [{ translateY: up }] },
        ]}
      >
        {painted ? null : drawing('plain', fox.plain)}
        <View
          style={[styles.piece, styles.window, view, seen(painted)]}
          testID="fox-window"
        >
          <Animated.View
            style={[styles.piece, { transform: [{ translateX: row }] }]}
          >
            {poses.map((pose, i) => {
              const at = [i * step - view.left, -view.top] as const;
              return (
                <Fragment key={pose}>
                  {print(fox[pose], at)}
                  {print(hats[pose], at, seen(covered && !away))}
                </Fragment>
              );
            })}
          </Animated.View>
        </View>
        {covered ? null : drawing('bare hat', hats.plain)}
        {away && !settled
          ? drawing('torn', hats['fica-d'], {
              opacity: torn,
              transform: flying,
            })
          : null}
        {hat === undefined
          ? null
          : // Loaded before its note. It is another view once it flies, so
            // nothing animated is left behind when the hat comes back.
            drawing(away ? 'loose' : 'waiting', loose, {
              opacity: !away ? 0 : settled ? 1 : whole,
              transform: [...flying, { rotate: turning }],
            })}
      </Animated.View>
    </>
  );
}

const seen = (on: boolean) => ({ opacity: on ? 1 : 0 });

// Flat shadow of a foot on the ground: a disc seen almost from the side.
export function Spot({ x, y, w }: { x: number; y: number; w: number }) {
  return (
    <View
      style={[
        styles.spot,
        { left: x - w / 2, top: y - w / 2, width: w, borderRadius: w / 2 },
      ]}
    />
  );
}

export function Cut({
  piece,
  on,
  reduced,
}: {
  piece: Piece;
  on: boolean;
  reduced: boolean;
}) {
  return (
    <Pair on={on} reduced={reduced} {...art[piece]} style={styles.image} />
  );
}

// Two images in the same place. The note fades the second one in.
export function Pair({
  plain,
  painted,
  tints,
  on,
  reduced,
  style,
}: {
  plain: Drawing['source'];
  painted: Drawing['source'];
  tints?: [string, string];
  on: boolean;
  reduced: boolean;
  style: StyleProp<ImageStyle>;
}) {
  const image = (source: Drawing['source'], tint?: string) => (
    <Image
      source={source}
      fadeDuration={0}
      resizeMode="stretch"
      style={[styles.image, tint ? { tintColor: tint } : null]}
    />
  );
  return (
    <View style={style as object}>
      {image(plain, tints?.[0])}
      <Fade on={on} reduced={reduced} style={styles.image}>
        {image(painted, tints?.[1])}
      </Fade>
    </View>
  );
}

export function Fade({
  on,
  reduced,
  style,
  children,
}: {
  on: boolean;
  reduced: boolean;
  style: object;
  children?: ReactNode;
}) {
  const [value] = useState(() => new Animated.Value(on ? 1 : 0));
  useEffect(() => {
    if (reduced) return value.setValue(on ? 1 : 0);
    const move = Animated.timing(value, {
      toValue: on ? 1 : 0,
      duration: 150,
      useNativeDriver: native,
    });
    move.start();
    return () => move.stop();
  }, [on, reduced, value]);
  return (
    <Animated.View style={[style, { opacity: value }]}>
      {children}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  piece: { position: 'absolute' },
  window: { overflow: 'hidden' },
  spot: {
    position: 'absolute',
    aspectRatio: 1,
    backgroundColor: paint.shade,
    opacity: 0.38,
    transform: [{ scaleY: 0.13 }],
  },
  image: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
  },
});
