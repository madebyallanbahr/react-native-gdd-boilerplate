import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import {
  mkdtempSync,
  rmSync,
  writeFileSync,
  readFileSync,
  cpSync,
  symlinkSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

function lab(t) {
  const dir = mkdtempSync(join(tmpdir(), 'catalog-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const root = join(dir, 'library');
  const mock = join(dir, 'fetch.mjs');
  function run(args, body = null, status = 0) {
    writeFileSync(
      mock,
      `
 globalThis.fetch=async (url,opts)=>{
 if(!${body !== null} || url!=='https://docs.expo.dev/llms.txt'||opts.body||opts.headers||opts.redirect!=='error'||opts.credentials!=='omit'||!opts.signal)process.exit(99);
 if(${body === 'fail'})throw Error('private');
 return new Response(${JSON.stringify(body)}${body === 'large' ? '.repeat(410000)' : ''});
 };`,
    );
    const result = spawnSync(
      process.execPath,
      ['--import', mock, 'scripts/refs.mjs', ...args],
      { encoding: 'utf8', env: { ...process.env, REFS_DIR: root } },
    );
    assert.equal(result.status, status, result.stderr);
    return status ? result.stderr : JSON.parse(result.stdout);
  }
  return { dir, root, run };
}

test('REF-02 hybrid qualification, canonical URL and offline reuse', (t) => {
  const { run, root } = lab(t);
  const args = ['brief', '--json', '--sources', 'expo', 'haptics'];
  const rows = run(
    args,
    `- [Haptics](/sdk/haptics)
- [Haptics](/sdk/haptics/)
- [Haptics](https://evil.invalid/sdk)
- [Haptics](https://user@docs.expo.dev/sdk)
- [Haptics <script>](/evil)
- [Maps](/maps)`,
  ).results;
  assert.equal(rows.length, 1);
  assert.equal(rows[0].source, 'https://docs.expo.dev/sdk/haptics');
  assert.match(rows[0].rights, /Licença/);
  assert.deepEqual(run(args).results, rows);
  const note = join(root, rows[0].id, 'note.md');
  writeFileSync(note, 'Curadoria');
  run(
    ['research', '--sources', 'expo', 'haptics'],
    '- [Haptics](/sdk/haptics)',
  );
  assert.equal(readFileSync(note, 'utf8'), 'Curadoria');
  assert.deepEqual(run(['index']), run(['index']));
  run(['brief', '--offline', '--json', 'private']);
  run(['research', '--sources', 'expo', 'private-secret'], '- [Maps](/maps)');
  run(['research', '--sources', 'http://localhost', 'private'], null, 2);
});

test('REF-02 add validates local media, preserves partial results on network failure', (t) => {
  const { dir, root, run } = lab(t);
  const folder = join(dir, 'sample');
  cpSync('references/table', folder, { recursive: true });
  const meta = join(folder, 'meta.json');
  writeFileSync(
    meta,
    JSON.stringify({
      ...JSON.parse(readFileSync(meta)),
      assets: ['local.png'],
    }),
  );
  symlinkSync(meta, join(folder, 'local.png'));
  run(['add', folder], null, 2);
  rmSync(join(folder, 'local.png'));
  writeFileSync(join(folder, 'local.png'), 'local');
  assert.equal(run(['add', folder]).id, 'sample');
  assert.equal(
    readFileSync(join(root, 'sample', 'local.png'), 'utf8'),
    'local',
  );
  run(['add', folder], null, 2);
  const args = ['brief', '--json', '--sources', 'expo', 'table haptics'];
  for (const response of ['fail', 'large', 'malformed', '- [Haptics](/sdk/table)'])
    assert.deepEqual(
      run(args, response).results.map((r) => r.id),
      ['sample'],
    );
  assert.equal(run(args, '- [Table Haptics](/sdk/table)').results.length, 2);
});
