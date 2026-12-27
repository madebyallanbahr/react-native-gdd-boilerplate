import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import {
  cpSync,
  existsSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { visualEntries, visualSources } from '../scripts/visual.mjs';

const main = {
  name: '1.png',
  type: 'file',
  sha: '07a06fcb43aa60eefdec473545e79f47904857cc',
};
const settings = {
  ...main,
  name: '6.png',
  sha: 'bd43560f5326d76b432d486c78e62a449cdfd28b',
};
const play = {
  ...main,
  name: '2.png',
  sha: 'f9d8d452c80e870b6317cadb77666f151646b0ae',
};
const pause = {
  ...main,
  name: '07-pause-menu.png',
  sha: 'c2d3b97407e8e6ffdab6d5d3dfbb298b8d4b548e',
};
function lab(t, seed = false) {
  const root = mkdtempSync(join(tmpdir(), 'visual-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  if (seed) cpSync('references', root, { recursive: true });
  const mock = join(root, 'mock.mjs');
  return (args, source, body, status = 0) => {
    writeFileSync(
      mock,
      `
 let calls=0;
 process.on('exit',()=>{if(calls!==${source ? 1 : 0})process.exitCode=99});
 globalThis.fetch=async(url,options)=>{
 calls++;
 if(url!==${JSON.stringify(visualSources.get(source))}||options.credentials!=='omit'||options.redirect!=='error'||options.body||!options.signal||Object.keys(options.headers).join()!=='User-Agent')process.exit(98);
 return new Response(${JSON.stringify(JSON.stringify(body))});
 }`,
    );
    const p = spawnSync(
      process.execPath,
      ['--import', mock, 'scripts/refs.mjs', ...args, '--json'],
      { env: { ...process.env, REFS_DIR: root }, encoding: 'utf8' },
    );
    assert.equal(p.status, status, p.stderr);
    return status ? p.stderr : JSON.parse(p.stdout);
  };
}
const cases = [
  ['menu de jogo mobile', 'main'],
  ['mobile game main menu', 'main'],
  ['pause menu', 'pause'],
  ['game settings menu', 'settings'],
];
test('REF-03 isolated matrix, exact screens and offline reuse', (t) => {
  for (const [q, screen] of cases) {
    for (const flags of [['brief', '--offline'], ['brief'], ['research']]) {
      const run = lab(t, true);
      const online = flags[0] === 'research';
      const { results, intent } = run(
        [...flags, q],
        online ? (screen === 'pause' ? 'ghostchess' : 'solitaire') : undefined,
        screen === 'pause' ? [pause] : [main, settings, play, main],
      );
      assert.deepEqual(intent, { type: 'ui', screen });
      assert.equal(results.length, online ? 2 : 1);
      assert.ok(results.every((r) => r.type === 'ui' && r.screen === screen));
      assert.deepEqual(run(['research', '--offline', q]).results, results);
    }
  }
});
test('REF-03 incomplete library, partial PT/EN matches, private text and failure', (t) => {
  const run = lab(t);
  assert.equal(
    run(['brief', 'menu de pausa'], 'ghostchess', [pause]).results[0].screen,
    'pause',
  );
  assert.equal(
    run(['brief', 'menu principal mobile'], 'solitaire', [main]).results[0]
      .screen,
    'main',
  );
  assert.equal(
    run(['brief', 'opções do jogo privado'], 'solitaire', [main, settings])
      .results[0].screen,
    'settings',
  );
  assert.equal(
    run(['brief', '--offline', 'configurações']).results[0].screen,
    'settings',
  );
  assert.equal(
    run(['research', 'pause menu'], 'ghostchess', null).results.length,
    1,
  );
  assert.equal(
    run(['brief', '--offline', 'mobile pause menu']).results.length,
    0,
  );
  assert.match(
    run(['brief', '--type', 'other', 'menu'], undefined, undefined, 2),
    /Tipo inválido/,
  );
});
test('REF-03 filters, catalog isolation and hostile fields', (t) => {
  const run = lab(t);
  for (const [type, q, source, body] of [
    ['ui', 'menu', 'solitaire', [main, settings]],
    ['gameplay', 'jogabilidade', 'solitaire', [play]],
    [
      'asset-2d',
      'seta',
      'unciv',
      [{ ...main, name: 'ArrowLeft.png', html_url: 'https://evil.test' }],
    ],
    [
      'asset-3d',
      'cadeira',
      'polyhaven',
      { Chair: { name: 'Chair', type: 2, tags: ['wood', '<evil>'] } },
    ],
  ]) {
    const rows = run(
      ['research', '--type', type, '--sources', source, q],
      source,
      body,
    ).results;
    assert.equal(rows.length, 1);
    assert.equal(rows[0].type, type);
    assert.doesNotMatch(JSON.stringify(rows), /evil/);
  }
  assert.equal(
    run(['brief', '--offline', '--type', 'visual', 'menu']).results.length,
    1,
  );
  assert.deepEqual(
    visualEntries(
      'solitaire',
      JSON.stringify([{ ...main, sha: '1'.repeat(40) }]),
    ),
    [],
  );
  assert.deepEqual(
    visualEntries('unciv', JSON.stringify([{ ...main, name: '../x.png' }])),
    [],
  );
  assert.deepEqual(
    visualEntries('polyhaven', '{"../bad":{"name":"Chair","type":2}}'),
    [],
  );
});
test('REF-03 offline seed covers each explicit type', (t) => {
  const run = lab(t, true);
  for (const [type, q, id] of [
    ['visual', 'menu de jogo mobile', 'brawl-stars-main-menu'],
    ['ui', 'opções', 'brawl-stars-settings'],
    ['gameplay', 'sudoku', 'sudoku-play'],
    ['asset-2d', 'ícone de ajustes', 'unciv-settings'],
    ['asset-3d', 'cadeira', 'school-chair'],
  ]) {
    assert.equal(
      run(['brief', '--offline', '--type', type, q]).results[0].id,
      id,
    );
  }
});

const chessEn = 'chess game, premium minimalist, dark wood, gold accents';
const chessPt =
  'jogo de xadrez, minimalista premium, madeira escura, detalhes dourados';
test('REF-04 directions, evidence, gaps and strict filters', (t) => {
  const run = lab(t, true);
  const brief = (q, ...flags) => run(['brief', '--offline', q, ...flags]);
  const en = run(['brief', chessEn]);
  assert.deepEqual(en.results, brief(chessPt).results);
  assert.deepEqual(
    en.results.map((r) => [r.id, r.score, r.gaps.length]),
    [
      ['chess-ultra', 80, 0],
      ['battle-chess', 40, 2],
    ],
  );
  assert.equal(brief('chess dark fantasy').results[0].id, 'battle-chess');
  assert.equal(
    brief('chess pixel art').results[0].gaps[0],
    'style=pixel art retro',
  );
  assert.match(brief('chess pixel art').missing, /parciais/);
  assert.deepEqual(brief('chess', '--style', 'pixel art').results, []);
  assert.deepEqual(brief('quasar dark fantasy').results, []);
  assert.deepEqual(
    brief('menu principal mobile', '--style', 'premium').results,
    [],
  );
  assert.deepEqual(
    brief(
      'chess',
      '--type',
      'gameplay',
      '--style',
      'minimalista premium',
      '--material',
      'dark wood',
      '--color',
      'dourado',
      '--detail',
      'gold accents',
    ).results.map((r) => r.id),
    ['chess-ultra'],
  );
  for (const [pt, en, id] of [
    ['medieval fantástico', 'medieval fantasy', 'battle-chess'],
    ['fantasia sombria', 'dark fantasy', 'battle-chess'],
    ['cartoon casual', 'casual cartoon', 'fall-course'],
    ['pixel art retrô', 'retro pixel art', 'valley-farm'],
    ['sci-fi futurista', 'futuristic sci-fi', 'space-flight'],
    ['cozy relaxante', 'relaxing cozy', 'island-town'],
  ]) {
    assert.equal(brief(pt).results[0].id, id);
    assert.deepEqual(brief(pt).results, brief(en).results);
  }
});
test('PRO-06 repertório low poly, contorno e acervos CC0', (t) => {
  const run = lab(t, true);
  const ids = (q, type) =>
    run(['brief', '--offline', '--type', type, q]).results.map((r) => r.id);
  for (const [pt, en, type, ...first] of [
    ['ilha low poly', 'low poly island', 'gameplay', 'alba', 'islanders'],
    ['low poly névoa', 'low poly fog', 'gameplay', 'grow-home'],
    ['jogo mobile low poly', 'low poly mobile game', 'gameplay', 'lumberjack'],
    ['contorno toon', 'cel shading outline', 'gameplay', 'okami', 'sable'],
    ['masmorra', 'dungeon', 'asset-3d', 'kenney-dungeon'],
    ['animais low poly', 'low poly animals', 'asset-3d', 'quaternius-animals'],
  ]) {
    assert.deepEqual(ids(pt, type).slice(0, first.length), first, pt);
    assert.deepEqual(ids(en, type), ids(pt, type), en);
  }
  // Only what was read on the page of the pack can be called CC0.
  for (const row of run(['index', '--type', 'asset-3d']))
    if (/^(kenney|quaternius)/.test(row.id))
      assert.match(row.rights, /^CC0 declarado na página/);
});
test('PRO-07 e PRO-08 palito, coleta e anúncio nos dois idiomas', (t) => {
  const run = lab(t, true);
  const ids = (q) =>
    run(['brief', '--offline', '--type', 'gameplay', q]).results.map(
      (r) => r.id,
    );
  for (const [pt, en, first] of [
    ['palito floresta', 'stickman forest', 'join-lumberjack'],
    ['palito coletar', 'stickman collect', 'burger-please'],
    ['anúncio limpar', 'ad cleaning', 'design-show'],
    ['multidão palito', 'stickman crowd', 'count-masters'],
  ]) {
    assert.equal(ids(pt)[0], first, pt);
    assert.deepEqual(ids(en), ids(pt), en);
  }
  // Guides point at cards by id, not by link.
  for (const page of [
    'game-level/coletar.md',
    'game-level/correr.md',
    'game-modeling/palito.md',
  ]) {
    const table = readFileSync(`.agents/skills/${page}`, 'utf8')
      .split('## Referências')[1]
      .split('\n## ')[0];
    const cards = [...table.matchAll(/\| ([a-z][a-z-]+) \|$/gm)];
    assert.ok(cards.length > 3, page);
    for (const [, id] of cards)
      assert.ok(existsSync(`references/${id}/note.md`), `${page}: ${id}`);
  }
});
test('PRO-09 corrida, portão e pilha nos dois idiomas', (t) => {
  const run = lab(t, true);
  const ids = (q) =>
    run(['brief', '--offline', '--type', 'gameplay', q]).results.map(
      (r) => r.id,
    );
  for (const [pt, en, first] of [
    ['correr pilha escada', 'runner stack stairs', 'money-stack'],
    ['correr pilha ponte atalho', 'running stack ponte atalho', 'shortcut-run'],
    ['correr barril promessa', 'runner barrel promessa', 'last-war'],
    ['corrida engraçada portão', 'funny runner gate', 'tall-man-run'],
  ]) {
    assert.ok(ids(pt).includes(first), `${pt}: ${ids(pt)}`);
    assert.deepEqual(ids(en), ids(pt), en);
  }
});
test('REF-04 add and index validate structured evidence', (t) => {
  const run = lab(t);
  run(
    ['add', 'references/chess-ultra', '--style', 'cozy'],
    undefined,
    undefined,
    2,
  );
  const added = run(['add', 'references/chess-ultra', '--style', 'premium']);
  assert.deepEqual(run(['index', '--material', 'madeira escura']), [added]);
  assert.deepEqual(run(['index', '--type', 'ui']), []);
  run(['index', '--color', '?'], undefined, undefined, 2);
});
test('REF-04 hybrid never infers attributes from a filename', (t) => {
  const run = lab(t);
  const args = ['research', 'pause menu', '--color', 'verde'];
  assert.deepEqual(
    run(args, 'ghostchess', [{ ...pause, sha: 'a'.repeat(40) }]).results,
    [],
  );
  const rows = run(args, 'ghostchess', [pause]).results;
  assert.equal(rows[0].screen, 'pause');
  assert.deepEqual(run([...args, '--offline']).results, rows);
});
