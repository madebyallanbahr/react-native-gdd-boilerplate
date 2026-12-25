// Production gate: owner approvals on record and only final assets in use.
// It never judges beauty. See docs/QUALITY.md.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';
import { appImages, checkApproval } from './assets.mjs';

export const gates = {
  concept: 'conceito',
  references: 'quadro de referências',
  artDirection: 'direção de arte',
  verticalSlice: 'fatia vertical',
};
const statuses = ['example', 'prototype', 'production'];
const code = /\.[cm]?[jt]sx?$/;
const variant = /\.(web|ios|android|native)(?=\.[jt]sx?$)/;
const media =
  'png|jpe?g|webp|gif|avif|svg|glb|gltf|wav|mp3|m4a|ogg|mp4|ttf|otf';
const embedded = new RegExp(
  `^(data:(image|audio|video|font|model)/|https?://\\S+\\.(${media})(\\?|#|$))`,
  'i',
);

const isFile = (path) => existsSync(path) && statSync(path).isFile();

// All platform variants of a local import, since each one ships somewhere.
function resolve(root, from, name) {
  const base = name.startsWith('@/assets/')
    ? name.slice(2)
    : name.startsWith('@/')
      ? join('src', name.slice(2))
      : join(dirname(from), name);
  const path = normalize(base);
  if (isFile(join(root, path)) && !code.test(path)) return [path];
  const stem = path.replace(variant, '').replace(code, '');
  const found = [];
  for (const start of [stem, join(stem, 'index')])
    for (const platform of ['', '.web', '.ios', '.android', '.native'])
      for (const end of ['ts', 'tsx', 'js', 'jsx', 'mjs', 'cjs', 'json']) {
        const file = `${start}${platform}.${end}`;
        if (isFile(join(root, file))) found.push(file);
      }
  return found;
}

