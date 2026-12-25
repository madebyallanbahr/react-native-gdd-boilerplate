import test from 'node:test';
import assert from 'node:assert/strict';
import {
  LIVES,
  MAX_CATCH_UP,
  STEP_MS,
  TURN,
  begin,
  drain,
  halfGap,
  open,
  release,
  replay,
  report,
  speed,
  step,
} from '../src/game/orbit.ts';
import { fresh, parse, record } from '../src/game/orbit-save.ts';
import { createStore } from '../src/lib/store.ts';

const until = (run, ready) => {
  for (let i = 0; i < 2000; i++) {
    if (ready(run)) return run;
    run = step(run);
  }
  throw Error('condição não alcançada');
};
const hit = (run) => release(until(run, (r) => open(r) && !r.lock));
const miss = (run) => release(until(run, (r) => !open(r) && !r.lock));

test('ORB-01 acerto pontua, erro custa vida e o terceiro encerra', () => {
  let run = hit(begin(7, false));
  assert.deepEqual([run.score, run.lives, run.outcome], [1, LIVES, 'hit']);
  assert.equal(open(run), false, 'a nova abertura nunca nasce sob o sinal');
  run = miss(miss(run));
  assert.deepEqual([run.lives, run.outcome], [1, 'miss']);
  assert.match(report(run).text, /Resta 1 vida/);
  run = miss(run);
  assert.deepEqual([run.score, run.lives, run.outcome], [1, 0, 'over']);
  assert.equal(step(run), run);
  assert.equal(release(run), run);
});

test('ORB-01 toque duplo não custa vida e esperar não penaliza', () => {
  const run = hit(begin(9, false));
  assert.equal(release(run), run);
  let idle = begin(9, false);
  for (let i = 0; i < 5000; i++) idle = step(idle);
  assert.deepEqual([idle.lives, idle.score, idle.outcome], [LIVES, 0, 'start']);
});

test('ORB-01 velocidade cresce até o limite nos dois modos', () => {
  for (const assisted of [false, true]) {
    const at = (score) => speed({ assisted, score });
    assert(at(5) > at(0));
    assert.equal(at(500), at(501));
    const window = (2 * halfGap(assisted) * STEP_MS) / at(500);
    assert(window >= (assisted ? 600 : 120), `janela de ${window} ms`);
  }
});

test('ORB-02 replay por semente e toques reproduz a partida', () => {
  for (const assisted of [false, true]) {
    let run = begin(1234, assisted);
    for (const act of [hit, hit, miss, hit, miss, hit, miss]) run = act(run);
    assert.equal(run.outcome, 'over');
    assert.deepEqual(replay(run), run);
    const other = replay({ ...run, seed: 1235 });
    assert.notDeepEqual(other, run);
  }
  let partial = hit(begin(5, false));
  for (let i = 0; i < 40; i++) partial = step(partial);
  assert.deepEqual(replay(partial), partial);
});

test('ORB-02 aberturas ficam entre um e três quartos de volta à frente', () => {
  for (let seed = 0; seed < 500; seed++) {
    const { gap } = begin(seed, false);
    assert(gap >= TURN / 4 && gap < (3 * TURN) / 4);
  }
});

test('ORB-02 relógio fixo independe da taxa e limita recuperação', () => {
  const total = (frames) => {
    let rest = 0;
    let steps = 0;
    for (const ms of frames) {
      const result = drain(rest, ms);
      rest = result.rest;
      steps += result.count;
    }
    return steps;
  };
  const at = (fps) => total(Array(fps * 2).fill(1000 / fps));
  for (const fps of [30, 60, 90, 120]) assert(Math.abs(at(fps) - 240) <= 1);
  assert.deepEqual(drain(0, 60000), { count: MAX_CATCH_UP, rest: 0 });
  assert.equal(drain(0, -5).count, 0);
});

test('ORB-03 aviso assistido toca uma vez por entrada, com tempo de reação', () => {
  let run = until(begin(3, true), (r) => r.cues === 1);
  let ticks = 0;
  while (open(run)) {
    run = step(run);
    ticks += 1;
    assert.equal(run.cues, 1);
  }
  assert(ticks * STEP_MS > 900);
  assert.equal(until(run, (r) => r.cues === 2).cues, 2);
});

test('ORB-04 dados salvos inválidos voltam ao padrão', () => {
  for (const raw of [null, '', '{', '[]', 'null', '{"version":2}'])
    assert.deepEqual(parse(raw), fresh);
  const odd = parse(
    '{"version":1,"best":{"normal":-4,"assisted":"9"},"sound":0,"assisted":true}',
  );
  assert.deepEqual(odd, { ...fresh, assisted: true });
  assert.deepEqual(parse(JSON.stringify(odd)), odd);
});

test('ORB-04 recorde separado por modo e só cresce', () => {
  const save = record(fresh, 5, true);
  assert.deepEqual(save.best, { normal: 0, assisted: 5 });
  assert.equal(record(save, 5, true), save);
  assert.equal(record(save, 3, true), save);
});

test('ORB-04 gravações em ordem e falha de disco sem interromper', async () => {
  const data = new Map();
  let slow = 5;
  const backend = {
    getItem: async (key) => data.get(key) ?? null,
    setItem: async (key, value) => {
      await new Promise((done) => setTimeout(done, slow--));
      data.set(key, value);
    },
  };
  const store = createStore(backend, 'k', parse);
  const values = [1, 2, 3].map((n) => record(fresh, n, false));
  assert.deepEqual(await Promise.all(values.map(store.save)), [
    true,
    true,
    true,
  ]);
  assert.deepEqual(await store.load(), values[2]);
  const broken = createStore(
    {
      getItem: () => Promise.reject(Error('disco')),
      setItem: () => Promise.reject(Error('cheio')),
    },
    'k',
    parse,
  );
  assert.deepEqual(await broken.load(), fresh);
  assert.equal(await broken.save(fresh), false);
});
