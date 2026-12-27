import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { affectsApp } from '../scripts/changes.mjs';

test('smoke nativo só é dispensado quando nada chega ao app', () => {
  for (const file of [
    'docs/QA.md',
    'docs/games.json',
    'README.md',
    'references/knight/meta.json',
    'openspec/changes/add-orbit/tasks.md',
    '.agents/skills/game-level/SKILL.md',
    '.claude/skills/game-level',
    'tests/visual.test.mjs',
    'scripts/refs.mjs',
  ])
    assert.equal(affectsApp([file]), false, file);
  for (const file of [
    'src/app/index.tsx',
    'assets/game/orb.glb',
    'app.json',
    'app.config.js',
    'package.json',
    'pnpm-lock.yaml',
    'fingerprint.config.js',
    '.maestro/signal.yaml',
    '.github/workflows/ci.yml',
    'scripts/native.sh',
    'scripts/smoke.sh',
    'scripts/changes.mjs',
    'src/docs/note.md',
    'novo.txt',
  ]) {
    assert.equal(affectsApp([file]), true, file);
    assert.equal(affectsApp(['docs/QA.md', file]), true, file);
  }
  // No list means the diff failed, so test everything.
  assert.equal(affectsApp([]), true);
});

test('main compila tudo e a casca nunca guarda JavaScript', () => {
  const ci = readFileSync('.github/workflows/ci.yml', 'utf8');
  assert.match(
    ci,
    /id: shell\n\s+if: github\.event_name == 'pull_request'\n\s+uses: actions\/cache\/restore/,
  );
  assert.match(
    ci,
    /cancel-in-progress: \$\{\{ github\.event_name == 'pull_request' \}\}/,
  );
  const native = readFileSync('scripts/native.sh', 'utf8');
  assert.match(
    native,
    /zip -qd "\$shell\/app\.apk" assets\/index\.android\.bundle/,
  );
  assert.match(native, /rm "\$shell\/Signaldev\.app\/main\.jsbundle"/);
  assert.ok(existsSync('fingerprint.config.js'));
});
