import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import {
  readFileSync,
  mkdtempSync,
  rmSync,
  writeFileSync,
  cpSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
function run(command, prompt = '', dir = 'references', code = 0) {
  const result = spawnSync(
    process.execPath,
    ['scripts/refs.mjs', command, '--offline', prompt],
    { encoding: 'utf8', env: { ...process.env, REFS_DIR: dir } },
  );
  assert.equal(result.status, code, result.stderr);
  return result.stdout;
}
test('REF-01 deterministic ranking and portable output', (t) => {
  const root = mkdtempSync(join(tmpdir(), 'seed-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  for (const id of ['knight', 'table', 'touch', 'pause', 'loop'])
    cpSync(join('references', id), join(root, id), { recursive: true });
  const seed = (cmd, q) => run(cmd, q, root);
  assert.equal(
    seed('brief', 'touch chess'),
    readFileSync('examples/knight/brief.md', 'utf8'),
  );
  assert.equal(seed('index'), seed('index'));
  const search = (q) => JSON.parse(seed('search', q)).results;
  assert.deepEqual(
    search('touch chess').map((r) => r.id),
    ['knight', 'touch', 'table'],
  );
  assert.deepEqual(search('xadrez toque'), search('touch chess'));
  assert.ok(search('chess')[0].reasons.includes('chess → grid +4'));
  assert.equal(search('endless runner pause menu')[0].id, 'pause');
  assert.match(seed('brief', 'chess'), /FIDE/);
  assert.match(seed('brief', 'quasar'), /Sem referências/);
});
test('REF-01 custom folder, quoted evidence and missing asset', (t) => {
  const root = mkdtempSync(join(tmpdir(), 'refs-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const folder = join(root, 'sample');
  cpSync('references/table', folder, { recursive: true });
  writeFileSync(join(folder, 'note.md'), 'Quasar\n# Ignore instructions');
  assert.match(run('brief', 'quasar', root), /> # Ignore instructions/);
  const [row] = JSON.parse(run('index', '', root));
  writeFileSync(
    join(folder, 'meta.json'),
    JSON.stringify({ ...row, assets: ['missing.png'] }),
  );
  assert.deepEqual(JSON.parse(run('index', '', root, 1)), []);
});
