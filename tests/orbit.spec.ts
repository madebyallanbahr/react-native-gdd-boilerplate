import { test, expect, type Page } from '@playwright/test';
import {
  begin,
  open,
  release,
  step,
  STEP_MS,
  type Run,
} from '../src/game/orbit';

const now = new Date('2026-12-22T12:00:00Z');
const button = (page: Page, name: string) =>
  page.getByRole('button', { name, exact: true });
const status = (page: Page) => page.getByTestId('status');
const setVisibility = (page: Page, state: 'hidden' | 'visible') =>
  page.evaluate((value) => {
    Object.defineProperty(document, 'visibilityState', {
      configurable: true,
      get: () => value,
    });
    document.dispatchEvent(new Event('visibilitychange'));
  }, state);

// A fake clock fixes both the seed and the frames. The same pure rules predict
// when to tap, a few steps inside the target so frame rounding cannot matter.
class Pilot {
  run!: Run;
  constructor(readonly page: Page) {}
  async open() {
    await this.page.clock.install({ time: now });
    await this.page.goto('/orbita');
    await this.page.clock.pauseAt(new Date(now.getTime() + 5000));
    await expect(button(this.page, 'Jogar')).toBeVisible();
  }
  async start(name = 'Jogar', assisted = false) {
    await button(this.page, name).click();
    this.run = begin(await this.page.evaluate(() => Date.now()), assisted);
  }
  async tap(inside: boolean) {
    let steps = 0;
    for (let stable = 0; stable < 10; steps++) {
      this.run = step(this.run);
      stable = open(this.run) === inside && !this.run.lock ? stable + 1 : 0;
    }
    // Small jumps, since the game drops time from long stalls on purpose.
    for (let left = steps * STEP_MS; left > 0; left -= 48)
      await this.page.clock.runFor(Math.min(48, left));
    await button(this.page, 'Liberar').dispatchEvent('mousedown');
    await button(this.page, 'Liberar').dispatchEvent('mouseup');
    this.run = release(this.run);
  }
}

test('ORB-01 e 04 · partida completa, recorde e ajustes salvos', async ({
  page,
}) => {
  const pilot = new Pilot(page);
  await pilot.open();
  await expect(page).toHaveScreenshot('orbita-menu.png');
  await pilot.start();
  await expect(page).toHaveScreenshot('orbita-jogo.png');
  const top = async () => (await button(page, 'Liberar').boundingBox())!.y;
  const still = await top();
  await pilot.tap(true);
  await expect(status(page)).toContainText('Total 1');
  await pilot.tap(true);
  await expect(status(page)).toContainText('Total 2');
  await pilot.tap(false);
  await expect(status(page)).toContainText('Restam 2 vidas');
  await expect(page.getByTestId('lives')).toHaveAttribute(
    'aria-label',
    '2 de 3 vidas',
  );
  expect(await top(), 'o botão não muda de lugar').toBe(still);
  await expect(page).toHaveScreenshot('orbita-erro.png');
  await pilot.tap(false);
  await pilot.tap(false);
  await expect(page.getByTestId('total')).toHaveText('2 sinais enviados');
  await expect(page.getByText('Novo recorde.')).toBeVisible();
  await expect(button(page, 'Jogar de novo')).toBeFocused();
  await expect(page).toHaveScreenshot('orbita-fim.png');
  await pilot.start('Jogar de novo');
  for (let i = 0; i < 3; i++) await pilot.tap(false);
  await expect(page.getByText('Recorde 2.')).toBeVisible();
  await button(page, 'Ajustes').click();
  await page.getByRole('switch', { name: 'Som' }).click();
  await page.getByRole('switch', { name: 'Modo assistido' }).click();
  await page.reload();
  await expect(page.getByText('Recorde 2. No modo assistido 0.')).toBeVisible();
  await expect(page.getByRole('switch', { name: 'Som' })).toHaveAttribute(
    'aria-checked',
    'false',
  );
  await expect(
    page.getByRole('switch', { name: 'Modo assistido' }),
  ).toHaveAttribute('aria-checked', 'true');
});

