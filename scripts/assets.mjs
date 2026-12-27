// Art pipeline gate: rights, provenance, store images and per-scene budgets.
import { Buffer } from 'node:buffer';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PNG } from 'pngjs';
import { validateBytes } from 'gltf-validator';
import { NodeIO } from '@gltf-transform/core';

export const licenses = {
  MIT: { credit: false },
  'CC0-1.0': { credit: false },
  'CC-BY-4.0': {
    credit: true,
    url: 'https://creativecommons.org/licenses/by/4.0/',
  },
};
const unknown = /^(unknown|desconhecid[oa]|n\/?a|tbd|\?+|-+)$/i;
const https = /^https:\/\/[^\s]+$/;
const text = (value) =>
  typeof value === 'string' &&
  value.trim() !== '' &&
  !unknown.test(value.trim());
const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

const realDate = (value) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value ?? '')) return false;
  const time = Date.parse(`${value}T00:00:00Z`);
  // Rolled-over days such as 2026-02-30 do not survive the round trip. The
  // extra 14 hours accept "today" in the earliest time zone.
  return (
    Number.isFinite(time) &&
    new Date(time).toISOString().startsWith(value) &&
    time <= Date.now() + 14 * 3600 * 1000
  );
};

// Checks the record only. Whether the owner really approved is a human check.
export function checkApproval(approval, owner) {
  if (!approval || typeof approval !== 'object') return ['aprovação ausente'];
  const errors = [];
  if (!text(owner) || approval.by !== owner)
    errors.push(`aprovação precisa ser do dono ${owner ?? '(não definido)'}`);
  if (!realDate(approval.date)) errors.push('aprovação sem data ISO válida');
  if (!https.test(approval.link ?? '')) errors.push('aprovação sem link https');
  return errors;
}

// Scripted shapes stay prototypes. Final art comes from an artist or a library
// whose license someone checked, or carries the owner's explicit AI exception.
function checkStage({ stage, provenance: p }, owner) {
  if (stage === 'prototype') return [];
  if (stage !== 'final') return ['stage deve ser prototype ou final'];
  if (p?.kind === 'generated')
    return ['forma gerada por script não pode ser final'];
  if (p?.kind === 'ai')
    return checkApproval(p.exception, owner).map(
      (error) => `imagem de IA como final: ${error}`,
    );
  if (
    p?.kind === 'external' &&
    !(text(p.checked?.by) && realDate(p.checked?.date))
  )
    return ['final externo sem conferência de licença em checked'];
  return [];
}

export function checkEntry(entry, { scenes = {}, ...options } = {}) {
  const errors = [];
  const fail = (message) => errors.push(`${entry?.file ?? '?'}: ${message}`);
  if (!/^[a-z0-9-]+\.(png|glb|wav|mp3)$/.test(entry?.file ?? ''))
    fail('nome deve ser kebab-case .png, .glb, .wav ou .mp3');
  if (!Object.hasOwn(scenes, entry?.scene ?? '')) fail('cena sem orçamento');
  return [...errors, ...checkRights(entry, options)];
}

// Each entry must say who made it, under which license and how to verify it.
export function checkRights(entry, { root = '.', bytes, owner } = {}) {
  const errors = [];
  const fail = (message) => errors.push(`${entry?.file ?? '?'}: ${message}`);
  if (!text(entry?.author)) fail('autor ausente ou desconhecido');
  const license = licenses[entry?.license];
  if (!license) fail(`licença não permitida: ${entry?.license}`);
  const p = entry?.provenance;
  if (!p || typeof p !== 'object') fail('procedência ausente');
  else if (!realDate(p.date)) fail('procedência sem data ISO');
  else if (p.kind === 'generated') {
    if (!text(p.tool) || !existsSync(join(root, p.tool)))
      fail('gerador inexistente no repositório');
  } else if (p.kind === 'original') {
    const local = text(p.source) && existsSync(join(root, p.source));
    if (!local && !https.test(p.source ?? ''))
      fail('fonte editável sem caminho no repositório ou URL https');
  } else if (p.kind === 'external') {
    if (!https.test(p.url ?? '')) fail('origem externa sem URL https');
    if (!https.test(p.licenseUrl ?? ''))
      fail('origem externa sem prova de licença');
    if (!/^[a-f0-9]{64}$/.test(p.sha256 ?? ''))
      fail('origem externa sem sha256 do arquivo obtido');
    else if (bytes && !text(entry.changes)) {
      const sha = createHash('sha256').update(bytes).digest('hex');
      if (sha !== p.sha256)
        fail('sha256 diverge e changes não descreve alteração');
    }
  } else if (p.kind === 'ai') {
    if (!text(p.tool)) fail('imagem de IA sem a ferramenta usada');
  } else fail('procedência deve ser generated, original, external ou ai');
  checkStage(entry ?? {}, owner).forEach(fail);
  if (license?.credit) {
    if (!text(entry.attribution) || !entry.attribution.includes(entry.author))
      fail('CC BY exige attribution com o nome do autor');
    if (!text(entry.changes)) fail('CC BY exige changes, mesmo que "nenhuma"');
  }
  return errors;
}

