import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PNG } from 'pngjs';
import {
  dance,
  DRAWING,
  drawn,
  flash,
  lift,
  poses,
} from '../src/components/box-moves.ts';
import {
  cuts,
  frame,
  press,
  scenes,
  sole,
  TALL,
} from '../src/components/box-scenes.ts';

const source = readFileSync('src/components/box-art.ts', 'utf8');
const image = (file) =>
  PNG.sync.read(
    readFileSync(new URL(`../assets/game/${file}`, import.meta.url)),
  );
const body = source.slice(source.indexOf('export const art'));
const plain = Object.fromEntries(
  Object.keys(cuts).map((piece) => [
    piece,
    image(
      new RegExp(
        `\\b${piece}: \\{\\s*plain: require\\('[^']*/([^/']+)'\\)`,
      ).exec(body)[1],
    ),
  ]),
);
// Paper is solid. The shadows that come in the same image are not.
const solid = (png, x, y) => {
  const [column, row] = [Math.round(x), Math.round(y)];
  if (column < 0 || row < 0 || column >= png.width || row >= png.height)
    return false;
  return png.data[4 * (row * png.width + column) + 3] >= 200;
};
// Stage sizes of phones, tablets, landscape and the pause page.
const sizes = [
  [320, 341],
  [390, 506],
  [440, 574],
  [768, 614],
  [422, 390],
  [390, 278],
];

// Points along a base, away from its corners.
function along(base) {
  return base.slice(1).flatMap(([x1, y1], i) => {
    const [x0, y0] = base[i];
    if (Math.abs(x1 - x0) < 6) return [];
    return [0.15, 0.5, 0.85].map((t) => [
      x0 + (x1 - x0) * t,
      y0 + (y1 - y0) * t,
    ]);
  });
}
// Everything wrong with how a piece stands: its image must end where the data
// says, and that line must be on the ground, at rest and while it moves.
function floats(prop, scene) {
  const errors = [];
  const { w, h, base } = cuts[prop.piece];
  const s = prop.scale ?? 1;
  const png = plain[prop.piece];
  const k = png.width / w;
  for (const [x, y] of along(base)) {
    if (!solid(png, x * k, (y - 5) * k)) errors.push(`vazio acima de ${x}`);
    if (solid(png, x * k, (y + 6) * k)) errors.push(`papel abaixo de ${x}`);
  }
  for (const [x, y] of base)
    for (const v of [0, 0.25, 0.6, 1]) {
      let below = y;
      if (prop.move === 'press') below = h - (h - y) * (1 - press * v);
      if (prop.move === 'turn') {
        const a = (prop.by * v * Math.PI) / 180;
        const [px, py] = prop.pivot;
        below = py + (x - px) * Math.sin(a) + (y - py) * Math.cos(a);
        if (y - below > 1.5) errors.push(`sai do chão ao girar: ${x}`);
      }
      const at = prop.at[1] + below * s;
      for (const [width, height] of sizes) {
        const view = frame(width, height);
        if (view.y(at) < view.y(scene.horizon))
          errors.push(`base acima do chão em ${width}×${height}`);
      }
    }
  return errors;
}

const standing = scenes.flatMap((scene, i) =>
  [...scene.back, ...scene.front]
    .filter((prop) => cuts[prop.piece].base)
    .map((prop) => ({ prop, scene, name: `fase ${i + 1}, ${prop.piece}` })),
);

test('CAI-10 nenhuma peça de chão flutua, parada ou em movimento', () => {
  assert.equal(standing.length, 11);
  for (const { prop, scene, name } of standing)
    assert.deepEqual(floats(prop, scene), [], name);
});

test('CAI-10 a verificação acusa uma peça levantada ou girada', () => {
  const { prop, scene } = standing.find(({ prop }) => prop.piece === 'far');
  const [x, y] = prop.at;
  assert.notDeepEqual(floats({ ...prop, at: [x, y - 40] }, scene), []);
  const tilted = { ...prop, move: 'turn', by: -10, pivot: [16, 125] };
  assert.notDeepEqual(floats(tilted, scene), []);
});

test('CAI-10 sombra de figura fica sob o pé', () => {
  const figures = standing.filter(({ prop }) => prop.spot);
  assert.equal(figures.length, 2);
  for (const { prop, name } of figures) {
    const { base } = cuts[prop.piece];
    const foot = (base[0][0] + base[1][0]) / 2;
    const [x, y, w] = prop.spot;
    assert.ok(Math.abs(prop.at[0] + foot - x) < w / 4, name);
    assert.ok(Math.abs(prop.at[1] + base[0][1] - y) < 6, name);
  }
});

test('CAI-10 o pé da raposa pousa no mesmo chão em todas as poses', () => {
  const list = source.slice(
    source.indexOf('export const fox'),
    source.indexOf('export const hat'),
  );
  for (const pose of ['plain', ...poses]) {
    const found = new RegExp(
      `'?${pose}'?: \\{\\s*w: ([\\d.-]+),\\s*h: ([\\d.-]+),\\s*x: ([\\d.-]+),\\s*y: ([\\d.-]+),\\s*source: require\\('[^']*/([^/']+)'\\)`,
    ).exec(list);
    const [w, , x, y] = found.slice(1, 5).map(Number);
    const png = image(found[5]);
    const k = png.width / w;
    let low = 0;
    for (let c = sole[0] - 22; c < sole[0] + 14; c++)
      for (let row = png.height - 1; row > low; row--)
        if (solid(png, (c - x) * k, row)) low = row;
    const foot = y + low / k;
    assert.ok(Math.abs(foot - sole[1]) < 4, `${pose}: ${foot}`);
  }
  for (const { fox } of scenes)
    if (fox) assert.ok(Math.abs(fox.at[1] + sole[1] - fox.floor) < 2);
});

test('CAI-10 a raposa pousa na nota e salta para a próxima', () => {
  for (let count = 3; count <= 60; count++) {
    const moves = dance('d', count * DRAWING);
    assert.equal(moves[0], 'pousa-d');
    assert.equal(moves[count - 1], 'ar', `${count} quadros`);
    assert.equal(moves[count], 'pousa-d', 'pousa mesmo sem a nota');
    assert.equal(lift(moves.at(-1)), 0);
  }
  for (const next of [Infinity, 100])
    assert.ok(dance('e', next).every((pose) => lift(pose) === 0));
});

test('CAI-10 os desenhos trocam de uma vez, sem meio-termo', () => {
  assert.deepEqual(drawn([1, 1, 0]), {
    inputRange: [0, 1.999999, 2, 3],
    outputRange: [1, 1, 0, 0],
    extrapolate: 'clamp',
  });
  for (const values of [[1], [0, 1, 0], flash(3).inputRange]) {
    const { inputRange } = drawn(values);
    for (let i = 1; i < inputRange.length; i++)
      assert.ok(inputRange[i] > inputRange[i - 1]);
  }
});

test('CAI-09 a raposa e a hospedaria cabem em todos os palcos', () => {
  for (const [width, height] of sizes) {
    const view = frame(width, height);
    assert.ok(view.u * 900 >= width - 0.01, 'a rua cobre a largura');
    assert.ok(view.y(540) >= 0, `chapéu em ${width}×${height}`);
    assert.ok(Math.abs(view.y(TALL) - height) < 0.01);
    for (const { moonAt } of scenes)
      assert.ok(view.y(view.moon(moonAt[1]) - 88) >= 0, 'lua inteira');
  }
});
