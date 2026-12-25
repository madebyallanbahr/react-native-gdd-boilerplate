import { test, expect, type Page } from '@playwright/test';
import {
  begin,
  type Box,
  describe,
  rope,
  step,
  tap,
  under,
} from '../src/game/box';
import { levels } from '../src/game/box-levels';
import { STEP_MS } from '../src/game/orbit';

const now = new Date('2026-12-25T12:00:00Z');
// The turning arm may round a few edge pixels differently between runs. Pins,
// sounds and rope are checked by value.
const raster = { maxDiffPixels: 20 };
const button = (page: Page, name: string) =>
  page.getByRole('button', { name, exact: true });
const surface = (page: Page) => page.getByTestId('surface');
const setVisibility = (page: Page, state: 'hidden' | 'visible') =>
  page.evaluate((value) => {
    Object.defineProperty(document, 'visibilityState', {
      configurable: true,
      get: () => value,
    });
    document.dispatchEvent(new Event('visibilitychange'));
  }, state);

// The same pure rules run beside the page and say when to touch. Touches land
// a few steps inside the target, so frame rounding cannot change the result.
class Pilot {
  box!: Box;
  constructor(readonly page: Page) {}
  async open() {
    await this.page.addInitScript(() => {
      const played: string[] = [];
      Object.assign(window, { played });
      HTMLMediaElement.prototype.play = function () {
        const name = /kalimba-([a-z0-9]+)/.exec(this.currentSrc || this.src);
        played.push(name?.[1] ?? '?');
        return Promise.resolve();
      };
    });
    await this.page.clock.install({ time: now });
    await this.page.goto('/caixa');
    await this.page.clock.pauseAt(new Date(now.getTime() + 5000));
    await expect(button(this.page, 'Pausar')).toBeVisible();
    // Longer than the wait for the sounds, so the music has started.
    await this.page.clock.runFor(9000);
  }
  async start(level: number, assisted = false) {
    if (await button(this.page, 'Pausar').isVisible())
      await button(this.page, 'Pausar').click();
    await button(this.page, `Tocar a fase ${level + 1}`).click();
    await expect(surface(this.page)).toBeVisible();
    this.box = begin(level, assisted);
    await this.take();
  }
  take() {
    return this.page.evaluate(() =>
      (window as unknown as { played: string[] }).played.splice(0),
    );
  }
  async until(ready: (box: Box) => boolean, stable = 1) {
    let steps = 0;
    for (let good = 0; good < stable; steps++) {
      if (steps > 5000) throw Error('condição não alcançada');
      this.box = step(this.box);
      good = ready(this.box) ? good + 1 : 0;
    }
    // Small jumps, since the game drops time from long stalls on purpose.
    for (let left = steps * STEP_MS; left > 0; left -= 96)
      await this.page.clock.runFor(Math.min(96, left));
  }
  async touch() {
    const { width, height } = this.page.viewportSize()!;
    await this.page.touchscreen.tap(width / 2, height / 2);
    this.box = tap(this.box);
  }
  async hit() {
    const free = (box: Box) =>
      box.stage === 'play' &&
      !box.lock &&
      under(box) >= 0 &&
      !box.pins.includes(under(box));
    await this.until(free, 8);
    await this.touch();
  }
  async miss() {
    await this.until(
      (box) => box.stage === 'play' && !box.lock && under(box) < 0,
      8,
    );
    await this.touch();
  }
  async agrees() {
    await expect(surface(this.page)).toHaveAttribute(
      'aria-label',
      `Encaixar nota. ${describe(this.box)}`,
    );
  }
}