// CC BY credit must ship with the game, not only live in the manifest.
export function checkCredits(assets, credits) {
  return assets
    .filter((entry) => licenses[entry.license]?.credit)
    .flatMap((entry) => {
      const missing = [entry.attribution, licenses[entry.license].url].filter(
        (part) => typeof part === 'string' && !credits.includes(part),
      );
      return missing.length
        ? [`${entry.file}: assets/CREDITS.md sem ${missing.join(' e ')}`]
        : [];
    });
}

export function inspectPng(bytes) {
  if (!Buffer.from(bytes.subarray(0, 8)).equals(signature))
    throw Error('formato não é PNG');
  const png = PNG.sync.read(Buffer.from(bytes));
  let transparent = false;
  let box = [png.width, png.height, -1, -1];
  for (let y = 0; y < png.height; y++)
    for (let x = 0; x < png.width; x++) {
      const alpha = png.data[4 * (y * png.width + x) + 3];
      if (alpha < 255) transparent = true;
      if (alpha > 0)
        box = [
          Math.min(box[0], x),
          Math.min(box[1], y),
          Math.max(box[2], x),
          Math.max(box[3], y),
        ];
    }
  return {
    width: png.width,
    height: png.height,
    transparent,
    box,
    memory: png.width * png.height * 4,
  };
}

// Short effects only: uncompressed 16-bit PCM decodes to its own data size.
export function inspectWav(bytes) {
  const b = Buffer.from(bytes);
  if (
    b.length < 44 ||
    b.toString('latin1', 0, 4) !== 'RIFF' ||
    b.toString('latin1', 8, 16) !== 'WAVEfmt ' ||
    b.toString('latin1', 36, 40) !== 'data'
  )
    throw Error('formato não é WAV PCM simples');
  const [format, channels] = [b.readUInt16LE(20), b.readUInt16LE(22)];
  const [rate, bits] = [b.readUInt32LE(24), b.readUInt16LE(34)];
  const memory = b.readUInt32LE(40);
  if (format !== 1 || bits !== 16 || channels < 1 || channels > 2 || !rate)
    throw Error('use PCM de 16 bits mono ou estéreo');
  if (memory !== b.length - 44) throw Error('WAV truncado');
  let power = 0;
  for (let at = 44; at + 1 < b.length; at += 2)
    power += (b.readInt16LE(at) / 32768) ** 2;
  // Average level in dB. The peak says nothing about how loud a sound feels.
  const loud = 10 * Math.log10(power / (memory / 2) || 1e-12);
  return { seconds: memory / (rate * channels * 2), memory, loud };
}

// Music and room sound: MPEG-1 Layer III, one constant rate from end to end.
// It is decoded while it plays, so it costs about its own size in memory.
export function inspectMp3(bytes) {
  const b = Buffer.from(bytes);
  const kbps = [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256];
  const rates = [44100, 48000, 32000];
  let frames = 0;
  let rate = 0;
  for (let at = 0; at < b.length;) {
    const speed = kbps[b[at + 2] >> 4];
    const hertz = rates[(b[at + 2] >> 2) & 3];
    if (b[at] !== 0xff || (b[at + 1] & 0xfe) !== 0xfa || !speed || !hertz)
      throw Error('use MP3 MPEG-1 Layer III sem etiquetas');
    if (rate && rate !== hertz) throw Error('MP3 com taxa variável');
    rate = hertz;
    const size = Math.floor((144000 * speed) / hertz) + ((b[at + 2] >> 1) & 1);
    if (at + size > b.length) throw Error('MP3 truncado');
    at += size;
    frames++;
  }
  if (!frames) throw Error('MP3 vazio');
  return { seconds: (frames * 1152) / rate, memory: b.length };
}

