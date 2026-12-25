// Music box rules. The caller owns the clock, sound, storage and rendering.
import { levels, radii } from './box-levels.ts';
import { pace, tuning } from './box-tuning.ts';
import { STEP_MS, TURN } from './orbit.ts';

const steps = (seconds: number) => Math.round((seconds * 1000) / STEP_MS);

// wait → play → rest → rewind → finale → wait on the next phase, or done.
export type Stage = 'wait' | 'play' | 'rest' | 'rewind' | 'finale' | 'done';
export type Outcome = 'start' | 'hit' | 'miss' | 'out';
export type Box = {
  from: number; // phase where these touches started
  level: number;
  assisted: boolean;
  tick: number;
  stage: Stage;
  left: number; // steps until a timed stage ends
  travel: number; // distance since the start of the phase, in orbit units
  misses: number;
  pins: readonly number[]; // hole indexes in the order they were placed
  skip: number; // hole already heard on this pass, because of an early touch
  lock: number;
  outcome: Outcome;
  heard: readonly number[]; // holes that sound in this step
  cue: boolean; // the ring reached an empty hole in this step
  taps: readonly number[];
};

export const rules = (box: Pick<Box, 'level' | 'assisted'>) =>
  tuning[box.level][box.assisted ? 'assisted' : 'normal'];
const level = (box: Pick<Box, 'level'>) => levels[box.level];
const speed = (box: Box) => Math.round(TURN / steps(rules(box).turn));

export const track = (box: Pick<Box, 'level' | 'travel'>) =>
  Math.floor(box.travel / TURN) % level(box).tracks;
export const angle = (box: Pick<Box, 'level' | 'travel'>) =>
  (level(box).start * 100 + box.travel) % TURN;

// Turns left before the box stops. A miss costs one more.
export const rope = (box: Box) =>
  rules(box).rope - Math.floor(box.travel / TURN) - box.misses;

export function begin(at: number, assisted: boolean): Box {
  return {
    from: at,
    level: at,
    assisted,
    tick: 0,
    stage: 'wait',
    left: steps(pace.wait),
    travel: 0,
    misses: 0,
    pins: [],
    skip: -1,
    lock: 0,
    outcome: 'start',
    heard: [],
    cue: false,
    taps: [],
  };
}
const again = (box: Box, at: number, outcome: Outcome): Box => ({
  ...begin(at, box.assisted),
  from: box.from,
  tick: box.tick,
  taps: box.taps,
  outcome,
});

// Half of the angle, in orbit units, in which the ring accepts a hole.
export const half = (box: Pick<Box, 'level' | 'assisted'>, on: number) =>
  Math.round((rules(box).reach / radii[on] / Math.PI) * (TURN / 2));

// Hole under the ring, or -1. Holes of the other track never count.
export function under(box: Box): number {
  const on = track(box);
  let best = -1;
  let nearest = half(box, on) + 1;
  level(box).holes.forEach((hole, i) => {
    if (hole.track !== on) return;
    const d = Math.abs(angle(box) - hole.at * 100);
    const distance = Math.min(d, TURN - d);
    if (distance < nearest) [best, nearest] = [i, distance];
  });
  return best;
}
const empty = (box: Box) => {
  const hole = under(box);
  return hole >= 0 && !box.pins.includes(hole);
};

// Pins whose centre the arm passes while moving from one distance to another.
function crossed(box: Box, to: number): number[] {
  const { start, tracks, holes } = level(box);
  const cycle = tracks * TURN;
  return box.pins.filter((i) => {
    const { at, track } = holes[i];
    const first = track * TURN + ((at - start + 360) % 360) * 100;
    return (
      Math.floor((to - first) / cycle) >
      Math.floor((box.travel - first) / cycle)
    );
  });
}

const melody = (box: Box) => box.stage === 'play' || box.stage === 'finale';

// Pins that will sound exactly this many steps from now, so a slow audio
// player can be started early. Zero steps ahead is what the last step heard.
export function soon(box: Box, lead: number): readonly number[] {
  if (lead <= 0) return box.heard;
  if (!melody(box)) return [];
  const to = box.travel + speed(box) * lead;
  if (box.stage === 'finale' && to >= level(box).tracks * TURN) return [];
  const from = { ...box, travel: to - speed(box) };
  return crossed(from, to).filter((i) => i !== box.skip);
}

