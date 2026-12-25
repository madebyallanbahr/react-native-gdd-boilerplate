import test from 'node:test';
import assert from 'node:assert/strict';
import { Buffer } from 'node:buffer';
import { createHash } from 'node:crypto';
import {
  cpSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { PNG } from 'pngjs';
import { NodeIO } from '@gltf-transform/core';
import {
  checkBudgets,
  checkCredits,
  checkEntry,
  checkStoreImages,
  inspectGlb,
  inspectWav,
  measure,
  run,
} from '../scripts/assets.mjs';
import { createAssetCache } from '../src/lib/asset-cache.ts';

const scenes = { menu: { bytes: 1000, memory: 5000 } };
const generated = {
  file: 'orb.png',
  scene: 'menu',
  stage: 'prototype',
  author: 'Ana',
  license: 'MIT',
  provenance: {
    kind: 'generated',
    tool: 'scripts/generate.mjs',
    date: '2026-12-20',
  },
};
const bytes = Buffer.from('arte');
const sha = createHash('sha256').update(bytes).digest('hex');
const ccby = {
  ...generated,
  license: 'CC-BY-4.0',
  attribution: '"Orb" por Ana, CC BY 4.0',
  changes: 'nenhuma',
  provenance: {
    kind: 'external',
    url: 'https://example.org/orb',
    licenseUrl: 'https://example.org/orb#license',
    sha256: sha,
    date: '2026-12-20',
  },
};

const png = (width, height, alpha = () => 255) => {
  const image = new PNG({ width, height });
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++)
      image.data.set(
        [10, 20, 30, alpha(x, y, width, height)],
        4 * (width * y + x),
      );
  return PNG.sync.write(image);
};
const centered = (x, y, w, h) =>
  x > w * 0.3 && x < w * 0.7 && y > h * 0.3 && y < h * 0.7 ? 255 : 0;

test('ART-01 procedência verificável e direitos', () => {
  assert.deepEqual(checkEntry(generated, { scenes }), []);
  assert.deepEqual(checkEntry(ccby, { scenes, bytes }), []);
  const fails = (entry, pattern, extra = {}) =>
    assert.match(checkEntry(entry, { scenes, ...extra }).join('\n'), pattern);
  fails({ ...generated, provenance: undefined }, /procedência ausente/);
  fails({ ...generated, author: 'desconhecido' }, /autor/);
  fails({ ...generated, license: 'CC-BY-NC-4.0' }, /licença não permitida/);
  fails({ ...generated, scene: 'fase' }, /cena sem orçamento/);
  fails(
    {
      ...generated,
      provenance: { ...generated.provenance, tool: 'scripts/nada.mjs' },
    },
    /gerador inexistente/,
  );
  fails(
    { ...generated, provenance: { ...generated.provenance, date: 'ontem' } },
    /data ISO/,
  );
  fails(
    { ...generated, provenance: { kind: 'achado', date: '2026-12-20' } },
    /generated, original, external ou ai/,
  );
  fails(
    {
      ...generated,
      provenance: { kind: 'original', date: '2026-12-20', source: 'meu pc' },
    },
    /fonte editável/,
  );
  assert.deepEqual(
    checkEntry(
      {
        ...generated,
        provenance: {
          kind: 'original',
          date: '2026-12-20',
          source: 'https://example.org/orb.blend',
        },
      },
      { scenes },
    ),
    [],
  );
  fails(
    { ...ccby, provenance: { ...ccby.provenance, url: 'http://x' } },
    /URL https/,
  );
  fails(
    { ...ccby, provenance: { ...ccby.provenance, licenseUrl: undefined } },
    /prova de licença/,
  );
  fails(
    { ...ccby, provenance: { ...ccby.provenance, sha256: undefined } },
    /sha256/,
  );
  fails({ ...ccby, changes: undefined }, /CC BY exige changes|sha256 diverge/, {
    bytes: Buffer.from('outra'),
  });
  fails({ ...ccby, attribution: undefined }, /CC BY exige attribution/);
  fails({ ...ccby, attribution: 'Orb, CC BY' }, /nome do autor/);
});

