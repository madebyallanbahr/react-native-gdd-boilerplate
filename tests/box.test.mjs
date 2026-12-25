import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ahead,
  angle,
  begin,
  describe,
  half,
  replay,
  rope,
  rules,
  soon,
  step,
  tap,
  track,
  under,
} from '../src/game/box.ts';
import { levels } from '../src/game/box-levels.ts';
import { defaults, parse } from '../src/game/box-save.ts';
import { lead, tuning } from '../src/game/box-tuning.ts';
import { STEP_MS, TURN } from '../src/game/orbit.ts';

const all = levels.flatMap((_, level) =>
  [false, true].map((assisted) => ({ level, assisted })),
);
const until = (box, ready, seen = []) => {
  for (let i = 0; i < 20000; i++) {
    if (ready(box)) return box;
    box = step(box);
    seen.push(...box.heard);
  }
  throw Error('condição não alcançada');
};
const fresh = (level, assisted = false) =>
  until(begin(level, assisted), (b) => b.stage === 'play');
const free = (b) => under(b) >= 0 && !b.pins.includes(under(b)) && !b.lock;
const over = (hole) => (b) => under(b) === hole && !b.lock;
const hit = (box) => tap(until(box, free));
const miss = (box) => tap(until(box, (b) => under(b) < 0 && !b.lock));

test('CAI-01 discos têm 4, 8 e 9 furos nos ângulos aprovados', () => {
  const on = (level, track) =>
    levels[level].holes.filter((h) => h.track === track).map((h) => h.at);
  assert.deepEqual(on(0, 0), [0, 90, 180, 270]);
  assert.deepEqual(on(1, 0), [0, 60, 90, 150, 180, 240, 270, 315]);
  assert.deepEqual(on(2, 0), [0, 45, 120, 165, 240, 285]);
  assert.deepEqual(on(2, 1), [80, 200, 320]);
});

test('CAI-01 qualquer furo vazio vale, em qualquer ordem', () => {
  for (const { level, assisted } of all)
    for (let hole = 0; hole < levels[level].holes.length; hole++) {
      const box = tap(until(fresh(level, assisted), over(hole)));
      assert.deepEqual([box.pins, box.outcome], [[hole], 'hit']);
      assert.deepEqual(box.heard, [hole], 'soa no toque');
    }
});

test('CAI-01 alvos não se sobrepõem nem cruzam a troca de trilho', () => {
  for (const { level, assisted } of all) {
    const { holes, start, tracks } = levels[level];
    for (let on = 0; on < tracks; on++) {
      const reach = half({ level, assisted }, on);
      const at = holes.filter((h) => h.track === on).map((h) => h.at * 100);
      at.forEach((a, i) => {
        const b = i + 1 < at.length ? at[i + 1] : at[0] + TURN;
        assert(b - a > 2 * reach, `fase ${level + 1}: alvos ${a} e ${b}`);
        const d = Math.abs(a - start * 100);
        assert(Math.min(d, TURN - d) > reach, `fase ${level + 1}: início`);
      });
    }
  }
});

test('CAI-02 nota encaixada soa uma vez por passagem', () => {
  for (const { level, assisted } of all)
    for (const early of [true, false]) {
      let box = until(fresh(level, assisted), over(1));
      if (!early) while (under(step(box)) === 1) box = step(box);
      const { tracks } = levels[level];
      const heard = [];
      box = tap(box);
      const goal = box.travel + (3 * tracks + 0.25) * TURN;
      until(box, (b) => b.travel >= goal || b.misses, heard);
      assert.deepEqual(heard, [1, 1, 1], `fase ${level + 1}, cedo ${early}`);
    }
});

