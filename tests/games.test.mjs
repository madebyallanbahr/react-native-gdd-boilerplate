import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import {
  cpSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { checkRights, run as runAssets } from '../scripts/assets.mjs';
import { checkGates, run } from '../scripts/games.mjs';

const owner = 'dona';
const approval = (n, date = `2026-01-0${n}`) => ({
  by: owner,
  date,
  link: `https://github.com/dona/jogo/issues/1#issuecomment-${n}`,
});
const gates = {
  concept: approval(1),
  references: approval(2),
  artDirection: approval(3),
  verticalSlice: approval(4),
};
const image = 'assets/images/icon.png';
const finalArt = {
  stage: 'final',
  author: 'Ana',
  license: 'MIT',
  provenance: {
    kind: 'original',
    source: 'https://studio.test/orb.blend',
    date: '2026-01-02',
  },
};

// Minimal app with one production game that satisfies every rule.
function project(change = () => {}) {
  const root = mkdtempSync(join(tmpdir(), 'games-'));
  const files = {
    'docs/games.json': {
      owner,
      games: [
        {
          id: 'farol',
          title: 'Farol',
          status: 'production',
          routes: ['src/app/index.tsx'],
          gates: structuredClone(gates),
        },
      ],
    },
    'app.json': { expo: { icon: `./${image}` } },
    'assets/game/manifest.json': {
      scenes: {},
      assets: [{ file: 'orb.png', scene: 'farol', ...finalArt }],
      app: [{ file: image, ...finalArt }],
    },
    'assets/game/orb.png': 'png',
    [image]: 'png',
    'src/app/_layout.tsx': 'export default () => <Slot />;',
    'src/app/index.tsx':
      "import { Orb } from '@/components/orb';\nexport default () => <Text>Don't stop <Orb /></Text>;",
    'src/components/orb.tsx':
      "const orb = require('@/assets/game/orb.png');\nexport const Orb = () => <Image source={orb} />;",
  };
  change(files);
  for (const [path, value] of Object.entries(files)) {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(
      join(root, path),
      typeof value === 'string' ? value : JSON.stringify(value),
    );
  }
  try {
    return run(root).errors;
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}
const rejects = (change, pattern) =>
  assert.match(project(change).join('\n'), pattern);
const game = (files) => files['docs/games.json'].games[0];
const manifest = (files) => files['assets/game/manifest.json'];

test('QUA-04 repositório atual não tem jogo em produção', () => {
  const { errors, games } = run();
  assert.deepEqual(errors, []);
  assert.deepEqual(
    games.map(({ id, status }) => [id, status]),
    [
      ['sinal', 'example'],
      ['orbita', 'example'],
    ],
  );
});

test('QUA-04 produção completa passa', () => {
  assert.deepEqual(project(), []);
});

test('QUA-03 cada portão precisa de quem, data e link do dono', () => {
  for (const [gate, label] of [
    ['concept', 'conceito'],
    ['references', 'quadro de referências'],
    ['artDirection', 'direção de arte'],
    ['verticalSlice', 'fatia vertical'],
  ])
    rejects(
      (files) => delete game(files).gates[gate],
      new RegExp(`farol: ${label}: aprovação ausente`),
    );
  const set = (field, value) => (files) =>
    (game(files).gates.concept[field] = value);
  rejects(set('by', 'agente'), /precisa ser do dono dona/);
  rejects(set('date', '2026-02-30'), /sem data ISO válida/);
  rejects(set('date', '2999-01-01'), /sem data ISO válida/);
  rejects(set('link', 'aprovado no chat'), /sem link https/);
  rejects(set('link', gates.references.link), /próprio link/);
  rejects(set('date', '2026-01-09'), /data anterior ao portão/);
});

test('QUA-03 fora de produção os portões seguem a ordem', () => {
  const check = (records) =>
    checkGates({ id: 'farol', status: 'prototype', gates: records }, owner);
  assert.deepEqual(check({}), []);
  assert.deepEqual(check({ concept: approval(1) }), []);
  assert.match(
    check({ artDirection: approval(3) }).join(),
    /aprovado antes de conceito/,
  );
  assert.match(check({ arte: approval(1) }).join(), /portão desconhecido/);
});

test('QUA-04 registro sem jogo, rota ou estado válido falha', () => {
  rejects((f) => (f['src/app/novo.tsx'] = ''), /novo.tsx: rota sem jogo/);
  rejects((f) => (game(f).status = 'produção'), /status deve ser/);
  rejects((f) => (game(f).routes = []), /jogo sem rotas/);
  rejects((f) => game(f).routes.push('src/app/x.tsx'), /x.tsx inexistente/);
  rejects((f) => delete f['docs/games.json'].owner, /owner ausente/);
});

test('QUA-04 produção recusa protótipo e asset sem origem', () => {
  const orb = 'src/components/orb.tsx';
  rejects(
    (f) => (manifest(f).assets[0].stage = 'prototype'),
    /orb.png não é asset final/,
  );
  rejects((f) => (manifest(f).assets = []), /orb.png sem origem/);
  rejects((f) => (manifest(f).app = []), /icon.png sem origem/);
  rejects(
    (f) => (manifest(f).app[0].stage = 'prototype'),
    /icon.png não é asset final/,
  );
  rejects((f) => {
    f['src/components/solto.svg'] = '<svg/>';
    f[orb] = "import Solto from './solto.svg';";
  }, /solto.svg sem origem/);
  // A variant that only ships on one platform is still checked.
  rejects((f) => {
    f['assets/lua.png'] = 'png';
    f['src/components/orb.ios.tsx'] = "require('../../assets/lua.png');";
  }, /lua.png sem origem/);
  rejects((f) => {
    f['assets/fundo.png'] = 'png';
    f['src/app/_layout.tsx'] = "import '../../assets/fundo.png';";
  }, /fundo.png sem origem/);
  rejects((f) => {
    f['assets/letra.ttf'] = 'ttf';
    f['src/a.css'] = "@font-face { src: url('../assets/letra.ttf'); }";
    f[orb] = "import '@/a.css';";
  }, /letra.ttf sem origem/);
  rejects(
    (f) => (f[orb] = "const a = { uri: 'https://cdn.test/a.png' };"),
    /embutido ou remoto/,
  );
  rejects(
    (f) => (f[orb] = 'const a = `data:image/png;base64,AA`;'),
    /embutido ou remoto/,
  );
  rejects((f) => (f[orb] = 'const a = require(nome);'), /carga dinâmica/);
  rejects((f) => (f[orb] = "import './sumiu';"), /sumiu não encontrado/);
});

test('QUA-04 exemplo e protótipo podem usar asset de protótipo', () => {
  for (const status of ['example', 'prototype'])
    assert.deepEqual(
      project((f) => {
        game(f).status = status;
        game(f).gates = {};
        manifest(f).assets[0].stage = 'prototype';
      }),
      [],
    );
});

test('QUA-02 origem decide o que pode ser final', () => {
  const check = (provenance, stage = 'final') =>
    checkRights(
      {
        file: 'orb.png',
        stage,
        author: 'Ana',
        license: 'MIT',
        provenance: { date: '2026-01-02', ...provenance },
      },
      { owner },
    ).join('\n');
  const script = { kind: 'generated', tool: 'scripts/generate.mjs' };
  assert.equal(check(script, 'prototype'), '');
  assert.match(check(script), /script não pode ser final/);
  assert.match(check(script, null), /prototype ou final/);
  assert.match(check(script, 'pronto'), /prototype ou final/);
  const external = {
    kind: 'external',
    url: 'https://acervo.test/orb',
    licenseUrl: 'https://acervo.test/licenca',
    sha256: 'a'.repeat(64),
  };
  assert.equal(check(external, 'prototype'), '');
  assert.match(check(external), /sem conferência de licença/);
  const checked = { by: 'Ana', date: '2026-01-02' };
  assert.equal(check({ ...external, checked }), '');
  const ai = { kind: 'ai', tool: 'gerador x' };
  assert.equal(check(ai, 'prototype'), '');
  assert.match(check({ kind: 'ai' }, 'prototype'), /sem a ferramenta/);
  assert.match(check(ai), /IA como final: aprovação ausente/);
  assert.match(
    check({ ...ai, exception: { ...approval(1), by: 'Ana' } }),
    /dono dona/,
  );
  assert.equal(check({ ...ai, exception: approval(1) }), '');
});

test('QUA-02 e 04 a CLI bloqueia Órbita se virar produção hoje', async () => {
  const root = mkdtempSync(join(tmpdir(), 'orbita-'));
  try {
    for (const path of ['assets', 'src', 'scripts', 'docs', 'app.json'])
      cpSync(path, join(root, path), { recursive: true });
    symlinkSync(resolve('node_modules'), join(root, 'node_modules'));
    const cli = () =>
      spawnSync(process.execPath, ['scripts/games.mjs'], {
        cwd: root,
        encoding: 'utf8',
      });
    assert.equal(cli().status, 0);
    const path = join(root, 'docs/games.json');
    const registry = JSON.parse(readFileSync(path, 'utf8'));
    registry.games[1].status = 'production';
    writeFileSync(path, JSON.stringify(registry));
    const { status, stderr } = cli();
    assert.equal(status, 1);
    assert.match(stderr, /orbita: conceito: aprovação ausente/);
    assert.match(stderr, /orbit-cue.wav não é asset final/);
    assert.match(stderr, /icon.png não é asset final/);
    const file = join(root, 'assets/game/manifest.json');
    const art = JSON.parse(readFileSync(file, 'utf8'));
    delete art.assets[0].stage;
    art.app.pop();
    writeFileSync(file, JSON.stringify(art));
    const errors = (await runAssets(root)).errors.join('\n');
    assert.match(errors, /beacon.png: stage deve ser/);
    assert.match(errors, /grid.png: imagem do app fora do manifesto/);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