export async function inspectGlb(bytes) {
  const report = await validateBytes(new Uint8Array(bytes));
  if (report.issues.numErrors)
    throw Error('glTF inválido: ' + JSON.stringify(report.issues.messages));
  const doc = await new NodeIO().readBinary(new Uint8Array(bytes));
  const root = doc.getRoot();
  let triangles = 0;
  for (const mesh of root.listMeshes())
    for (const p of mesh.listPrimitives()) {
      if (p.getMode() !== 4) throw Error('use somente TRIANGLES');
      triangles +=
        (p.getIndices() ?? p.getAttribute('POSITION')).getCount() / 3;
    }
  const memory = root
    .listAccessors()
    .reduce((sum, accessor) => sum + accessor.getByteLength(), 0);
  return { triangles, textures: root.listTextures().length, memory };
}

// Decoded RGBA for PNG, vertex and index buffers for GLB.
export async function measure(file, bytes) {
  const info = file.endsWith('.png')
    ? inspectPng(bytes)
    : file.endsWith('.wav')
      ? inspectWav(bytes)
      : file.endsWith('.mp3')
        ? inspectMp3(bytes)
        : await inspectGlb(bytes);
  const errors = [];
  if (bytes.length > 1024 * 1024) errors.push(`${file}: acima de 1 MiB`);
  if (file.endsWith('.png') && Math.max(info.width, info.height) > 1024)
    errors.push(`${file}: PNG acima de 1024 px por eixo`);
  if (file.endsWith('.wav') && !(info.seconds > 0 && info.seconds <= 3))
    errors.push(`${file}: efeito WAV fora de 0 a 3 s`);
  if (file.endsWith('.wav') && info.loud < -26)
    errors.push(
      `${file}: ${info.loud.toFixed(1)} dB de média, some no celular. Use -26 dB ou mais, perto de -20`,
    );
  if (file.endsWith('.mp3') && !(info.seconds >= 10 && info.seconds <= 90))
    errors.push(`${file}: trilha MP3 fora de 10 a 90 s`);
  if (file.endsWith('.glb')) {
    if (info.textures)
      errors.push(`${file}: use GLB sem texturas neste perfil`);
    if (!(info.triangles > 0 && info.triangles <= 10000))
      errors.push(`${file}: triângulos fora de 1 a 10000`);
  }
  return { bytes: bytes.length, memory: info.memory, info, errors };
}

export function checkBudgets(scenes, assets, sizes) {
  const errors = [];
  const rows = Object.entries(scenes).map(([scene, budget]) => {
    const used = assets
      .filter((entry) => entry.scene === scene)
      .reduce(
        (sum, entry) => ({
          bytes: sum.bytes + (sizes[entry.file]?.bytes ?? 0),
          memory: sum.memory + (sizes[entry.file]?.memory ?? 0),
        }),
        { bytes: 0, memory: 0 },
      );
    if (!(budget.bytes > 0 && budget.memory > 0))
      errors.push(`${scene}: orçamento precisa de bytes e memory positivos`);
    if (used.bytes > budget.bytes)
      errors.push(`${scene}: ${used.bytes} bytes acima de ${budget.bytes}`);
    if (used.memory > budget.memory)
      errors.push(`${scene}: memória ${used.memory} acima de ${budget.memory}`);
    return { scene, ...used, budget };
  });
  return { errors, rows };
}

