// Says if a pull request can change the installed app. Anything unknown can.
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const outside = [
  /^(docs|references|openspec|\.agents|\.claude)\//,
  /^[^/]+\.md$/,
  /^tests\/[^/]+\.(test\.mjs|spec\.ts)$/,
  /^tests\/[^/]+\.spec\.ts-snapshots\//,
  /^scripts\/(refs|research|visual|direction|games|phone|capture)\.mjs$/,
];

export const affectsApp = (files) =>
  !files.length || files.some((file) => !outside.some((r) => r.test(file)));

if (import.meta.url === pathToFileURL(process.argv[1]).href)
  console.log(affectsApp(readFileSync(0, 'utf8').split('\0').filter(Boolean)));
