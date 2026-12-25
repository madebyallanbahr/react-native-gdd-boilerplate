// Fixed-step timing game. The caller owns the clock, storage and rendering.
export const TURN = 36000; // 100 units per degree
export const STEP_MS = 1000 / 120;
export const MAX_CATCH_UP = 12; // 100 ms per frame; longer stalls slow time.
export const LIVES = 3;
const LOCK = 30; // 250 ms without input after a tap, against double taps.

const tuning = {
  normal: { half: 2000, speed: 125, gain: 4, max: 250 },
  assisted: { half: 3500, speed: 60, gain: 1, max: 90 },
};

export type Outcome = 'start' | 'hit' | 'miss' | 'over';
export type Run = {
  seed: number;
  assisted: boolean;
  random: number;
  tick: number;
  angle: number;
  gap: number;
  score: number;
  lives: number;
  lock: number;
  cues: number;
  outcome: Outcome;
  taps: readonly number[];
};

const rules = (assisted: boolean) => tuning[assisted ? 'assisted' : 'normal'];
export const halfGap = (assisted: boolean) => rules(assisted).half;
export const speed = (run: Pick<Run, 'assisted' | 'score'>) => {
  const { speed, gain, max } = rules(run.assisted);
  return Math.min(max, speed + gain * run.score);
};
const distance = (a: number, b: number) => {
  const d = Math.abs(a - b) % TURN;
  return Math.min(d, TURN - d);
};
export const open = (run: Run) =>
  distance(run.angle, run.gap) <= halfGap(run.assisted);

// Mulberry32: integer state, same sequence on every JavaScript engine.
function draw(state: number): [number, number] {
  const next = (state + 0x6d2b79f5) >>> 0;
  let t = Math.imul(next ^ (next >>> 15), next | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return [next, ((t ^ (t >>> 14)) >>> 0) / 4294967296];
}

// The next gap is a quarter to three quarters of a turn ahead.
function place(run: Run): Run {
  const [random, value] = draw(run.random);
  const ahead = TURN / 4 + Math.floor((value * TURN) / 2);
  return { ...run, random, gap: (run.angle + ahead) % TURN };
}

export function begin(seed: number, assisted: boolean): Run {
  return place({
    seed: seed >>> 0,
    assisted,
    random: seed >>> 0,
    tick: 0,
    angle: 0,
    gap: 0,
    score: 0,
    lives: LIVES,
    lock: 0,
    cues: 0,
    outcome: 'start',
    taps: [],
  });
}

// cues counts entries into the gap, so the caller can play each one once.
export function step(run: Run): Run {
  if (run.outcome === 'over') return run;
  const next = {
    ...run,
    tick: run.tick + 1,
    lock: Math.max(0, run.lock - 1),
    angle: (run.angle + speed(run)) % TURN,
  };
  if (!open(run) && open(next)) next.cues += 1;
  return next;
}

export function release(run: Run): Run {
  if (run.outcome === 'over' || run.lock > 0) return run;
  const tapped = { ...run, lock: LOCK, taps: [...run.taps, run.tick] };
  if (open(run))
    return place({ ...tapped, score: run.score + 1, outcome: 'hit' });
  const lives = run.lives - 1;
  return { ...tapped, lives, outcome: lives === 0 ? 'over' : 'miss' };
}

export function replay(
  record: Pick<Run, 'seed' | 'assisted' | 'tick' | 'taps'>,
): Run {
  let run = begin(record.seed, record.assisted);
  let next = 0;
  for (;;) {
    if (record.taps[next] === run.tick) {
      run = release(run);
      next += 1;
      continue;
    }
    if (run.tick >= record.tick || run.outcome === 'over') return run;
    run = step(run);
  }
}

// Converts elapsed time into whole steps and drops what exceeds the limit.
export function drain(rest: number, elapsed: number) {
  const total = rest + Math.max(0, elapsed);
  const count = Math.floor(total / STEP_MS);
  return count > MAX_CATCH_UP
    ? { count: MAX_CATCH_UP, rest: 0 }
    : { count, rest: total - count * STEP_MS };
}

export function report(run: Run) {
  const lives =
    run.lives === 1 ? 'Resta 1 vida.' : `Restam ${run.lives} vidas.`;
  return {
    start: {
      mark: '•',
      text: run.assisted
        ? 'Libere quando ouvir ou sentir o aviso.'
        : 'Libere o sinal quando ele cruzar a abertura.',
    },
    hit: { mark: '✓', text: `Enviado. Total ${run.score}.` },
    miss: { mark: '✕', text: `Fora da abertura. ${lives}` },
    over: { mark: '■', text: `Fora da abertura. Total ${run.score}.` },
  }[run.outcome];
}