// Rules from the Expo 58 icon and splash guide plus Android adaptive icons.
export function checkStoreImages(expo, { root = '.' } = {}) {
  const errors = [];
  const read = (label, path) => {
    if (typeof path !== 'string') return void errors.push(`${label}: ausente`);
    try {
      return inspectPng(readFileSync(join(root, path)));
    } catch (error) {
      errors.push(`${label}: ${path} ${error.message}`);
    }
  };
  const square = (label, image, min) => {
    if (!image) return;
    if (image.width !== image.height)
      errors.push(
        `${label}: precisa ser quadrado, recebeu ${image.width}×${image.height}`,
      );
    if (image.width < min)
      errors.push(`${label}: mínimo ${min} px, recebeu ${image.width}`);
  };
  // Content outside the inner 72 of 108 dp can be cropped by launcher masks.
  const safe = (label, image) => {
    if (!image) return;
    const [x0, y0, x1, y1] = image.box.map((v) => v / image.width);
    if (x0 < 1 / 6 || y0 < 1 / 6 || x1 > 5 / 6 || y1 > 5 / 6)
      errors.push(`${label}: conteúdo fora da zona segura de 72/108 dp`);
  };
  const icon = read('icon', expo.icon);
  square('icon', icon, 1024);
  const ios = expo.ios?.icon;
  if (typeof ios === 'string' && ios.endsWith('.icon')) {
    const dir = join(root, ios);
    const json = join(dir, 'icon.json');
    if (!existsSync(json)) errors.push('ios.icon: icon.json ausente');
    else {
      const names = [];
      const walk = (node) => {
        if (Array.isArray(node)) node.forEach(walk);
        else if (node && typeof node === 'object')
          for (const [key, value] of Object.entries(node))
            if (key === 'image-name') names.push(value);
            else walk(value);
      };
      walk(JSON.parse(readFileSync(json, 'utf8')));
      for (const name of names)
        if (!existsSync(join(dir, 'Assets', name)))
          errors.push(`ios.icon: camada ${name} ausente`);
    }
  } else {
    const image = typeof ios === 'string' ? read('ios.icon', ios) : icon;
    square('ios.icon', image, 1024);
    if (image?.transparent)
      errors.push('ios.icon: iOS não aceita transparência');
  }
  const adaptive = expo.android?.adaptiveIcon;
  if (adaptive?.foregroundImage) {
    const fg = read('adaptiveIcon.foregroundImage', adaptive.foregroundImage);
    square('adaptiveIcon.foregroundImage', fg, 432);
    if (fg && !fg.transparent)
      errors.push('adaptiveIcon.foregroundImage: precisa de transparência');
    safe('adaptiveIcon.foregroundImage', fg);
    if (adaptive.backgroundImage) {
      const bg = read('adaptiveIcon.backgroundImage', adaptive.backgroundImage);
      if (bg && fg && (bg.width !== fg.width || bg.height !== fg.height))
        errors.push(
          'adaptiveIcon.backgroundImage: dimensões diferentes do foreground',
        );
      if (bg?.transparent)
        errors.push('adaptiveIcon.backgroundImage: precisa ser opaco');
    }
    if (adaptive.monochromeImage) {
      const mono = read(
        'adaptiveIcon.monochromeImage',
        adaptive.monochromeImage,
      );
      square('adaptiveIcon.monochromeImage', mono, 432);
      if (mono && !mono.transparent)
        errors.push('adaptiveIcon.monochromeImage: precisa de transparência');
      safe('adaptiveIcon.monochromeImage', mono);
    }
  }
  const splash = (expo.plugins ?? []).find(
    (plugin) => Array.isArray(plugin) && plugin[0] === 'expo-splash-screen',
  )?.[1];
  for (const [label, options] of [
    ['splash', splash],
    ['splash.dark', splash?.dark],
  ]) {
    if (!options?.image) continue;
    const image = read(label, options.image);
    const width = options.imageWidth ?? splash?.imageWidth ?? 100;
    if (image && image.width < width * 3)
      errors.push(
        `${label}: largura mínima ${width * 3} px para imageWidth ${width} em 3x`,
      );
    if (image && !image.transparent)
      errors.push(`${label}: use fundo transparente`);
  }
  if (expo.web?.favicon)
    square('web.favicon', read('web.favicon', expo.web.favicon), 48);
  return errors;
}

