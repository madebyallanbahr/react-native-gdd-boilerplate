// One turn per input. The caller owns storage and rendering.
export const route = [2, 1, 3] as const;
export function advance(step: number, pad: number) {
  if (step === route.length) return step;
  return route[step] === pad ? step + 1 : 0;
}

// Feedback is derived from the same transition so replays stay exact.
export type Feedback = 'ready' | 'hit' | 'miss' | 'win' | 'resumed';
export type Turn = { step: number; round: number; feedback: Feedback };
export const start: Turn = { step: 0, round: 1, feedback: 'ready' };

export function play(turn: Turn, pad: number): Turn {
  if (turn.step === route.length) return turn;
  const step = advance(turn.step, pad);
  const feedback = step === 0 ? 'miss' : step === route.length ? 'win' : 'hit';
  return { ...turn, step, feedback };
}

export function restart(turn: Turn): Turn {
  return { step: 0, round: turn.round + 1, feedback: 'ready' };
}

// Returning from background keeps progress and only tells the player so.
export function resume(turn: Turn): Turn {
  if (turn.step === 0 || turn.step === route.length) return turn;
  return { ...turn, feedback: 'resumed' };
}

export function replay(inputs: readonly (number | 'restart' | 'resume')[]) {
  return inputs.reduce<Turn>(
    (turn, input) =>
      input === 'restart'
        ? restart(turn)
        : input === 'resume'
          ? resume(turn)
          : play(turn, input),
    start,
  );
}

const copy: Record<Feedback, string> = {
  ready: 'Comece pelo primeiro número da sequência.',
  hit: 'Acerto. Continue a sequência.',
  miss: 'Erro. A sequência recomeçou do início.',
  win: 'Sequência completa.',
  resumed: 'Partida retomada de onde parou.',
};
const marks: Record<Feedback, string> = {
  ready: '•',
  hit: '✓',
  miss: '✕',
  win: '★',
  resumed: '↻',
};
export function describe(feedback: Feedback) {
  return { text: copy[feedback], mark: marks[feedback] };
}
