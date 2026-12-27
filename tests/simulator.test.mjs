import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';

const devices = {
  devices: {
    'com.apple.CoreSimulator.SimRuntime.tvOS-26-4': [
      { udid: 'TV', name: 'Apple TV' },
    ],
    'com.apple.CoreSimulator.SimRuntime.iOS-26-4': [
      { udid: 'PAD', name: 'iPad Pro' },
      { udid: 'PHONE', name: 'iPhone 17 Pro' },
    ],
  },
};
// `frees` is the idle CPU the machine reports, one per check.
function run(command, { frees = [], env = {} } = {}) {
  const home = mkdtempSync(join(tmpdir(), 'sim-'));
  const tool = (name, body) =>
    writeFileSync(join(home, name), `#!/bin/bash\n${body}\n`, { mode: 0o755 });
  writeFileSync(join(home, 'devices.json'), JSON.stringify(devices));
  writeFileSync(join(home, 'frees'), frees.join('\n') + '\n');
  tool('xcrun', `cat "${home}/devices.json"`);
  tool(
    'top',
    `n=$(head -1 "${home}/frees"); if (($(wc -l < "${home}/frees") > 1)); then sed -i 1d "${home}/frees"; fi
echo "CPU usage: 1.0% user, 0.0% sys, 99.0% idle"
echo "CPU usage: 9.1% user, 9.1% sys, $n.8% idle"`,
  );
  // Long enough to break a pipe that closes early.
  tool('ps', 'seq 200000');
  tool('sudo', 'exit 0');
  const { status, stdout, stderr } = spawnSync(
    'bash',
    ['scripts/simulator.sh', command],
    {
      encoding: 'utf8',
      env: {
        ...process.env,
        CI: 'true',
        HOME: home,
        PATH: `${home}:${process.env.PATH}`,
        SETTLE_PAUSE: '0',
        ...env,
      },
    },
  );
  return { status, output: stdout + stderr, home };
}

test('escolhe um iPhone e desliga só serviços ociosos antes de ligar', () => {
  assert.equal(run('udid').output.trim(), 'PHONE');
  const { status, output, home } = run('slim');
  assert.equal(status, 0, output);
  const plist = readFileSync(
    join(
      home,
      'Library/Developer/CoreSimulator/Devices/PHONE/data/var/db/com.apple.xpc.launchd/disabled.plist',
    ),
    'utf8',
  );
  assert.match(plist, /<key>com\.apple\.healthd<\/key>\s*<true\/>/);
  // Accessibility, sound and the app launcher are part of what the smoke tests.
  assert.doesNotMatch(plist, /accessibility|audio|SpringBoard|backboard/i);
  assert.equal(run('slim', { env: { CI: '' } }).status, 2);
});

test('espera a CPU folgar duas vezes e segue com aviso se não folgar', () => {
  const calm = run('settle', { frees: [3, 45, 20, 41, 60] });
  assert.equal(calm.status, 0, calm.output);
  assert.deepEqual(
    [...calm.output.matchAll(/cpu free (\d+)%/g)].map((m) => Number(m[1])),
    [3, 45, 20, 41, 60],
  );
  assert.doesNotMatch(calm.output, /warning/);
  const busy = run('settle', { frees: [5], env: { SETTLE_LIMIT: '0' } });
  assert.equal(busy.status, 0, busy.output);
  assert.match(busy.output, /::warning::Simulator still busy/);
});
