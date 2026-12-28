import assert from 'node:assert/strict';
import { Buffer } from 'node:buffer';
import { existsSync, readFileSync, readdirSync, readlinkSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';
import { PNG } from 'pngjs';
import { inspectMp3, measure } from '../scripts/assets.mjs';
import { check, choose } from '../scripts/art/fetch.mjs';
import { plan } from '../scripts/capture.mjs';
import { addresses, picture } from '../scripts/phone.mjs';
import { frame, guess, levels, shrink, watch } from '../src/lib/graphics.ts';

const skills = readdirSync('.agents/skills');

test('PRO-01 cada skill se encontra, se descreve e aponta para o que existe', () => {
  const guide = readFileSync('AGENTS.md', 'utf8');
  for (const name of skills) {
    const folder = join('.agents/skills', name);
    const text = readFileSync(join(folder, 'SKILL.md'), 'utf8');
    const [, id, about] =
      /^---\nname: (.+)\ndescription: (.+)\n---\n/.exec(text) ?? [];
    assert.equal(id, name);
    assert.ok(about.length > 40 && about.length <= 1024, name);
    assert.equal(
      readlinkSync(join('.claude/skills', name)),
      `../../.agents/skills/${name}`,
    );
    assert.ok(guide.includes(`| ${name} |`), `${name} fora do AGENTS.md`);
    for (const file of readdirSync(folder).filter((f) => f.endsWith('.md'))) {
      const page = readFileSync(join(folder, file), 'utf8');
      for (const [, link] of page.matchAll(/\]\((?!https?:)([^)#]+)/g))
        assert.ok(existsSync(join(folder, link)), `${name}: ${link}`);
      for (const [path] of page.matchAll(
        /\b(?:docs|scripts|src|tests)\/[\w./-]+\.\w+/g,
      ))
        assert.ok(existsSync(path), `${name}: ${path}`);
      for (const [, script] of page.matchAll(/pnpm run ([\w:]+)/g))
        assert.ok(
          JSON.parse(readFileSync('package.json')).scripts[script],
          `${name}: ${script}`,
        );
    }
  }
});

test('PRO-10 o brief diz quem responde, pergunta o mesmo e aponta para o que existe', () => {
  const guide = readFileSync('docs/BRIEF.md', 'utf8');
  const form = readFileSync('docs/templates/BRIEF.md', 'utf8');
  const items = guide.match(/^- \[ \] .+/gm);
  assert.ok(items.length > 30);
  for (const item of items)
    assert.match(item, /^- \[ \] \*\*(Dono|IA|Prova)\*\* /);
  assert.equal(
    guide.match(/^\| \d \|/gm).length,
    form.match(/^\d\. /gm).length,
  );
  for (const gate of [1, 2, 3, 4]) {
    const stage = guide.split(`### ${gate}. `)[1].split('\n##')[0];
    assert.match(stage, /\*\*Dono\*\* Aprovação escrita/);
  }
  for (const [page, folder] of [
    [guide, 'docs'],
    [form, 'docs/templates'],
  ])
    for (const [, link] of page.matchAll(/\]\((?!https?:)([^)#]+)/g))
      assert.ok(existsSync(join(folder, link)), link);
  for (const path of [
    'AGENTS.md',
    'README.md',
    '.agents/skills/grill-me/SKILL.md',
    '.agents/skills/game-change/SKILL.md',
  ])
    assert.match(readFileSync(path, 'utf8'), /docs\/BRIEF\.md/, path);
});

const wav = (volume, count = 4000) => {
  const b = Buffer.alloc(44 + count * 2);
  b.write('RIFF', 0);
  b.write('WAVEfmt ', 8);
  b.writeUInt16LE(1, 20);
  b.writeUInt16LE(1, 22);
  b.writeUInt32LE(22050, 24);
  b.writeUInt16LE(16, 34);
  b.write('data', 36);
  b.writeUInt32LE(count * 2, 40);
  for (let i = 0; i < count; i++)
    b.writeInt16LE(Math.round(32767 * volume * Math.sin(i / 5)), 44 + i * 2);
  // One loud click: the peak is high in both files.
  b.writeInt16LE(30000, 44);
  return b;
};
test('PRO-02 efeito baixo é reprovado pela média, não pelo pico', async () => {
  assert.deepEqual((await measure('a.wav', wav(0.14))).errors, []);
  const { errors } = await measure('a.wav', wav(0.03));
  assert.match(errors.join(), /-3\d\.\d dB de média/);
});

test('PRO-02 trilha MP3 por formato, taxa e duração', async () => {
  // MPEG-1 Layer III, 48 kbps and 48 kHz: 144 bytes and 24 ms a frame.
  const part = Buffer.alloc(144);
  part.set([0xff, 0xfb, 0x34, 0xc4]);
  const song = (frames) => Buffer.concat(Array(frames).fill(part));
  assert.equal(inspectMp3(song(1000)).seconds, 24);
  assert.deepEqual((await measure('a.mp3', song(1000))).errors, []);
  assert.match((await measure('a.mp3', song(100))).errors.join(), /10 a 90/);
  assert.throws(() => inspectMp3(song(2).subarray(0, 200)), /truncado/);
  assert.throws(() => inspectMp3(Buffer.from('ID3abcdef')), /MPEG-1/);
  const other = Buffer.from(part);
  other[2] = 0x30;
  assert.throws(
    () => inspectMp3(Buffer.concat([part, other])),
    /taxa variável/,
  );
});

test('PRO-02 acervo: arquivos certos, endereço certo, dentro da pasta', () => {
  const file = { url: 'https://dl.polyhaven.org/a.jpg', md5: 'x' };
  const files = {
    Diffuse: { '1k': { jpg: file } },
    Rough: { '1k': { jpg: file } },
    gltf: { '1k': { gltf: { ...file, include: { 'textures/a.jpg': file } } } },
  };
  const names = (kind) => choose(kind, files).map(([name]) => name);
  assert.deepEqual(names('texture'), ['diff.jpg', 'rough.jpg']);
  assert.deepEqual(names('model'), ['model.gltf', 'textures/a.jpg']);
  assert.throws(() => choose('texture', files, '2k'), /sem cor/);
  assert.throws(() => check('../a', file), /fora da pasta/);
  assert.throws(() => check('/a', file), /fora da pasta/);
  assert.throws(() => check('a', { url: 'https://x.com/a' }), /acervo/);
});

test('PRO-03 estados de captura válidos e sem campo ignorado', () => {
  const all = JSON.parse(readFileSync('tests/captures.json', 'utf8'));
  assert.ok(plan(all).length);
  assert.throws(() => plan({ a: { see: 'x', wat: 1 } }), /desconhecido wat/);
  assert.equal(plan({ a: { see: 'x', gone: 'y' } })[0].gone, 'y');
  assert.throws(() => plan({ a: {} }), /see/);
  assert.throws(() => plan({ a: { see: 'x', sizes: ['tv'] } }), /tv/);
  assert.throws(() => plan(all, 'nada-disso'), /nenhum estado/);
});

test('PRO-03 QR só do projeto certo, com o endereço público', () => {
  const manifest = (hostUri, projectRoot = '/jogo') => ({
    launchAsset: { url: 'index.bundle?platform=ios' },
    extra: {
      expoClient: { hostUri },
      expoGo: { developer: { projectRoot } },
    },
  });
  assert.deepEqual(addresses(manifest('a.on.expo.app'), '/jogo'), {
    app: 'exp://a.on.expo.app',
    web: 'https://a.on.expo.app',
    bundle: 'https://a.on.expo.app/index.bundle?platform=ios',
  });
  assert.equal(
    addresses(manifest('192.168.0.2:8081'), '/jogo').web,
    'http://192.168.0.2:8081',
  );
  assert.throws(() => addresses(manifest('a', '/outro'), '/jogo'), /outro/);
  assert.throws(() => addresses({}, '/jogo'), /manifesto/);
  assert.throws(
    () => addresses(manifest('127.0.0.1:8081'), '/jogo'),
    /não alcança/,
  );
  const { width, data } = PNG.sync.read(picture('exp://a.on.expo.app', 4));
  const dark = (cell) =>
    data[4 * (width * (cell * 4 + 1) + cell * 4 + 1)] === 0;
  // Quiet border, then the corner of the finder.
  assert.ok(!dark(3) && dark(4) && !dark(5) && dark(6));
});

test('PRO-05 cada efeito citado na skill existe no código', () => {
  const code = '.agents/skills/game-rendering/code/';
  const made = ['effects.ts', 'shade.ts']
    .map((file) => readFileSync(code + file, 'utf8'))
    .join('\n');
  const page = readFileSync('.agents/skills/game-effects/SKILL.md', 'utf8');
  for (const name of 'outline toon facets rim dissolve burst glow shade'.split(
    ' ',
  )) {
    assert.ok(page.includes('`' + name + '`'), `${name} sem uso na skill`);
    assert.match(made, new RegExp(`export function ${name}\\b`), name);
  }
});

test('PRO-04 nível sugerido pelo aparelho', () => {
  const GB = 1024 ** 3;
  assert.equal(guess({ memory: null, year: null }), 'medium');
  assert.equal(guess({ memory: 2.8 * GB, year: 2023 }), 'low');
  assert.equal(guess({ memory: 7.6 * GB, year: 2024 }), 'high');
  assert.equal(guess({ memory: 7.6 * GB, year: null }), 'medium');
  assert.equal(guess({ memory: 8 * GB, year: 2017 }), 'low');
  assert.equal(shrink('medium', 3), 2 / 3);
  assert.equal(shrink('high', 2), 1);
  assert.ok(levels.low.pixels < levels.high.pixels);
});

test('PRO-04 quadros lentos descem um nível, uma vez por medição', () => {
  const run = (from, ms, count) =>
    Array.from({ length: count }).reduce(
      (now, _, i) => frame(now, typeof ms === 'function' ? ms(i) : ms),
      from,
    );
  assert.equal(run(watch('high'), 16.7, 2000).level, 'high');
  // Slow while loading does not count.
  assert.equal(run(run(watch('high'), 90, 60), 16.7, 500).level, 'high');
  assert.equal(run(watch('high'), 33, 180).level, 'medium');
  assert.equal(run(watch('high'), 33, 2000).level, 'low');
  // One long frame in twenty is a hiccup, one in five is not.
  assert.equal(
    run(watch('high'), (i) => (i % 20 ? 16 : 60), 2000).level,
    'high',
  );
  assert.equal(
    run(watch('high'), (i) => (i % 5 ? 16 : 60), 180).level,
    'medium',
  );
  // Coming back from the background is not a slow frame.
  assert.equal(
    run(watch('high'), (i) => (i % 5 ? 16 : 5000), 900).level,
    'high',
  );
});
