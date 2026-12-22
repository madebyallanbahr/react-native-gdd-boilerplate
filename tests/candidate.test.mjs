import { verify } from "../scripts/candidate.mjs";
import test from "node:test";
import assert from "node:assert/strict";
const sha = "a".repeat(40);
const run = {
  head_sha: sha,
  head_branch: "main",
  event: "push",
  path: ".github/workflows/ci.yml",
  conclusion: "success",
};
const jobs = [
  "verify (quality)",
  "verify (web)",
  "verify (bundles)",
  "smoke (android, ubuntu-24.04)",
  "smoke (ios, macos-26)",
].map((name) => ({ ...run, name }));
const artifacts = ["android", "ios"].map((p) => ({
  name: "smoke-" + p + "-" + sha,
  size_in_bytes: 100,
  expired: false,
}));
test("promoção exige evidência do mesmo push", () => {
  verify(sha, run, jobs, artifacts);
  for (const change of [
    { head_sha: "b".repeat(40) },
    { event: "pull_request" },
    { head_branch: "fork" },
    { conclusion: "failure" },
    { path: "other" },
  ])
    assert.throws(() => verify(sha, { ...run, ...change }, jobs, artifacts));
  for (const change of [
    { head_sha: "b".repeat(40) },
    { conclusion: "skipped" },
    { conclusion: "failure" },
  ])
    assert.throws(() =>
      verify(
        sha,
        run,
        [...jobs.slice(0, -1), { ...jobs.at(-1), ...change }],
        artifacts,
      ),
    );
  assert.throws(() => verify(sha, run, jobs.slice(1), artifacts));
  assert.throws(() => verify(sha, run, jobs, artifacts.slice(1)));
  assert.throws(() =>
    verify(
      sha,
      run,
      jobs,
      artifacts.map((a) => ({ ...a, expired: true })),
    ),
  );
});
