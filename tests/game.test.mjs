import test from 'node:test';
import assert from 'node:assert/strict';
import {
  advance,
  describe,
  play,
  replay,
  restart,
  resume,
  route,
  start,
} from '../src/game/track.ts';
import { motion } from '../src/components/motion.ts';
test('SIG-01 replay, erro e estado terminal', () => {
  const replay = () =>
    [2, 3, 2, 1, 3, 1].reduce(
      (log, key) => [...log, advance(log.at(-1), key)],
      [0],
    );
  assert.deepEqual(replay(), [0, 1, 0, 1, 2, 3, 3]);
  assert.deepEqual(replay(), replay());
});
test('EXP-02 acerto, erro e vitória têm feedback distinto', () => {
  const seen = [2, 3, 2, 1, 3].reduce(
    (log, key) => [...log, play(log.at(-1), key)],
    [start],
  );
  assert.deepEqual(
    seen.map((turn) => turn.feedback),
    ['ready', 'hit', 'miss', 'hit', 'hit', 'win'],
  );
  const marks = new Set(
    ['ready', 'hit', 'miss', 'win', 'resumed'].map(
      (kind) => describe(kind).mark,
    ),
  );
  assert.equal(marks.size, 5, 'cada feedback tem símbolo próprio');
  assert.equal(play(seen.at(-1), 1), seen.at(-1), 'estado terminal estável');
});
test('EXP-04 retomada preserva progresso sem alterar a regra', () => {
  const mid = replay([2, 'resume']);
  assert.deepEqual(mid, { step: 1, round: 1, feedback: 'resumed' });
  assert.equal(play(mid, 1).step, 2);
  assert.equal(resume(start), start, 'sem progresso não há aviso');
  const won = replay([2, 1, 3]);
  assert.equal(resume(won), won, 'vitória permanece até Repetir');
});
test('EXP-05 múltiplas partidas reiniciam progresso e contam rodadas', () => {
  const inputs = [];
  for (let round = 0; round < 5; round++)
    inputs.push(...route, round % 2 ? 'resume' : 3, 'restart');
  const turn = replay(inputs);
  assert.deepEqual(turn, { step: 0, round: 6, feedback: 'ready' });
  assert.deepEqual(replay(inputs), turn, 'replay determinístico');
  assert.equal(restart(turn).round, 7);
});
test('EXP-01 redução de movimento remove toda animação', () => {
  for (const kind of ['ready', 'hit', 'miss', 'win', 'resumed']) {
    assert.deepEqual(motion(kind, true), []);
    for (const frame of motion(kind, false)) assert(frame.ms <= 150);
  }
  assert(motion('miss', false).some((frame) => frame.x !== 0));
  assert.equal(motion('miss', false).at(-1).x, 0, 'termina em repouso');
});
