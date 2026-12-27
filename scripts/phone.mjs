// Opens the QR code of the running dev server, after checking that a phone can
// really load the game through it.
// Usage: node scripts/phone.mjs [port] while `pnpm start` runs.
import { execFileSync, spawn } from 'node:child_process';
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { PNG } from 'pngjs';
import { toQR } from 'toqr';

const accept = {
  'expo-platform': 'ios',
  accept: 'application/expo+json,application/json',
};

/** The public address a manifest gives, and where its code is. */
export function addresses(manifest, project) {
  const host = manifest?.extra?.expoClient?.hostUri;
  const root = manifest?.extra?.expoGo?.developer?.projectRoot;
  const bundle = manifest?.launchAsset?.url;
  if (!host || !bundle) throw Error('o servidor não respondeu um manifesto');
  if (/^(127\.|localhost|\[?::1)/.test(host))
    throw Error('endereço só deste computador, que o celular não alcança');
  if (root && root !== project)
    throw Error(`essa porta serve outro projeto: ${root}`);
  const local = /^(127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|localhost)/;
  const web = `${local.test(host) ? 'http' : 'https'}://${host}`;
  return { app: `exp://${host}`, web, bundle: new URL(bundle, web + '/').href };
}

/** Black squares on white, with the quiet border that readers need. */
export function picture(text, scale = 12) {
  const code = toQR(text);
  const cells = Math.sqrt(code.length);
  const side = (cells + 8) * scale;
  const png = new PNG({ width: side, height: side });
  png.data.fill(255);
  for (let y = 0; y < side; y++)
    for (let x = 0; x < side; x++) {
      const [i, j] = [Math.floor(x / scale) - 4, Math.floor(y / scale) - 4];
      if (i >= 0 && j >= 0 && i < cells && j < cells && code[j * cells + i])
        png.data.set([0, 0, 0], 4 * (y * side + x));
    }
  return PNG.sync.write(png);
}

function show(file) {
  const wsl =
    process.platform === 'linux' &&
    /microsoft/i.test(readFileSync('/proc/version', 'utf8'));
  if (wsl) {
    // Windows does not open pictures from the Linux side reliably.
    const run = (command) =>
      execFileSync('powershell.exe', ['-NoProfile', '-Command', command], {
        encoding: 'utf8',
      }).trim();
    const folder = run('Write-Output $env:TEMP');
    const inside = execFileSync('wslpath', [folder], { encoding: 'utf8' });
    copyFileSync(file, join(inside.trim(), 'expo-phone.png'));
    run('Start-Process "$env:TEMP\\expo-phone.png"');
    return;
  }
  const open = { darwin: 'open', win32: 'explorer' }[process.platform];
  spawn(open ?? 'xdg-open', [file], { stdio: 'ignore', detached: true })
    .on('error', () => console.error('abra a imagem à mão'))
    .unref();
}

async function main() {
  const port = Number(process.argv[2] ?? 8081);
  const ask = (url) =>
    fetch(url, { headers: accept, signal: AbortSignal.timeout(120_000) });
  const local = await ask(`http://127.0.0.1:${port}/`).catch((cause) => {
    throw Error(`nada na porta ${port}. Rode pnpm start`, { cause });
  });
  const { app, web, bundle } = addresses(await local.json(), process.cwd());
  const far = await ask(web);
  if (!far.ok) throw Error(`o endereço público respondeu ${far.status}`);
  const code = await ask(bundle);
  const bytes = (await code.arrayBuffer()).byteLength;
  // A build error also arrives here, as a short text.
  if (!code.ok) throw Error(`o código não compila: ${code.status}`);
  mkdirSync('build', { recursive: true });
  writeFileSync('build/phone.png', picture(app));
  console.log(
    `${app}\ncódigo ${(bytes / 1e6).toFixed(1)} MB, QR em build/phone.png`,
  );
  if (!process.env.CI) show('build/phone.png');
}

if (import.meta.url === pathToFileURL(process.argv[1]).href)
  await main().catch((error) => {
    console.error('✖ ' + error.message);
    process.exitCode = 1;
  });
