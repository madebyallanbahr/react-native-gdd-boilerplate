import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import configure from "../app.config.js";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const app = require("../app.json");
const eas = require("../eas.json");

test("perfis, vínculo e identidade", () => {
  const dir = mkdtempSync(join(tmpdir(), "expo-"));
  const cwd = process.cwd(),
    env = process.env;
  try {
    process.chdir(dir);
    const identity = {
      name: "Orbit",
      slug: "orbit",
      scheme: "orbit",
      id: "br.studio.orbit",
      owner: "studio",
      projectId: "21aecbf0-b61b-4f42-a7ac-5d1846801939",
      backends: {
        dev: "https://dev.orbit.br",
        staging: "https://staging.orbit.br",
        prod: "https://orbit.br",
      },
    };
    const run = () => configure({ config: structuredClone(app.expo) });
    for (const [profile, suffix] of Object.entries({
      simulator: ".dev",
      preview: ".staging",
      production: "",
    })) {
      process.env = { EAS_BUILD_PROFILE: profile, ...eas.build[profile].env };
      writeFileSync("mobile.json", JSON.stringify(identity));
      const result = run();
      assert.equal(result.android.package, identity.id + suffix);
      assert.equal(result.ios.bundleIdentifier, result.android.package);
      assert.equal(result.scheme, identity.scheme + suffix);
      assert.equal(
        result.extra.backend,
        identity.backends[process.env.APP_VARIANT],
      );
      process.env.EAS_BUILD_PROJECT_ID = "wrong";
      assert.throws(run);
      delete process.env.EAS_BUILD_PROJECT_ID;
      for (const id of [undefined, "com.example.game"]) {
        writeFileSync("mobile.json", JSON.stringify({ ...identity, id }));
        assert.throws(run);
      }
    }
  } finally {
    process.chdir(cwd);
    process.env = env;
    rmSync(dir, { recursive: true });
  }
});

test("manifest final bloqueia câmera", () => {
  const dir = mkdtempSync(join(tmpdir(), "manifest-"));
  try {
    for (const permission of ["INTERNET", "CAMERA"]) {
      const file = join(dir, "manifest.xml");
      writeFileSync(
        file,
        `<manifest package="br.studio.game" xmlns:android="http://schemas.android.com/apk/res/android"><uses-permission android:name="android.permission.${permission}"/></manifest>`,
      );
      assert.equal(
        spawnSync("python3", ["scripts/permissions.py", file]).status,
        permission === "INTERNET" ? 0 : 1,
      );
    }
  } finally {
    rmSync(dir, { recursive: true });
  }
});
