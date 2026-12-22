import { execFileSync } from "node:child_process";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";

export function verify(sha, run, jobs, artifacts) {
  assert.match(sha, /^[a-f0-9]{40}$/);
  assert.equal(run.head_sha, sha);
  assert.equal(run.head_branch, "main");
  assert.equal(run.event, "push");
  assert.equal(run.path, ".github/workflows/ci.yml");
  assert.equal(run.conclusion, "success");
  for (const name of [
    "verify (quality)",
    "verify (web)",
    "verify (bundles)",
    "smoke (android, ubuntu-24.04)",
    "smoke (ios, macos-26)",
  ]) {
    const matches = jobs.filter((job) => job.name === name);
    assert.equal(matches.length, 1, name);
    assert.equal(matches[0].head_sha, sha);
    assert.equal(matches[0].conclusion, "success", name);
  }
  for (const platform of ["android", "ios"]) {
    const name = "smoke-" + platform + "-" + sha;
    assert.ok(
      artifacts.some(
        (a) => a.name === name && !a.expired && a.size_in_bytes > 0,
      ),
      name,
    );
  }
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const repo = process.env.GITHUB_REPOSITORY;
  const sha = process.env.GITHUB_SHA;
  const get = (path) =>
    JSON.parse(
      execFileSync("gh", ["api", `repos/${repo}/${path}`], {
        encoding: "utf8",
      }),
    );
  assert.equal(get("commits/main").sha, sha);
  const [run] = get(
    `actions/workflows/ci.yml/runs?branch=main&event=push&head_sha=${sha}&per_page=1`,
  ).workflow_runs;
  const base = "actions/runs/" + run.id;
  verify(
    sha,
    run,
    get(base + "/jobs?per_page=100").jobs,
    get(base + "/artifacts").artifacts,
  );
  console.log(run.html_url, sha);
}