// Every image app.json ships, with .icon folders expanded to their layers.
export function appImages(expo, { root = '.' } = {}) {
  const files = new Set();
  const walk = (node) => {
    if (node && typeof node === 'object') Object.values(node).forEach(walk);
    else if (typeof node === 'string' && /^(\.\/)?assets\//.test(node)) {
      const path = normalize(node);
      const layers = join(root, path, 'Assets');
      if (existsSync(layers))
        for (const name of readdirSync(layers))
          files.add(join(path, 'Assets', name));
      else files.add(path);
    }
  };
  walk(expo);
  return [...files].sort();
}

export async function run(root = '.') {
  const folder = join(root, 'assets/game');
  const manifest = JSON.parse(
    readFileSync(join(folder, 'manifest.json'), 'utf8'),
  );
  const { scenes = {}, assets = [], app: images = [] } = manifest;
  const registry = join(root, 'docs/games.json');
  const owner = existsSync(registry)
    ? JSON.parse(readFileSync(registry, 'utf8')).owner
    : undefined;
  const errors = [];
  const files = readdirSync(folder)
    .filter((f) => f !== 'manifest.json')
    .sort();
  const listed = assets.map((entry) => entry.file).sort();
  for (const file of files)
    if (!listed.includes(file))
      errors.push(`${file}: arquivo fora do manifesto`);
  for (const file of listed)
    if (!files.includes(file)) errors.push(`${file}: listado mas ausente`);
  if (new Set(listed).size !== listed.length)
    errors.push('manifesto com arquivo duplicado');
  const sizes = {};
  for (const entry of assets) {
    const path = join(folder, entry.file ?? '');
    const bytes =
      existsSync(path) && statSync(path).isFile()
        ? readFileSync(path)
        : undefined;
    errors.push(...checkEntry(entry, { root, scenes, bytes, owner }));
    if (!bytes) continue;
    try {
      sizes[entry.file] = await measure(entry.file, bytes);
      errors.push(...sizes[entry.file].errors);
    } catch (error) {
      errors.push(`${entry.file}: ${error.message}`);
    }
  }
  const credits = join(root, 'assets/CREDITS.md');
  errors.push(
    ...checkCredits(
      [...assets, ...images],
      existsSync(credits) ? readFileSync(credits, 'utf8') : '',
    ),
  );
  const budgets = checkBudgets(scenes, assets, sizes);
  errors.push(...budgets.errors);
  const app = JSON.parse(readFileSync(join(root, 'app.json'), 'utf8'));
  errors.push(...checkStoreImages(app.expo, { root }));
  const used = appImages(app.expo, { root });
  for (const file of used)
    if (!images.some((entry) => entry.file === file))
      errors.push(`${file}: imagem do app fora do manifesto`);
  for (const entry of images) {
    if (!used.includes(entry.file))
      errors.push(`${entry.file}: listado em app mas não usado em app.json`);
    const path = join(root, entry.file ?? '');
    const bytes =
      existsSync(path) && statSync(path).isFile()
        ? readFileSync(path)
        : undefined;
    errors.push(...checkRights(entry, { root, bytes, owner }));
  }
  return { errors, sizes, rows: budgets.rows };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { errors, sizes, rows } = await run();
  const kib = (n) => (n / 1024).toFixed(1) + ' KiB';
  if (process.argv.includes('--markdown')) {
    console.log('### Orçamento de arte por cena\n');
    console.log('| Cena | Disco | Limite | Memória estimada | Limite |');
    console.log('| --- | --- | --- | --- | --- |');
    for (const row of rows)
      console.log(
        `| ${row.scene} | ${kib(row.bytes)} | ${kib(row.budget.bytes)} | ${kib(row.memory)} | ${kib(row.budget.memory)} |`,
      );
    console.log(
      `\n${errors.length ? '❌ ' + errors.length + ' erro(s)' : '✅ manifesto, ícones e splash válidos'}`,
    );
  } else {
    for (const [file, size] of Object.entries(sizes))
      console.log(file, size.bytes, 'bytes', size.memory, 'memória');
    for (const row of rows)
      console.log(
        `cena ${row.scene}: ${row.bytes}/${row.budget.bytes} bytes, ${row.memory}/${row.budget.memory} memória`,
      );
  }
  for (const error of errors) console.error('✖', error);
  if (errors.length) process.exit(1);
}
