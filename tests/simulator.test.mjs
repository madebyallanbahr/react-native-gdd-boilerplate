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
// `loads` are the values the machine reports, one per check.
function run(command, { loads = [], env = {} } = {}) {
  const home = mkdtempSync(join(tmpdir(), 'sim-'));
  const tool = (name, body) =>
    writeFileSync(join(home, name), `#!/bin/bash\n${body}\n`, { mode: 0o755 });
  writeFileSync(join(home, 'devices.json'), JSON.stringify(devices));
  writeFileSync(join(home, 'loads'), loads.join('\n') + '\n');
  tool('xcrun', `cat "${home}/devices.json"`);
  tool(
    'sysctl',
    `n=$(head -1 "${home}/loads"); if (($(wc -l < "${home}/loads") > 1)); then sed -i 1d "${home}/loads"; fi; echo "{ $n.50 1.00 1.00 }"`,
  );
  tool('ps', 'echo CPU');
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

test('espera a carga baixar e segue com aviso se não baixar', () => {
  const calm = run('settle', { loads: [450, 200, 59] });
  assert.equal(calm.status, 0, calm.output);
  assert.match(calm.output, /load 450[\s\S]*load 200[\s\S]*load 59, testing/);
  assert.doesNotMatch(calm.output, /warning/);
  const busy = run('settle', { loads: [450], env: { SETTLE_LIMIT: '0' } });
  assert.equal(busy.status, 0, busy.output);
  assert.match(busy.output, /::warning::Simulator still busy, load 450/);
});