test('CAI-03 erro abafa, solta o último pino e gasta uma volta', () => {
  let box = hit(hit(fresh(1)));
  const [first] = box.pins;
  const left = rope(box);
  box = until(box, (b) => under(b) < 0 && !b.lock);
  const missed = tap(box);
  assert.deepEqual([missed.pins, missed.outcome], [[first], 'miss']);
  assert.equal(rope(missed), rope(box) - 1);
  assert(rope(missed) < left);
  assert.deepEqual(missed.heard, []);
  assert.equal(tap(missed), missed, 'toque duplo não conta de novo');
  assert.deepEqual(miss(missed).pins, []);
});

test('CAI-03 tocar junto de uma nota já encaixada não é erro', () => {
  const box = tap(until(fresh(0), over(0)));
  const back = until(step(until(box, (b) => under(b) < 0)), over(0));
  assert.equal(tap(back), back);
});

test('CAI-04 a corda acaba e a fase recomeça na hora', () => {
  for (const level of [1, 2]) {
    const limit = tuning[level].normal.rope;
    const idle = until(hit(fresh(level)), (b) => b.outcome === 'out');
    assert.deepEqual([idle.level, idle.pins, idle.stage], [level, [], 'wait']);
    assert.equal(rope(idle), limit);
    let box = fresh(level);
    for (let i = 0; i < limit && box.outcome !== 'out'; i++) box = miss(box);
    assert.deepEqual([box.outcome, rope(box)], ['out', limit]);
  }
});

test('CAI-04 fase 1 e modo assistido não têm limite', () => {
  for (const box of [fresh(0), fresh(1, true), fresh(2, true)]) {
    let next = box;
    for (let i = 0; i < 30; i++) next = miss(next);
    next = until(next, (b) => b.travel > 20 * TURN);
    assert.equal(next.outcome, 'miss');
    assert.equal(rope(next), Infinity);
    assert.doesNotMatch(describe(next), /Corda/);
  }
});

test('CAI-05 fase 3 troca de trilho a cada volta', () => {
  let box = fresh(2);
  const seen = [track(box)];
  const goal = 4 * TURN;
  while (box.travel < goal && box.outcome !== 'out') {
    box = step(box);
    if (track(box) !== seen.at(-1)) {
      seen.push(track(box));
      const off = Math.abs(angle(box) - levels[2].start * 100);
      assert(off < 100, 'troca no ponto de início');
    }
  }
  assert.deepEqual(seen, [0, 1, 0, 1, 0]);
});

test('CAI-06 disco completo toca a melodia inteira e segue', () => {
  for (const { level, assisted } of all) {
    const { holes } = levels[level];
    let box = fresh(level, assisted);
    while (box.stage === 'play') box = hit(box);
    assert.equal(box.pins.length, holes.length);
    assert.equal(tap(box), box);
    const silent = [];
    box = until(box, (b) => b.stage === 'finale', silent);
    assert.deepEqual(silent, [], 'rebobina sem som');
    const heard = [];
    box = until(box, (b) => b.stage !== 'finale', heard);
    const order = holes.map((_, i) => i);
    // The melody starts at the first hole after the arm leaves its rest.
    assert.deepEqual(heard, order);
    if (level < levels.length - 1)
      assert.deepEqual(
        [box.level, box.stage, box.pins],
        [level + 1, 'wait', []],
      );
    else {
      assert.equal(box.stage, 'done');
      assert.equal(step(box), box);
    }
  }
});

test('CAI-06 as três fases cabem na corda com um acerto por volta', () => {
  let box = begin(0, false);
  while (box.stage !== 'done') {
    box = step(box);
    if (box.stage === 'play' && free(box)) box = tap(box);
    assert.notEqual(box.outcome, 'out');
  }
  assert.equal(box.level, 2);
});

test('CAI-07 mesmos toques reproduzem a mesma partida', () => {
  let box = begin(0, false);
  let n = 0;
  while (box.stage !== 'done' && box.tick < 60000) {
    box = step(box);
    const good = box.stage === 'play' && free(box);
    const bad = box.stage === 'play' && under(box) < 0 && !box.lock;
    if (good || (bad && ++n % 700 === 0)) box = tap(box);
  }
  assert.equal(box.stage, 'done');
  assert(n > 700, 'a partida inclui erros');
  assert.deepEqual(replay(box), box);
});