function scan(path, source) {
  const names = [];
  const errors = [];
  if (path.endsWith('.css')) {
    for (const [, name] of source.matchAll(
      /(?:url\(|@import\s+(?!url))\s*['"]?([^'")\s;]+)/g,
    ))
      if (/^(data:|https?:|\/\/)/.test(name))
        errors.push(`${path}: recurso embutido ou remoto sem origem`);
      else names.push(/^[.@]/.test(name) ? name : `./${name}`);
    return { names, errors };
  }
  const visit = (node) => {
    if (
      (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) &&
      node.moduleSpecifier
    )
      names.push(node.moduleSpecifier.text);
    else if (ts.isCallExpression(node)) {
      const target = node.expression;
      const loads =
        target.kind === ts.SyntaxKind.ImportKeyword ||
        (ts.isIdentifier(target) && target.text === 'require');
      if (
        loads &&
        node.arguments[0] &&
        ts.isStringLiteralLike(node.arguments[0])
      )
        names.push(node.arguments[0].text);
      else if (loads || target.getText().startsWith('require.context'))
        errors.push(`${path}: carga dinâmica impede conferir os assets`);
    } else if (ts.isStringLiteralLike(node) && embedded.test(node.text.trim()))
      errors.push(`${path}: recurso embutido ou remoto sem origem`);
    ts.forEachChild(node, visit);
  };
  visit(
    ts.createSourceFile(
      path,
      source,
      ts.ScriptTarget.Latest,
      true,
      // Plain .ts allows <T>x casts that the TSX grammar rejects.
      /\.[cm]?ts$/.test(path) ? ts.ScriptKind.TS : ts.ScriptKind.TSX,
    ),
  );
  return { names, errors };
}

// Files under assets/ plus any non-code file reachable from the given sources.
export function traceAssets(entries, { root = '.' } = {}) {
  const assets = new Set();
  const errors = [];
  const seen = new Set();
  const queue = [...entries];
  while (queue.length) {
    const path = queue.pop();
    if (seen.has(path)) continue;
    seen.add(path);
    const readable = code.test(path) || /\.(css|json)$/.test(path);
    if (path.startsWith('assets/') || !readable) {
      assets.add(path);
      continue;
    }
    if (path.endsWith('.json')) continue;
    const found = scan(path, readFileSync(join(root, path), 'utf8'));
    errors.push(...found.errors);
    for (const name of found.names) {
      if (!/^(\.|@\/)/.test(name)) continue;
      const files = resolve(root, path, name);
      if (!files.length) errors.push(`${path}: ${name} não encontrado`);
      queue.push(...files);
    }
  }
  return { assets: [...assets].sort(), errors };
}

const walk = (root, folder) =>
  existsSync(join(root, folder))
    ? readdirSync(join(root, folder), { withFileTypes: true }).flatMap(
        (item) =>
          item.isDirectory()
            ? walk(root, join(folder, item.name))
            : [join(folder, item.name)],
      )
    : [];
const base = (path) => path.split('/').pop();

export function checkGates(game, owner) {
  const errors = [];
  const fail = (message) => errors.push(`${game.id}: ${message}`);
  const records = game.gates ?? {};
  for (const name of Object.keys(records))
    if (!Object.hasOwn(gates, name)) fail(`portão desconhecido ${name}`);
  let previous;
  let missing;
  for (const [name, label] of Object.entries(gates)) {
    const record = records[name];
    if (!record) {
      missing ??= label;
      if (game.status === 'production') fail(`${label}: aprovação ausente`);
      continue;
    }
    for (const error of checkApproval(record, owner))
      fail(`${label}: ${error}`);
    if (missing && game.status !== 'production')
      fail(`${label}: aprovado antes de ${missing}`);
    if (previous && record.date < previous.date)
      fail(`${label}: data anterior ao portão que o precede`);
    previous = record;
  }
  const links = Object.values(records).map((record) => record?.link);
  if (new Set(links).size !== links.length)
    fail('cada portão precisa do próprio link de aprovação');
  return errors;
}

function checkProduction(game, { root, files, manifest, expo }) {
  const folders = new Set(['src/app']);
  for (const route of game.routes)
    for (
      let dir = dirname(route);
      dir.startsWith('src/app');
      dir = dirname(dir)
    )
      folders.add(dir);
  const entries = files.filter(
    (file) =>
      game.routes.includes(file.replace(variant, '')) ||
      (folders.has(dirname(file)) && /^(_layout|\+)/.test(base(file))),
  );
  const { assets, errors } = traceAssets(entries, { root });
  const stages = new Map([
    ...(manifest.assets ?? []).map((e) => [`assets/game/${e.file}`, e.stage]),
    ...(manifest.app ?? []).map((e) => [e.file, e.stage]),
  ]);
  for (const file of new Set([...assets, ...appImages(expo, { root })])) {
    if (/\.css$/.test(file)) continue;
    if (!stages.has(file)) errors.push(`${file} sem origem no manifesto`);
    else if (stages.get(file) !== 'final')
      errors.push(`${file} não é asset final`);
  }
  return errors.map((error) => `${game.id}: ${error}`);
}

export function run(root = '.') {
  const read = (path) => JSON.parse(readFileSync(join(root, path), 'utf8'));
  const { owner, games = [] } = read('docs/games.json');
  const manifest = read('assets/game/manifest.json');
  const { expo } = read('app.json');
  const files = walk(root, 'src/app').filter((file) => code.test(file));
  const routes = files
    .filter((file) => !/^(_layout|\+)/.test(base(file)))
    .map((file) => file.replace(variant, ''));
  const errors = [];
  if (typeof owner !== 'string' || !owner.trim())
    errors.push('docs/games.json: owner ausente');
  if (new Set(games.map((game) => game.id)).size !== games.length)
    errors.push('docs/games.json: id repetido');
  for (const route of new Set(routes))
    if (!games.some((game) => game.routes?.includes(route)))
      errors.push(`${route}: rota sem jogo em docs/games.json`);
  for (const game of games) {
    if (!/^[a-z0-9-]+$/.test(game.id ?? ''))
      errors.push(`${game.id}: id deve ser kebab-case`);
    if (!statuses.includes(game.status))
      errors.push(`${game.id}: status deve ser ${statuses.join(', ')}`);
    errors.push(...checkGates(game, owner));
    if (!Array.isArray(game.routes) || !game.routes.length) {
      errors.push(`${game.id}: jogo sem rotas`);
      continue;
    }
    for (const route of game.routes)
      if (!routes.includes(route))
        errors.push(`${game.id}: rota ${route} inexistente`);
    if (game.status === 'production')
      errors.push(...checkProduction(game, { root, files, manifest, expo }));
  }
  return { errors, games };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { errors, games } = run();
  if (process.argv.includes('--markdown')) {
    console.log('\n### Portões por jogo\n');
    console.log(`| Jogo | Estado | ${Object.values(gates).join(' | ')} |`);
    console.log('| --- | --- | --- | --- | --- | --- |');
    for (const game of games)
      console.log(
        `| ${game.title ?? game.id} | ${game.status} | ${Object.keys(gates)
          .map((gate) => game.gates?.[gate]?.date ?? 'pendente')
          .join(' | ')} |`,
      );
    console.log('\nA CI confere registros e origem. Não julga beleza.');
  } else
    for (const game of games)
      console.log(
        `jogo ${game.id}: ${game.status}, ${Object.keys(game.gates ?? {}).length}/4 portões`,
      );
  for (const error of errors) console.error('✖', error);
  if (errors.length) process.exit(1);
}
