// Puppets and effects move at 12 drawings per second. The disc and the arm stay
// smooth, because they are the rhythm. A move is a list with one value for each
// drawing.
export const FPS = 12;
export const DRAWING = 1000 / FPS;
export type Side = 'd' | 'e';
export type Pose =
  | 'fica-d'
  | 'fica-e'
  | 'pousa-d'
  | 'pousa-e'
  | 'volta-d'
  | 'volta-e'
  | 'arma'
  | 'salta'
  | 'ar';
export const poses: Pose[] = [
  'fica-d',
  'fica-e',
  'pousa-d',
  'pousa-e',
  'volta-d',
  'volta-e',
  'arma',
  'salta',
  'ar',
];
// Height of the feet, in stage units.
export const lift = (pose: Pose) =>
  pose === 'salta' ? 30 : pose === 'ar' ? 38 : 0;

// The fox lands on the note that sounds now. When the next one is known it
// crouches and leaps, to land again exactly on it.
export function dance(side: Side, next: number): Pose[] {
  const land: Pose[] = [`pousa-${side}`, `volta-${side}`, `fica-${side}`];
  const count = Math.round(next / DRAWING);
  // Far or unknown: it stays, still, until something sounds.
  if (!Number.isFinite(count) || count > 60 || count < 3) return land;
  const leap: Pose[] =
    count >= 6
      ? ['arma', 'salta', 'ar']
      : count >= 4
        ? ['salta', 'ar']
        : ['ar'];
  const stay = count - leap.length;
  return [
    ...Array.from({ length: stay }, (_, i) => land[Math.min(i, 2)]),
    ...leap,
    // If the note did not come, it lands anyway.
    ...land,
  ];
}

// Turns a list of drawings into the ranges of an interpolation that jumps from
// one value to the next, with nothing in between.
export function drawn(values: readonly number[]) {
  const inputRange = [0];
  const outputRange = [values[0]];
  for (let i = 1; i < values.length; i++) {
    if (values[i] === values[i - 1]) continue;
    inputRange.push(i - 0.001, i);
    outputRange.push(values[i - 1], values[i]);
  }
  inputRange.push(values.length);
  outputRange.push(values[values.length - 1]);
  return { inputRange, outputRange, extrapolate: 'clamp' as const };
}

// A smooth flash, from 1 to 0, seen in four drawings.
export const flash = (full: number) => ({
  inputRange: [0, 0.249, 0.25, 0.499, 0.5, 0.749, 0.75, 1],
  outputRange: [0, 0, 0.25, 0.25, 0.6, 0.6, 1, 1].map((v) => v * full),
});

// The iris closes on the old scene, stays shut while they change, and opens.
export const iris = {
  holes: [0.6, 0.38, 0.2, 0.08],
  shut: 2,
  get length() {
    return this.holes.length * 2 + this.shut;
  },
};