// Steps until the next pin sounds by itself, or Infinity.
export function ahead(box: Box): number {
  if (!melody(box)) return Infinity;
  const { start, tracks, holes } = level(box);
  const cycle = tracks * TURN;
  let nearest = Infinity;
  for (const i of box.pins) {
    const { at, track } = holes[i];
    const first = track * TURN + ((at - start + 360) % 360) * 100;
    let left = (((first - box.travel) % cycle) + cycle) % cycle || cycle;
    if (i === box.skip) left += cycle;
    if (box.stage === 'finale' && box.travel + left >= cycle) continue;
    nearest = Math.min(nearest, left);
  }
  return Math.ceil(nearest / speed(box));
}

export function step(box: Box): Box {
  if (box.stage === 'done') return box;
  const cycle = level(box).tracks * TURN;
  const next: Box = {
    ...box,
    tick: box.tick + 1,
    lock: Math.max(0, box.lock - 1),
    left: Math.max(0, box.left - 1),
    heard: [],
    cue: false,
  };
  const over = next.left === 0;

  if (box.stage === 'wait') return over ? { ...next, stage: 'play' } : next;
  if (box.stage === 'rest')
    return over ? { ...next, stage: 'rewind', left: steps(pace.rewind) } : next;
  if (box.stage === 'rewind') {
    // Runs at most one turn, silent, to where the melody starts.
    const missing = (TURN - (box.travel % TURN)) % TURN;
    if (over) return { ...next, stage: 'finale', travel: 0, skip: -1 };
    return { ...next, travel: box.travel + Math.ceil(missing / box.left) };
  }

  const travel = box.travel + speed(box);
  const passed = crossed(box, travel);
  if (box.stage === 'finale') {
    if (travel < cycle) return { ...next, travel, heard: passed };
    return box.level + 1 < levels.length
      ? again(next, box.level + 1, 'start')
      : { ...next, stage: 'done' };
  }

  const moved: Box = {
    ...next,
    travel,
    heard: passed.filter((i) => i !== box.skip),
    skip: passed.includes(box.skip) ? -1 : box.skip,
  };
  if (rope(moved) <= 0) return again(moved, box.level, 'out');
  moved.cue =
    empty(moved) &&
    (under(box) !== under(moved) || track(box) !== track(moved));
  return moved;
}

export function tap(box: Box): Box {
  if (box.stage !== 'play' || box.lock > 0) return box;
  const hole = under(box);
  // Touching along with a note that is already there is not a mistake.
  if (hole >= 0 && !empty(box)) return box;
  const tapped: Box = {
    ...box,
    lock: steps(pace.lock),
    taps: [...box.taps, box.tick],
    heard: [],
    cue: false,
  };
  if (hole >= 0) {
    const pins = [...box.pins, hole];
    const { at } = level(box).holes[hole];
    const ahead = (at * 100 - angle(box) + TURN) % TURN;
    const full = pins.length === level(box).holes.length;
    return {
      ...tapped,
      pins,
      outcome: 'hit',
      heard: [hole],
      skip: ahead > 0 && ahead < TURN / 2 ? hole : box.skip,
      ...(full && { stage: 'rest' as const, left: steps(pace.rest) }),
    };
  }
  const popped = box.pins.at(-1);
  const missed: Box = {
    ...tapped,
    pins: box.pins.slice(0, -1),
    misses: box.misses + 1,
    skip: box.skip === popped ? -1 : box.skip,
    outcome: 'miss',
  };
  return rope(missed) <= 0 ? again(missed, box.level, 'out') : missed;
}

export function replay(
  record: Pick<Box, 'from' | 'assisted' | 'tick' | 'taps'>,
): Box {
  let box = begin(record.from, record.assisted);
  let next = 0;
  for (;;) {
    if (record.taps[next] === box.tick) {
      box = tap(box);
      next += 1;
      continue;
    }
    if (box.tick >= record.tick || box.stage === 'done') return box;
    box = step(box);
  }
}

export function describe(box: Box) {
  const total = level(box).holes.length;
  const left = rope(box);
  const turns = left === 1 ? '1 volta' : `${left} voltas`;
  return (
    `Fase ${box.level + 1}. ${box.pins.length} de ${total} notas.` +
    (Number.isFinite(left) ? ` Corda para ${turns}.` : '')
  );
}
