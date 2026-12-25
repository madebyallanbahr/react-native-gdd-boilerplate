import { Fragment, type ReactNode, useEffect, useRef, useState } from 'react';
import { Animated, Easing, Image, Platform, StyleSheet } from 'react-native';
import { art, type Piece } from '@/components/box-art';
import { paint } from '@/components/box-colors';

const native = Platform.OS !== 'web';
export const run = (
  value: Animated.Value,
  toValue: number,
  duration: number,
  easing = Easing.inOut(Easing.quad),
) =>
  Animated.timing(value, {
    toValue,
    duration,
    easing,
    useNativeDriver: native,
  });
export const degrees = (value: Animated.Value, by: number) =>
  value.interpolate({
    inputRange: [-1, 1],
    outputRange: [`${-by}deg`, `${by}deg`],
  });

// A jointed puppet: the body turns on the foot, the tail and the raised paw on
// their pins. It takes one step at each note once it has colour.
export function Fox({
  note,
  hat,
  left,
  top,
  u,
  pins,
  beat,
  gone,
  still,
  reduced,
  shift,
}: {
  note: number;
  hat?: number;
  left: number;
  top: number;
  u: number;
  pins: readonly number[];
  beat: number;
  gone: boolean;
  still: boolean;
  reduced: boolean;
  shift: { translateY?: unknown; translateX?: unknown }[];
}) {
  const painted = pins.includes(note);
  const [step] = useState(() => new Animated.Value(0));
  const [flight] = useState(() => new Animated.Value(0));
  const dances = painted && !still && !gone;
  const last = useRef(beat);
  useEffect(() => {
    if (last.current === beat) return;
    last.current = beat;
    if (!dances) return;
    const move = run(
      step,
      beat % 2 ? 1 : -1,
      210,
      Easing.out(Easing.back(1.6)),
    );
    move.start();
    return () => move.stop();
  }, [beat, dances, step]);
  useEffect(() => {
    if (!painted || still) step.setValue(0);
  }, [painted, still, step]);
  const taken = hat !== undefined && gone;
  useEffect(() => {
    if (!taken) return void flight.setValue(0);
    const move = run(flight, 1, reduced ? 0 : 2600, Easing.inOut(Easing.sin));
    move.start();
    return () => move.stop();
  }, [taken, flight, reduced]);
  const part = (
    piece: Piece,
    on: boolean,
    by = 0,
    origin = '50% 50%',
    shadow = false,
  ) => {
    const { w, h, x, y } = art[piece];
    return (
      <Animated.View
        style={[
          styles.piece,
          {
            left: x * u,
            top: y * u,
            width: w * u,
            height: h * u,
            transformOrigin: origin,
            transform: [{ rotate: degrees(step, by) }],
          },
        ]}
      >
        {shadow ? (
          <Shadow piece={piece} lift={6 * u} />
        ) : (
          <Cut piece={piece} on={on} reduced={reduced} />
        )}
      </Animated.View>
    );
  };
  const between = (values: number[]) =>
    flight.interpolate({ inputRange: [0, 0.35, 1], outputRange: values });
  return (
    <Animated.View
      style={[
        styles.piece,
        {
          left,
          top,
          width: 397 * u,
          height: 480 * u,
          transformOrigin: '56% 98%',
          transform: [...shift, { rotate: degrees(step, 4) }] as never,
        },
      ]}
    >
      {/* All shadows go under all parts, so the joints stay hidden. */}
      {[true, false].map((shadow) => (
        <Fragment key={`${shadow}`}>
          {part('tail', painted, -9, '10% 9%', shadow)}
          {part('paw', painted, 11, '88% 45%', shadow)}
          {part(taken ? 'bare' : 'fox', painted, 0, undefined, shadow)}
        </Fragment>
      ))}
      {hat !== undefined && !taken ? part('worn', pins.includes(hat)) : null}
      {taken ? (
        <Animated.View
          style={[
            styles.piece,
            {
              left: art.hat.x * u,
              top: art.hat.y * u,
              width: art.hat.w * u,
              height: art.hat.h * u,
              transform: [
                { translateX: between([0, -20 * u, -140 * u]) },
                { translateY: between([0, -120 * u, -205 * u]) },
                {
                  rotate: flight.interpolate({
                    inputRange: [0, 0.35, 1],
                    outputRange: ['0deg', '12deg', '-28deg'],
                  }),
                },
              ],
            },
          ]}
        >
          <Shadow piece="hat" lift={6 * u} />
          <Cut piece="hat" on reduced={reduced} />
        </Animated.View>
      ) : null}
    </Animated.View>
  );
}

// The shadow is the same cut-out in one flat tone, as paper over paper.
export function Shadow({ piece, lift }: { piece: Piece; lift: number }) {
  return (
    <Image
      source={art[piece].plain}
      fadeDuration={0}
      resizeMode="stretch"
      style={[styles.image, styles.shadow, { left: lift * 0.7, top: lift }]}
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
  const { plain, painted } = art[piece];
  return (
    <>
      <Image
        source={plain}
        fadeDuration={0}
        resizeMode="stretch"
        style={styles.image}
      />
      <Fade on={on} reduced={reduced} style={styles.image}>
        <Image
          source={painted}
          fadeDuration={0}
          resizeMode="stretch"
          style={styles.image}
        />
      </Fade>
    </>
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
    const move = run(value, on ? 1 : 0, 150);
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
  image: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
  },
  shadow: { tintColor: paint.shade, opacity: 0.3 },
});
