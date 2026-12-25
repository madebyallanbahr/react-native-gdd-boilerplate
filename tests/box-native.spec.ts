import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { expect, type Page, test } from '@playwright/test';
import ts from 'typescript';

// On a phone the native driver writes animated styles straight to the view and
// React is not told. If a style stops being animated and React believes it
// already has the new value, nothing is sent and the old one stays on screen.
// Browsers hide this, because there React writes every frame. So this page runs
// the real fox over a small react-native that follows the rule of the phone.
const local = createRequire(__filename);
const reactDom = createRequire(local.resolve('react-dom/package.json'));
const compiled = (file: string) =>
  ts.transpileModule(readFileSync(file, 'utf8'), {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      jsx: ts.JsxEmit.ReactJSX,
      esModuleInterop: true,
    },
  }).outputText;
const phone = `
const React = require('react');
const running = new Set();
class Node {
  root() { return this; }
  interpolate(config) { return new Line(this, config); }
}
class Value extends Node {
  constructor(v) { super(); this.react = v; this.view = v; this.native = false; this.views = new Set(); }
  read(side) { return this[side]; }
  setValue(v) { this.react = this.view = v; this.push(); }
  push() { for (const write of this.views) write(); }
}
class Line extends Node {
  constructor(parent, config) { super(); this.parent = parent; this.config = config; }
  root() { return this.parent.root(); }
  read(side) {
    const { inputRange: i, outputRange: o } = this.config;
    const x = this.parent.read(side);
    if (x <= i[0]) return o[0];
    for (let n = 1; n < i.length; n++) if (x <= i[n]) {
      const unit = typeof o[n] === 'string' ? 'deg' : 0;
      const [a, b] = [parseFloat(o[n - 1]), parseFloat(o[n])];
      return a + ((b - a) * (x - i[n - 1])) / (i[n] - i[n - 1]) + unit;
    }
    return o[o.length - 1];
  }
}
const flat = (style) => Array.isArray(style) ? Object.assign({}, ...style.map(flat)) : style || {};
const css = (style, side) => {
  const out = {};
  for (const [key, value] of Object.entries(flat(style))) {
    const read = (v) => (v instanceof Node ? v.read(side) : v);
    if (key === 'transform') out.transform = value.map((t) => Object.entries(t).map(([k, v]) => k + '(' + read(v) + (k.startsWith('translate') ? 'px' : '') + ')')).join(' ');
    else if (key !== 'tintColor') out[key] = read(value);
  }
  return out;
};
const nodes = (style) => Object.values(flat(style)).flatMap((v) => Array.isArray(v) ? v.flatMap((t) => Object.values(t)) : [v]).filter((v) => v instanceof Node);
const host = (tag) => function Host({ style, source, testID, children }) {
  const ref = React.useRef(null);
  const [, sync] = React.useReducer((n) => n + 1, 0);
  React.useLayoutEffect(() => {
    const roots = new Set(nodes(style).map((n) => n.root()));
    const write = () => { if ([...roots].some((r) => r.native)) Object.assign(ref.current.style, Object.fromEntries(Object.entries(css(style, 'view')).map(([k, v]) => [k, typeof v === 'number' && k !== 'opacity' ? v + 'px' : String(v)]))); };
    write.sync = sync;
    roots.forEach((r) => r.views.add(write));
    write();
    return () => roots.forEach((r) => r.views.delete(write));
  });
  return React.createElement(tag, { ref, 'data-testid': testID, 'data-source': source, style: css(style, 'react') }, children);
};
const timing = (value, { toValue, duration }) => {
  let id;
  return {
    start() {
      value.native = true;
      const from = value.view, begin = performance.now();
      const tick = () => {
        const t = Math.min(1, (performance.now() - begin) / duration);
        value.view = from + (toValue - from) * t;
        value.push();
        if (t < 1) id = setTimeout(tick, 16);
        // Only now React learns the value, as on the phone.
        else { value.react = value.view; for (const write of value.views) write.sync(); }
      };
      tick();
    },
    stop() { clearTimeout(id); },
  };
};
module.exports = {
  Animated: { Value, timing, View: host('div'), Image: host('i') },
  View: host('div'), Image: host('i'),
  Easing: { linear: (t) => t },
  Platform: { OS: 'ios' },
  StyleSheet: { create: (s) => s, absoluteFill: {} },
};`;
// The package maps hide these files, so they are read from the folder.
const lib = (name: string, file: string, from = local) =>
  readFileSync(
    join(
      dirname(from.resolve(`${name}/package.json`)),
      `cjs/${file}.production.js`,
    ),
    'utf8',
  );
const files: Record<string, string> = {
  react: lib('react', 'react'),
  'react/jsx-runtime': lib('react', 'react-jsx-runtime'),
  scheduler: lib('scheduler', 'scheduler', reactDom),
  'react-dom': lib('react-dom', 'react-dom'),
  'react-dom/client': lib('react-dom', 'react-dom-client'),
  'react-native': phone,
};
for (const name of ['art', 'colors', 'moves', 'scenes', 'puppet'])
  files[`@/components/box-${name}`] = compiled(
    `src/components/box-${name}.ts${name === 'puppet' ? 'x' : ''}`,
  );