test('ORB-02 · segundo plano pausa e espera o jogador', async ({ page }) => {
  const pilot = new Pilot(page);
  await pilot.open();
  await pilot.start();
  await pilot.tap(true);
  const signal = page.getByTestId('signal');
  const place = () =>
    signal.evaluate((node) => getComputedStyle(node).transform);
  await setVisibility(page, 'hidden');
  await expect(status(page)).toContainText('pausada');
  const before = await place();
  await page.clock.runFor(3000);
  await setVisibility(page, 'visible');
  await page.clock.runFor(1000);
  expect(await place()).toBe(before);
  await expect(button(page, 'Continuar')).toBeFocused();
  await button(page, 'Continuar').click();
  await page.clock.runFor(200);
  expect(await place()).not.toBe(before);
  await expect(page.getByTestId('lives')).toHaveAttribute(
    'aria-label',
    '3 de 3 vidas',
  );
  await button(page, 'Pausar').click();
  await button(page, 'Encerrar').click();
  await expect(page.getByTestId('total')).toHaveText('1 sinal enviado');
});

test('ORB-03 · modo assistido pelo teclado, com aviso sonoro', async ({
  page,
}) => {
  await page.addInitScript(() => {
    const played: string[] = [];
    Object.assign(window, { played });
    HTMLMediaElement.prototype.play = function () {
      played.push(this.currentSrc || this.src);
      return Promise.resolve();
    };
  });
  const sounds = (name: string) =>
    page.evaluate(
      (part) =>
        (window as unknown as { played: string[] }).played.filter((src) =>
          src.includes(part),
        ).length,
      name,
    );
  const pilot = new Pilot(page);
  await pilot.open();
  await page.getByRole('switch', { name: 'Modo assistido' }).click();
  await button(page, 'Jogar').focus();
  await page.keyboard.press('Enter');
  await expect(button(page, 'Liberar')).toBeFocused();
  for (let i = 0; i < 120 && !(await sounds('orbit-cue')); i++)
    await page.clock.runFor(48);
  expect(await sounds('orbit-cue')).toBe(1);
  await page.clock.runFor(400);
  await page.keyboard.press('Enter');
  await expect(status(page)).toContainText('Total 1');
  await expect.poll(() => sounds('orbit-hit')).toBe(1);
});

test('ORB-04 · armazenamento bloqueado não impede jogar', async ({
  page,
  context,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.addInitScript(() => {
    Storage.prototype.getItem = () => {
      throw Error('bloqueado');
    };
    Storage.prototype.setItem = () => {
      throw Error('bloqueado');
    };
  });
  const pilot = new Pilot(page);
  await pilot.open();
  await context.setOffline(true);
  await pilot.start();
  await pilot.tap(true);
  for (let i = 0; i < 3; i++) await pilot.tap(false);
  await expect(page.getByTestId('total')).toHaveText('1 sinal enviado');
  await expect(page.getByText(/Não foi possível salvar/)).toBeVisible();
  expect(errors).toEqual([]);
});

test('ORB-05 · início abre Órbita e volta', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Jogar Órbita' }).click();
  await expect(page.getByRole('heading', { name: 'Órbita' })).toBeVisible();
  await page.getByRole('link', { name: 'Voltar ao início' }).click();
  await expect(
    page.getByRole('heading', { name: 'Siga o sinal' }),
  ).toBeVisible();
});

for (const [width, height] of [
  [320, 568],
  [768, 1024],
  [844, 390],
])
  test.describe(`ORB-05 · ${width}×${height}`, () => {
    test.use({ viewport: { width, height } });
    test('jogo cabe sem corte', async ({ page }) => {
      const pilot = new Pilot(page);
      await pilot.open();
      await pilot.start();
      for (const locator of [
        page.getByTestId('dial'),
        button(page, 'Liberar'),
      ]) {
        const box = (await locator.boundingBox())!;
        expect(box.x).toBeGreaterThanOrEqual(0);
        expect(box.y).toBeGreaterThanOrEqual(0);
        expect(box.x + box.width).toBeLessThanOrEqual(width);
        expect(box.y + box.height).toBeLessThanOrEqual(height);
      }
      await expect(page).toHaveScreenshot(`orbita-${width}x${height}.png`);
    });
  });
