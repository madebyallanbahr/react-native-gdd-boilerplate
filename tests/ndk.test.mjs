import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';

const [, version] = readFileSync(
  'node_modules/react-native/gradle/libs.versions.toml',
  'utf8',
).match(/^ndkVersion = "(.+)"$/m);
const ndk = `ndk/${version}`;
const clang = `${ndk}/toolchains/llvm/prebuilt/linux-x86_64/bin/clang`;
const good = `for f in ${ndk}/source.properties ${ndk}/build/cmake/android.toolchain.cmake ${clang} cmake/3.22.1/bin/cmake cmake/3.22.1/bin/ninja; do mkdir -p "$(dirname "$ANDROID_HOME/$f")"; echo ok > "$ANDROID_HOME/$f"; done`;

// Each entry of `installs` is what the nth sdkmanager call does.
function run(installs, before = 'true') {
  const sdk = mkdtempSync(join(tmpdir(), 'ndk-'));
  const bin = join(sdk, 'cmdline-tools/latest/bin');
  mkdirSync(bin, { recursive: true });
  const calls = join(sdk, 'calls');
  writeFileSync(calls, '');
  const cases = installs.map((body, i) => `${i + 1}) ${body}\n;;`).join('\n');
  writeFileSync(
    join(bin, 'sdkmanager'),
    `#!/bin/bash\necho "$*" >> "${calls}"\ncase $(wc -l < "${calls}") in\n${cases}\nesac\n`,
    { mode: 0o755 },
  );
  const env = { ...process.env, ANDROID_HOME: sdk, RETRY_DELAY: '0' };
  spawnSync('bash', ['-c', before], { env });
  const { status, stdout, stderr } = spawnSync('bash', ['scripts/ndk.sh'], {
    env,
    encoding: 'utf8',
  });
  const lines = readFileSync(calls, 'utf8').split('\n').filter(Boolean);
  return { status, output: stdout + stderr, calls: lines.length, lines };
}

test('NDK já instalado não baixa de novo', () => {
  const result = run(['exit 1'], good);
  assert.deepEqual([result.status, result.calls], [0, 0], result.output);
});

test('NDK corrompido ou incompleto reinstala do zero', () => {
  for (const bad of ['exit 1', `${good}; rm "$ANDROID_HOME/${clang}"`]) {
    const result = run([
      bad,
      `[ ! -e "$ANDROID_HOME/${ndk}" ] || exit 1\n${good}`,
    ]);
    assert.deepEqual([result.status, result.calls], [0, 2], result.output);
    assert.ok(result.lines[0].includes(`ndk;${version}`));
  }
});

test('falha persistente do NDK para após três tentativas', () => {
  const result = run(['exit 1', 'exit 1', 'exit 1', good]);
  assert.deepEqual([result.status, result.calls], [1, 3], result.output);
});
