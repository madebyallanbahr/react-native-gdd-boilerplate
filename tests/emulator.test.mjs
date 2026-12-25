import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";

const image = "system-images/android-35/default/x86_64";
const good = `mkdir -p "$ANDROID_HOME/emulator/lib" "$ANDROID_HOME/${image}"
for f in emulator/emulator emulator/lib/hardware-properties.ini ${image}/{system.img,vendor.img,ramdisk.img,kernel-ranchu,build.prop,package.xml}; do echo ok > "$ANDROID_HOME/$f"; done`;

// Each entry of `installs` is what the nth sdkmanager call does.
function run(installs, avd = "exit 0") {
  const sdk = mkdtempSync(join(tmpdir(), "sdk-"));
  const bin = join(sdk, "cmdline-tools/latest/bin");
  mkdirSync(bin, { recursive: true });
  const calls = join(sdk, "calls");
  writeFileSync(calls, "");
  const cases = installs.map((body, i) => `${i + 1}) ${body}\n;;`).join("\n");
  writeFileSync(
    join(bin, "sdkmanager"),
    `#!/bin/bash\necho "$*" >> "${calls}"\ncase $(wc -l < "${calls}") in\n${cases}\nesac\n`,
    { mode: 0o755 },
  );
  writeFileSync(join(bin, "avdmanager"), `#!/bin/bash\n${avd}\n`, {
    mode: 0o755,
  });
  const result = spawnSync("bash", ["scripts/emulator.sh"], {
    env: { ...process.env, ANDROID_HOME: sdk, RETRY_DELAY: "0" },
    encoding: "utf8",
  });
  return {
    status: result.status,
    output: result.stdout + result.stderr,
    calls: readFileSync(calls, "utf8").trim().split("\n").length,
  };
}

test("emulador íntegro instala uma vez", () => {
  const result = run([good]);
  assert.equal(result.status, 0, result.output);
  assert.equal(result.calls, 1);
});

test("download recusado ou pacote incompleto com saída 0 reinstala do zero", () => {
  for (const bad of [
    "exit 1",
    `${good}; rm "$ANDROID_HOME/${image}/system.img"`,
    `${good}; rm "$ANDROID_HOME/emulator/lib/hardware-properties.ini"`,
  ]) {
    const result = run([
      bad,
      `[ ! -e "$ANDROID_HOME/emulator" ] && [ ! -e "$ANDROID_HOME/${image}" ] || exit 1\n${good}`,
    ]);
    assert.equal(result.status, 0, result.output);
    assert.equal(result.calls, 2);
  }
});

test("falha persistente encerra o job após três tentativas", () => {
  assert.deepEqual(
    [run(["exit 1", "exit 1", "exit 1", good])].map((r) => [r.status, r.calls]),
    [[1, 3]],
  );
  const avd = run([good, good, good, good], "exit 1");
  assert.deepEqual([avd.status, avd.calls], [1, 3]);
});