test('CAI-01 a 06 · partida completa das três fases', async ({ page }) => {
  test.setTimeout(90_000);
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  const pilot = new Pilot(page);
  await pilot.open();
  await pilot.start(0);
  await expect(page).toHaveScreenshot('caixa-inicio.png', raster);
  for (let level = 0; level < 3; level++) {
    const { holes } = levels[level];
    while (pilot.box.stage === 'play' || pilot.box.stage === 'wait') {
      const place = pilot.box.pins.length;
      await pilot.take();
      await pilot.hit();
      await pilot.agrees();
      const { note } = holes[pilot.box.pins.at(-1)!];
      expect((await pilot.take()).at(-1), 'a nota soa no toque').toBe(note);
      if (place === Math.floor(holes.length / 2))
        await expect(page).toHaveScreenshot(
          `caixa-fase-${level + 1}.png`,
          raster,
        );
    }
    await pilot.until((box) => box.stage === 'finale');
    await pilot.take();
    await pilot.until((box) => box.stage !== 'finale');
    // Two extra frames absorb the rounding of the last one.
    await page.clock.runFor(48);
    expect(await pilot.take(), 'a melodia toca inteira').toEqual(
      holes.map((hole) => hole.note),
    );
  }
  await expect(
    page.getByRole('heading', { name: 'Fim da melodia' }),
  ).toBeVisible();
  await expect(button(page, 'Tocar de novo')).toBeFocused();
  await button(page, 'Tocar de novo').click();
  await expect(surface(page)).toHaveAttribute('aria-label', /Fase 1. 0 de 4/);
  expect(errors).toEqual([]);
});

test('CAI-02 e 03 · nota em laço, erro solta o pino e gasta corda', async ({
  page,
}) => {
  const pilot = new Pilot(page);
  await pilot.open();
  await pilot.start(1);
  await pilot.hit();
  await pilot.hit();
  await pilot.take();
  const [first] = pilot.box.pins;
  await pilot.miss();
  expect((await pilot.take()).at(-1)).toBe('abafado');
  expect(pilot.box.pins).toEqual([first]);
  await pilot.agrees();
  await expect(page.getByTestId('spoken')).toContainText('Errou. Fase 2. 1 de');
  await page.clock.runFor(500);
  await expect(page).toHaveScreenshot('caixa-erro.png', raster);
  // Alone on the disc, the pin left sounds once in each turn.
  const from = pilot.box.travel;
  await pilot.until((box) => box.travel >= from + 2 * 36000);
  const { note } = levels[1].holes[first];
  expect(await pilot.take()).toEqual([note, note]);
});

test('CAI-04 · corda acaba e a fase recomeça sozinha', async ({ page }) => {
  const pilot = new Pilot(page);
  await pilot.open();
  await pilot.start(1);
  while (rope(pilot.box) > 1) await pilot.miss();
  await pilot.agrees();
  await expect(page).toHaveScreenshot('caixa-corda.png', raster);
  await pilot.miss();
  expect(pilot.box.outcome).toBe('out');
  await pilot.agrees();
  expect((await pilot.take()).at(-1)).toBe('corda');
  await expect(page.getByTestId('spoken')).toContainText('A corda acabou');
  await pilot.hit();
  await pilot.agrees();
});

test('CAI-01 · vale ao encostar, com qualquer dedo e em qualquer lugar', async ({
  page,
}) => {
  const pilot = new Pilot(page);
  await pilot.open();
  await pilot.start(0);
  const land = (x: number, y: number) =>
    page.evaluate(
      ([x, y]) =>
        document.elementFromPoint(x, y)!.dispatchEvent(
          new PointerEvent('pointerdown', {
            bubbles: true,
            clientX: x,
            clientY: y,
          }),
        ),
      [x, y],
    );
  const free = (box: Box) =>
    box.stage === 'play' &&
    !box.lock &&
    under(box) >= 0 &&
    !box.pins.includes(under(box));
  // Corners of the stage and of the disc, never lifting the finger.
  for (const [x, y] of [
    [4, 4],
    [385, 500],
    [4, 839],
    [385, 839],
  ]) {
    await pilot.until(free, 8);
    await land(x, y);
    pilot.box = tap(pilot.box);
    await pilot.agrees();
  }
  expect(pilot.box.stage).toBe('rest');
});