type Show = {
  pins: number[];
  beat: { count: number; next: number };
  level?: number;
  gone?: boolean;
  still?: boolean;
};
async function open(page: Page) {
  await page.clock.install({ time: 0 });
  await page.setContent('<main></main>');
  await page.evaluate((sources) => {
    const cache: Record<string, { exports: Record<string, unknown> }> = {};
    const load = (name: string): Record<string, unknown> => {
      if (name.endsWith('.png'))
        return name.split('/').pop() as unknown as Record<string, unknown>;
      if (cache[name]) return cache[name].exports;
      const module = (cache[name] = { exports: {} });
      new Function('require', 'module', 'exports', 'process', sources[name])(
        load,
        module,
        module.exports,
        { env: { NODE_ENV: 'production' } },
      );
      return module.exports;
    };
    const { createElement } = load('react') as any;
    const { flushSync } = load('react-dom') as any;
    const { Fox } = load('@/components/box-puppet') as any;
    const { scenes } = load('@/components/box-scenes') as any;
    const root = (load('react-dom/client') as any).createRoot(
      document.querySelector('main'),
    );
    const same = (value: number) => value;
    (window as any).show = ({ level = 1, ...props }: any) =>
      flushSync(() =>
        root.render(
          createElement(Fox, {
            ...{ gone: false, still: false, reduced: false, dusty: null },
            ...{ x: same, y: same, u: 1 },
            ...scenes[level].fox,
            ...props,
          }),
        ),
      );
  }, files);
}
const show = (page: Page, props: Show) =>
  page.evaluate(
    (value) => (window as unknown as { show: (v: Show) => void }).show(value),
    props,
  );
// What the eye sees: drawings that are not absent, transparent or cut away.
const seen = (page: Page) =>
  page.evaluate(() => {
    const names = [...document.querySelectorAll<HTMLElement>('[data-source]')]
      .filter((e) => {
        let { left, right, top, bottom } = e.getBoundingClientRect();
        for (let up: HTMLElement | null = e; up; up = up.parentElement) {
          const style = getComputedStyle(up);
          if (Number(style.opacity) === 0) return false;
          if (style.overflow !== 'hidden') continue;
          const cut = up.getBoundingClientRect();
          left = Math.max(left, cut.left);
          right = Math.min(right, cut.right);
          top = Math.max(top, cut.top);
          bottom = Math.min(bottom, cut.bottom);
        }
        return right > left && bottom > top;
      })
      .map((e) => e.dataset.source!.replace(/^caixa-|\.png$/g, ''));
    return {
      foxes: names.filter((name) => name.startsWith('raposa')),
      hats: names.filter((name) => /^(aba|chapeu)/.test(name)),
    };
  });
async function alone(page: Page, when: string, ms: number) {
  for (let t = 0; t <= ms; t += 40) {
    const { foxes, hats } = await seen(page);
    expect(foxes, `${when}, ${t} ms`).toHaveLength(1);
    expect(hats, `${when}, ${t} ms`).toHaveLength(1);
    await page.clock.runFor(40);
  }
}

const all = [0, 1, 2, 3, 4, 5, 6, 7];
// Drawings of the body and of the hat share the name of the pose.
const pose = (name: string) => name.replace(/^(raposa|aba)-/, '');
for (const [level, pins] of [
  [1, all],
  [2, [...all, 8]],
] as const)
  test(`CAI-10 · uma raposa só enquanto dança na fase ${level + 1}`, async ({
    page,
  }) => {
    await open(page);
    await show(page, { level, pins: [], beat: { count: 0, next: Infinity } });
    await alone(page, 'sem cor', 80);
    // The colour enters, and touches cut the dance at every point of it.
    let count = 0;
    for (const cut of [90, 170, 250, 420, 520, 610, 700, 790, 900]) {
      count += 1;
      await show(page, { level, pins: [...pins], beat: { count, next: 833 } });
      await alone(page, `nota ${count}`, cut);
      const { foxes, hats } = await seen(page);
      expect(pose(hats[0]), 'o chapéu segue a cabeça').toBe(pose(foxes[0]));
    }
  });

test('CAI-10 · uma raposa só no erro, na volta da cor e na troca de fase', async ({
  page,
}) => {
  await open(page);
  await show(page, { pins: [], beat: { count: 0, next: Infinity } });
  for (const [i, cut] of [90, 250, 600, 780].entries()) {
    const beat = { count: i + 1, next: 833 };
    await show(page, { pins: all, beat });
    await alone(page, 'dança', cut);
    // A miss takes the colour away in the middle of a move.
    await show(page, { pins: [0, 1], beat });
    await alone(page, 'erro', 400);
    expect((await seen(page)).foxes).toEqual(['raposa-sem-cor']);
  }
  await show(page, { pins: all, beat: { count: 9, next: 833 } });
  await alone(page, 'dança', 200);
  await show(page, { pins: all, beat: { count: 9, next: 833 }, still: true });
  await alone(page, 'troca de fase', 400);
  expect((await seen(page)).foxes).toEqual(['raposa-fica-d']);
});

test('CAI-10 · um chapéu só, da cabeça ao voo e de volta', async ({ page }) => {
  await open(page);
  const pins = [...all, 8];
  const step = (props: Omit<Show, 'level'>) =>
    show(page, { level: 2, ...props });
  await step({ pins: [], beat: { count: 0, next: Infinity } });
  await step({ pins, beat: { count: 2, next: 833 } });
  await alone(page, 'chapéu', 300);
  await step({ pins, beat: { count: 2, next: 833 }, gone: true });
  await alone(page, 'vento', 200);
  await step({ pins, beat: { count: 3, next: 833 }, gone: true });
  await alone(page, 'voo', 2600);
  await step({ pins: [], beat: { count: 3, next: 833 } });
  await alone(page, 'de volta', 200);
});
