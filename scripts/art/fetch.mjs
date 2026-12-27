// Brings one CC0 texture or model of Poly Haven, checked, with its real size.
// Usage: node scripts/art/fetch.mjs <texture|model> <id> [1k|2k]
// Files go to build/sources, outside the app. Prints the origin to register.
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, normalize } from 'node:path';
import { pathToFileURL } from 'node:url';

const api = 'https://api.polyhaven.com';
const maps = {
  'diff.jpg': ['Diffuse'],
  'rough.jpg': ['Rough'],
  'disp.jpg': ['Displacement'],
};

/** What to download, as [name in the folder, address and md5]. */
export function choose(kind, files, size = '1k') {
  if (kind === 'texture') {
    const found = Object.entries(maps).flatMap(([name, keys]) => {
      const file = keys.map((key) => files[key]?.[size]?.jpg).find(Boolean);
      return file ? [[name, file]] : [];
    });
    if (found[0]?.[0] !== 'diff.jpg')
      throw Error('textura sem cor neste tamanho');
    return found;
  }
  if (kind !== 'model') throw Error('use texture ou model');
  const main = files.gltf?.[size]?.gltf;
  if (!main) throw Error('modelo sem glTF neste tamanho');
  return [['model.gltf', main], ...Object.entries(main.include ?? {})];
}

/** Only from the library itself, and only inside the folder. */
export function check(name, { url }) {
  const { protocol, hostname } = new URL(url);
  if (protocol !== 'https:' || hostname !== 'dl.polyhaven.org')
    throw Error(`endereço fora do acervo: ${url}`);
  const path = normalize(name);
  if (path.startsWith('..') || path.startsWith('/'))
    throw Error(`caminho fora da pasta: ${name}`);
  return path;
}

async function get(url) {
  const response = await fetch(url, {
    headers: { 'user-agent': 'game-asset-fetch/1.0' },
    redirect: 'error',
    signal: AbortSignal.timeout(60_000),
  });
  if (!response.ok) throw Error(`${response.status} em ${url}`);
  return new Uint8Array(await response.arrayBuffer());
}
const json = async (path) =>
  JSON.parse(new TextDecoder().decode(await get(api + path)));

async function main([kind, id, size]) {
  if (!/^[\w-]+$/.test(id ?? ''))
    throw Error('uso: fetch.mjs <texture|model> <id> [1k|2k]');
  const [files, info] = await Promise.all([
    json(`/files/${id}`),
    json(`/info/${id}`),
  ]);
  const folder = join('build/sources', kind, id);
  const got = await Promise.all(
    choose(kind, files, size).map(async ([name, file]) => {
      const path = join(folder, check(name, file));
      const bytes = await get(file.url);
      if (createHash('md5').update(bytes).digest('hex') !== file.md5)
        throw Error(`arquivo corrompido: ${name}`);
      mkdirSync(dirname(path), { recursive: true });
      writeFileSync(path, bytes);
      return [name, createHash('sha256').update(bytes).digest('hex')];
    }),
  );
  const origin = {
    url: `https://polyhaven.com/a/${id}`,
    licenseUrl: 'https://polyhaven.com/license',
    license: 'CC0-1.0',
    author: Object.keys(info.authors ?? {}).join(', '),
    // The library gives millimeters. A texture covers this much of the world.
    meters: (info.dimensions ?? []).map((side) => side / 1000),
    sha256: Object.fromEntries(got),
  };
  writeFileSync(join(folder, 'origin.json'), JSON.stringify(origin, null, 2));
  console.log(folder, JSON.stringify(origin, null, 2));
}

if (import.meta.url === pathToFileURL(process.argv[1]).href)
  await main(process.argv.slice(2)).catch((error) => {
    console.error('✖ ' + error.message);
    process.exitCode = 1;
  });