test('CAI-07 · segundo plano pausa e espera o jogador', async ({ page }) => {
  const pilot = new Pilot(page);
  await pilot.open();
  await pilot.start(1);
  await pilot.hit();
  await setVisibility(page, 'hidden');
  await expect(page.getByRole('heading', { name: 'Pausa' })).toBeVisible();
  await pilot.take();
  await page.clock.runFor(8000);
  await setVisibility(page, 'visible');
  await page.clock.runFor(1000);
  expect(await pilot.take(), 'nada soa em pausa').toEqual([]);
  await expect(page).toHaveScreenshot('caixa-pausa.png', raster);
  await expect(button(page, 'Continuar')).toBeFocused();
  await button(page, 'Continuar').click();
  await expect(surface(page)).toBeFocused();
  await pilot.agrees();
  await pilot.hit();
  await pilot.agrees();
});

test('CAI-08 · modo assistido só pelo aviso, com teclado', async ({ page }) => {
  const pilot = new Pilot(page);
  await pilot.open();
  await button(page, 'Pausar').click();
  await page.getByRole('switch', { name: 'Modo assistido' }).click();
  await button(page, 'Tocar a fase 2').click();
  await pilot.take();
  await expect(surface(page)).toBeFocused();
  await expect(surface(page)).not.toHaveAttribute('aria-label', /Corda/);
  let heard: string[] = [];
  for (let i = 0; i < 100 && !heard.includes('aviso'); i++) {
    await page.clock.runFor(48);
    heard = await pilot.take();
  }
  await page.clock.runFor(400);
  await page.keyboard.press('Enter');
  await expect(surface(page)).toHaveAttribute('aria-label', /1 de 8 notas/);
  await page.reload();
  await page.clock.runFor(100);
  await button(page, 'Pausar').click();
  await expect(
    page.getByRole('switch', { name: 'Modo assistido' }),
  ).toHaveAttribute('aria-checked', 'true');
});

for (const motion of ['no-preference', 'reduce'] as const)
  test(`CAI-10 · troca de cena com movimento ${motion}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: motion });
    const pilot = new Pilot(page);
    await pilot.open();
    await pilot.start(0);
    const cuts = page.getByTestId('stage').locator('img');
    const iris = page.getByTestId('iris');
    while (pilot.box.stage === 'play' || pilot.box.stage === 'wait')
      await pilot.hit();
    await pilot.until((box) => box.level === 1);
    await page.clock.runFor(200);
    // The old scene is still on top while the iris closes.
    const during = await cuts.count();
    await expect(iris).toHaveCount(motion === 'reduce' ? 0 : 1);
    await page.clock.runFor(1000);
    const after = await cuts.count();
    await expect(iris).toHaveCount(0);
    if (motion === 'reduce') expect(during).toBe(after);
    else expect(during).toBeGreaterThan(after);
  });

test('CAI-09 · início abre Caixa de Música e volta', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Caixa de Música' }).click();
  await button(page, 'Pausar').click();
  await button(page, 'Voltar ao início').click();
  await expect(
    page.getByRole('heading', { name: 'Siga o sinal' }),
  ).toBeVisible();
});

for (const [width, height] of [
  [320, 568],
  [768, 1024],
  [844, 390],
])
  test.describe(`CAI-09 · ${width}×${height}`, () => {
    test.use({ viewport: { width, height } });
    test('palco e disco cabem sem corte', async ({ page }) => {
      const pilot = new Pilot(page);
      await pilot.open();
      await pilot.start(2);
      const disc = (await page.getByTestId('disc').boundingBox())!;
      const stage = (await page.getByTestId('stage').boundingBox())!;
      expect(disc.width).toBeGreaterThan(180);
      expect(disc.x).toBeGreaterThanOrEqual(0);
      expect(disc.x + disc.width).toBeLessThanOrEqual(width);
      expect(disc.y + disc.height).toBeLessThanOrEqual(height);
      expect(
        disc.y >= stage.y + stage.height || disc.x >= stage.x + stage.width,
      ).toBe(true);
      await expect(page).toHaveScreenshot(
        `caixa-${width}x${height}.png`,
        raster,
      );
    });
  });