test('CAI-08 modo assistido avisa na entrada e dá tempo de reagir', () => {
  for (let level = 0; level < levels.length; level++) {
    let box = fresh(level, true);
    let cues = 0;
    while (box.travel < levels[level].tracks * TURN) {
      box = step(box);
      if (!box.cue) continue;
      cues += 1;
      let late = box;
      for (let ms = 0; ms < 550; ms += STEP_MS) late = step(late);
      assert.equal(tap(late).outcome, 'hit', `fase ${level + 1}`);
    }
    assert.equal(cues, levels[level].holes.length);
    const slower = rules({ level, assisted: true });
    const normal = rules({ level, assisted: false });
    assert(slower.turn > normal.turn && slower.reach > normal.reach);
  }
});

test('CAI-08 ajustes gravados toleram dado danificado', () => {
  for (const raw of [null, '', '{', '[]', 'null', '{"sound":"x"}'])
    assert.deepEqual(parse(raw), defaults);
  assert.deepEqual(parse('{"assisted":true,"sound":false}'), {
    assisted: true,
    sound: false,
    vibration: true,
  });
});

test('CAI-02 o som antecipado sai na nota certa, uma vez cada', () => {
  for (const { level, assisted } of all)
    for (const early of [0, 10, 24]) {
      let box = fresh(level, assisted);
      for (let i = 0; i < 3; i++) box = hit(box);
      const [heard, sent] = [[], []];
      const from = box.tick;
      while (box.stage !== 'done' && box.tick < from + 6000) {
        // The lead looks at the same phase, before any touch changes it.
        const before = box;
        box =
          box.stage === 'play' && box.tick === from + 2600
            ? hit(box)
            : step(box);
        if (box === before) break;
        for (const hole of soon(box, early))
          sent.push([hole, box.tick + early]);
        for (const hole of box.heard) heard.push([hole, box.tick]);
        if (box.level !== level || box.outcome === 'out') break;
      }
      const end = box.tick - early;
      const cut = (list) =>
        list.filter(([, at]) => at > from + early && at < end);
      // The note of the touch itself is never sent early.
      const touched = cut(heard).filter(
        ([hole, at]) => !sent.some((s) => s[0] === hole && s[1] === at),
      );
      assert.ok(touched.length <= 1, `${level} ${early}`);
      for (const [hole, at] of cut(sent))
        assert.ok(
          heard.some((h) => h[0] === hole && h[1] === at),
          `fantasma ${hole} na fase ${level + 1}`,
        );
    }
});

test('CAI-02 a antecipação cabe antes da primeira nota da melodia', () => {
  const steps = Math.ceil((lead.most * 1000) / STEP_MS);
  for (const { level, assisted } of all) {
    let box = fresh(level, assisted);
    while (box.stage === 'play') box = hit(box);
    box = until(box, (b) => b.stage === 'finale');
    const sent = [];
    while (box.stage === 'finale' && box.level === level) {
      sent.push(...soon(box, steps));
      box = step(box);
    }
    assert.equal(sent.length, levels[level].holes.length);
  }
});

test('CAI-10 o tempo até a próxima nota é o que o laço cumpre', () => {
  for (const { level, assisted } of all) {
    let box = fresh(level, assisted);
    assert.equal(ahead(box), Infinity);
    for (let i = 0; i < 3; i++) box = hit(box);
    const wait = ahead(box);
    const from = box.tick;
    box = until(step(box), (b) => b.heard.length > 0 || b.outcome === 'out');
    if (box.outcome !== 'out')
      assert.ok(Math.abs(box.tick - from - wait) <= 1, `${level}`);
  }
});
