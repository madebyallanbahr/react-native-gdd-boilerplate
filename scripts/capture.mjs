// Pictures of the running game in many states and sizes, for the visual review.
// Usage: node scripts/capture.mjs [part of a name]
// tests/captures.json lists the states. Results go to build/captures.
import { spawn } from 'node:child_process';
import { mkdirSync, readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

export const sizes = {
  small: [320, 568],
  phone: [390, 844],
  tablet: [768, 1024],
};
const port = 4174;
const out = 'build/captures';

/** Every state in every size it asks for. Throws on what would be ignored. */
export function plan(states, only = '') {
  const jobs = [];
  for (const [name, state] of Object.entries(states)) {
    const known = [
      'path',
      'storage',
      'tap',
      'wait',
      'see',
      'gone',
      'sizes',
      'text',
    ];
    const odd = Object.keys(state).find((key) => !known.includes(key));
    if (odd) throw Error(`${name}: campo desconhecido ${odd}`);
    if (!/^[a-z0-9-]+$/.test(name)) throw Error(`${name}: use kebab-case`);
    if (!state.see) throw Error(`${name}: diga em see o que precisa aparecer`);
    for (const size of state.sizes ?? ['phone']) {
      if (!sizes[size]) throw Error(`${name}: tamanho desconhecido ${size}`);
      if (name.includes(only)) jobs.push({ name, size, ...state });
    }
  }
  if (!jobs.length) throw Error(`nenhum estado com ${only}`);
  return jobs;
}

async function shoot(browser, { name, size, ...state }) {
  const [width, height] = sizes[size];
  const page = await browser.newPage({
    viewport: { width, height },
    hasTouch: true,
    locale: 'pt-BR',
  });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  try {
    // A saved game opens any state at once, with no playing up to it.
    await page.addInitScript((saved) => {
      for (const [key, value] of Object.entries(saved))
        localStorage.setItem(key, JSON.stringify(value));
    }, state.storage ?? {});
    await page.goto(`http://127.0.0.1:${port}${state.path ?? '/'}`);
    for (const id of state.tap ?? [])
      await page.getByTestId(id).click({ timeout: 40_000 });
    await page.getByTestId(state.see).waitFor({ timeout: 40_000 });
    // What still covers the screen, such as the opening.
    if (state.gone)
      await page
        .getByTestId(state.gone)
        .waitFor({ state: 'detached', timeout: 40_000 });
    await page.waitForTimeout(state.wait ?? 600);
    const file = `${out}/${name}-${size}.png`;
    await page.screenshot({ path: file });
    if (errors.length) throw Error(errors.join('; '));
    return { name, size, file };
  } catch (error) {
    throw Error(`${name} em ${size}: ${error.message}`, { cause: error });
  } finally {
    await page.close();
  }
}

/** All pictures side by side, in color and gray, to judge the set at once. */
async function sheet(browser, shots) {
  const cell = ({ name, size, file }, style = '') =>
    `<figure><img style="${style}" src="data:image/png;base64,${readFileSync(file, 'base64')}"><figcaption>${name} · ${size}</figcaption></figure>`;
  const page = await browser.newPage({
    viewport: { width: 1600, height: 900 },
  });
  await page.setContent(`<style>body{margin:8px;background:#ddd;font:14px sans-serif}
div{display:flex;flex-wrap:wrap;gap:8px}figure{margin:0 0 8px}img{height:620px;display:block}
.far img{height:211px;filter:grayscale(1)}</style>
<div>${shots.map((shot) => cell(shot)).join('')}</div>
<div class="far">${shots.map((shot) => cell(shot)).join('')}</div>`);
  await page.screenshot({ path: `${out}/sheet.png`, fullPage: true });
}

async function main() {
  const jobs = plan(
    JSON.parse(readFileSync('tests/captures.json', 'utf8')),
    process.argv[2],
  );
  mkdirSync(out, { recursive: true });
  const { chromium } = await import('@playwright/test');
  const server = spawn(
    process.execPath,
    [
      'node_modules/serve/build/main.js',
      'dist',
      '-l',
      `tcp://127.0.0.1:${port}`,
    ],
    { stdio: 'ignore' },
  );
  const browser = await chromium.launch({
    args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
  });
  const shots = [];
  const failed = [];
  try {
    for (let i = 0; ; i++)
      try {
        await fetch(`http://127.0.0.1:${port}/`);
        break;
      } catch (error) {
        if (i > 50 || server.exitCode !== null)
          throw Error('servidor não abriu. Rode pnpm run web:build', {
            cause: error,
          });
        await new Promise((done) => setTimeout(done, 100));
      }
    const queue = [...jobs];
    await Promise.all(
      Array.from({ length: 4 }, async () => {
        while (queue.length)
          await shoot(browser, queue.shift()).then(
            (shot) => shots.push(shot),
            (error) => failed.push(error.message),
          );
      }),
    );
    const place = ({ name, size }) =>
      jobs.findIndex((job) => job.name === name && job.size === size);
    shots.sort((a, b) => place(a) - place(b));
    if (shots.length) await sheet(browser, shots);
  } finally {
    await browser.close();
    server.kill();
  }
  for (const message of failed) console.error('✖ ' + message);
  console.log(`${shots.length} de ${jobs.length} capturas em ${out}`);
  if (failed.length) process.exitCode = 1;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) await main();