test('ART-01 crédito CC BY distribuído', () => {
  assert.deepEqual(checkCredits([generated], ''), []);
  assert.match(checkCredits([ccby], '').join(), /CREDITS.md sem/);
  assert.deepEqual(
    checkCredits(
      [ccby],
      `${ccby.attribution} https://creativecommons.org/licenses/by/4.0/`,
    ),
    [],
  );
});

test('ART-02 ícones e splash por dimensão, formato e transparência', () => {
  const root = mkdtempSync(join(tmpdir(), 'icons-'));
  try {
    const put = (name, data) => writeFileSync(join(root, name), data);
    put('icon.png', png(1024, 1024));
    put('fg.png', png(432, 432, centered));
    put('bg.png', png(432, 432));
    put('mono.png', png(432, 432, centered));
    put('splash.png', png(300, 300, centered));
    put('favicon.png', png(48, 48));
    const expo = {
      icon: 'icon.png',
      android: {
        adaptiveIcon: {
          foregroundImage: 'fg.png',
          backgroundImage: 'bg.png',
          monochromeImage: 'mono.png',
        },
      },
      web: { favicon: 'favicon.png' },
      plugins: [
        ['expo-splash-screen', { image: 'splash.png', imageWidth: 100 }],
      ],
    };
    assert.deepEqual(checkStoreImages(expo, { root }), []);
    const errors = (change) =>
      checkStoreImages({ ...structuredClone(expo), ...change }, { root }).join(
        '\n',
      );
    put('wide.png', png(1024, 1000));
    assert.match(errors({ icon: 'wide.png' }), /quadrado/);
    put('small.png', png(512, 512));
    assert.match(errors({ icon: 'small.png' }), /mínimo 1024/);
    put(
      'alpha.png',
      png(1024, 1024, () => 200),
    );
    assert.match(errors({ icon: 'alpha.png' }), /iOS não aceita transparência/);
    put('fake.png', Buffer.from('GIF89a........'));
    assert.match(errors({ icon: 'fake.png' }), /não é PNG/);
    assert.match(errors({ icon: 'none.png' }), /icon: none.png/);
    put('full.png', png(432, 432));
    put('bg2.png', png(512, 512));
    put(
      'edge.png',
      png(432, 432, (x) => (x < 20 ? 255 : 0)),
    );
    assert.match(
      errors({ android: { adaptiveIcon: { foregroundImage: 'full.png' } } }),
      /foregroundImage: precisa de transparência/,
    );
    assert.match(
      errors({
        android: {
          adaptiveIcon: {
            foregroundImage: 'fg.png',
            backgroundImage: 'bg2.png',
          },
        },
      }),
      /dimensões diferentes/,
    );
    assert.match(
      errors({
        android: {
          adaptiveIcon: {
            foregroundImage: 'fg.png',
            monochromeImage: 'edge.png',
          },
        },
      }),
      /monochromeImage: conteúdo fora da zona segura/,
    );
    assert.match(
      errors({
        plugins: [
          ['expo-splash-screen', { image: 'splash.png', imageWidth: 200 }],
        ],
      }),
      /largura mínima 600/,
    );
    assert.match(
      errors({
        plugins: [['expo-splash-screen', { image: 'bg.png', imageWidth: 100 }]],
      }),
      /fundo transparente/,
    );
    put('fav.png', png(32, 32));
    assert.match(
      errors({ web: { favicon: 'fav.png' } }),
      /web.favicon: mínimo 48/,
    );
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('ART-03 orçamento de disco e memória por cena', () => {
  const sizes = {
    'a.png': { bytes: 600, memory: 4096 },
    'b.glb': { bytes: 600, memory: 2000 },
  };
  const assets = [
    { file: 'a.png', scene: 'menu' },
    { file: 'b.glb', scene: 'menu' },
  ];
  const { errors, rows } = checkBudgets(scenes, assets, sizes);
  assert.deepEqual(rows[0], {
    scene: 'menu',
    bytes: 1200,
    memory: 6096,
    budget: scenes.menu,
  });
  assert.match(errors.join('\n'), /1200 bytes acima de 1000/);
  assert.match(errors.join('\n'), /memória 6096 acima de 5000/);
  assert.deepEqual(
    checkBudgets({ menu: { bytes: 2000, memory: 8000 } }, assets, sizes).errors,
    [],
  );
});

test('ART-01 a 03 repositório real e manifesto adulterado', async () => {
  assert.deepEqual((await run()).errors, []);
  const root = mkdtempSync(join(tmpdir(), 'art-'));
  try {
    for (const path of ['assets', 'scripts', 'app.json'])
      cpSync(path, join(root, path), { recursive: true });
    const file = join(root, 'assets/game/manifest.json');
    const manifest = JSON.parse(readFileSync(file, 'utf8'));
    manifest.assets[0] = { ...manifest.assets[0], license: 'CC-BY-4.0' };
    delete manifest.assets[1].provenance;
    manifest.scenes.exemplo.memory = 1024;
    writeFileSync(file, JSON.stringify(manifest));
    writeFileSync(join(root, 'assets/game/extra.png'), png(8, 8));
    const errors = (await run(root)).errors.join('\n');
    for (const pattern of [
      /extra.png: arquivo fora do manifesto/,
      /beacon.png: CC BY exige attribution/,
      /beacon.glb: procedência ausente/,
      /exemplo: memória/,
    ])
      assert.match(errors, pattern);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('ART-04 carregar e descartar modelos 3D sem engine', async () => {
  const io = new NodeIO();
  const loads = [];
  const disposed = [];
  const cache = createAssetCache(
    async (file) => {
      loads.push(file);
      if (file === 'missing.glb') throw Error('ausente');
      return io.readBinary(new Uint8Array(readFileSync(`assets/game/${file}`)));
    },
    (doc, file) => {
      for (const property of [
        ...doc.getRoot().listAccessors(),
        ...doc.getRoot().listMeshes(),
        ...doc.getRoot().listNodes(),
      ])
        property.dispose();
      disposed.push(file);
    },
  );
  const [a, b] = await Promise.all([
    cache.acquire('beacon.glb'),
    cache.acquire('beacon.glb'),
  ]);
  assert.equal(a, b, 'carga concorrente compartilhada');
  assert.deepEqual(loads, ['beacon.glb']);
  assert.equal(
    (await inspectGlb(readFileSync('assets/game/beacon.glb'))).triangles,
    8,
  );
  cache.release('beacon.glb');
  assert.equal(cache.count('beacon.glb'), 1);
  assert.deepEqual(disposed, []);
  cache.release('beacon.glb');
  await new Promise((resolve) => setImmediate(resolve));
  assert.deepEqual(disposed, ['beacon.glb']);
  assert.equal(a.getRoot().listAccessors().length, 0, 'buffers liberados');
  assert.equal(cache.size(), 0);
  const again = await cache.acquire('beacon.glb');
  assert.notEqual(again, a, 'nova carga após descarte');
  await assert.rejects(cache.acquire('missing.glb'), /ausente/);
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(cache.count('missing.glb'), 0, 'falha não fica em cache');
  const pending = cache.acquire('beacon.glb');
  cache.clear();
  await pending;
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(cache.size(), 0);
  assert.deepEqual(disposed, ['beacon.glb', 'beacon.glb']);
});

test('ART-05 efeitos WAV por formato, duração e memória', async () => {
  const wav = readFileSync('assets/game/orbit-cue.wav');
  assert.equal(inspectWav(wav).memory, wav.length - 44);
  assert.throws(
    () => inspectWav(Buffer.from('ID3 mp3 renomeado')),
    /não é WAV/,
  );
  assert.throws(() => inspectWav(wav.subarray(0, 100)), /truncado/);
  const float = Buffer.from(wav);
  float.writeUInt16LE(3, 20);
  assert.throws(() => inspectWav(float), /PCM de 16 bits/);
  const long = Buffer.concat([
    wav.subarray(0, 44),
    Buffer.alloc(22050 * 2 * 4),
  ]);
  long.writeUInt32LE(22050 * 2 * 4, 40);
  assert.match((await measure('long.wav', long)).errors.join(), /0 a 3 s/);
});
