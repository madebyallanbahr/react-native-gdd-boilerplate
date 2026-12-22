import { test, expect, type Page } from '@playwright/test';

const pad = (page: Page, name: string) =>
  page.getByRole('button', { name, exact: true });
const win = async (page: Page) => {
  for (const key of ['2', '1', '3']) await pad(page, key).tap();
  await expect(
    page.getByRole('heading', { name: 'Sinal enviado' }),
  ).toBeVisible();
};
const setVisibility = (page: Page, state: 'hidden' | 'visible') =>
  page.evaluate((value) => {
    Object.defineProperty(document, 'visibilityState', {
      configurable: true,
      get: () => value,
    });
    document.dispatchEvent(new Event('visibilitychange'));
  }, state);

test('EXP-01 · papéis, nomes, ordem de foco e alvos', async ({ page }) => {
  await page.goto('/');
  await expect(
    page.getByRole('heading', { name: 'Siga o sinal' }),
  ).toBeVisible();
  const route = page.getByTestId('route');
  await expect(route).toHaveAttribute(
    'aria-label',
    'Sequência 2, 1, 3. 0 de 3 concluídos.',
  );
  const live = page.locator('[aria-live="polite"]');
  await expect(live).toHaveCount(1);
  await expect(live).toHaveAttribute('aria-label', /primeiro número/);
  for (const name of ['1', '2', '3']) {
    const box = await pad(page, name).boundingBox();
    expect(box && Math.min(box.width, box.height)).toBeGreaterThanOrEqual(48);
  }
  await page.keyboard.press('Tab');
  await expect(pad(page, '1')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(pad(page, '2')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(route).toHaveAttribute('aria-label', /1 de 3 concluídos/);
  await expect(live).toHaveAttribute('aria-label', /Acerto/);
  await page.keyboard.press('Tab');
  await expect(pad(page, '3')).toBeFocused();
  await pad(page, '1').tap();
  await pad(page, '3').tap();
  await expect(pad(page, 'Repetir')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(pad(page, '1')).toBeFocused();
});

test.describe('EXP-01 · movimento sem redução', () => {
  test.use({ reducedMotion: 'no-preference' });
  test('erro anima e volta ao repouso', async ({ page }) => {
    await page.goto('/');
    await pad(page, '3').tap();
    const box = page.getByTestId('feedback');
    await expect(box).toContainText('Erro');
    const moved = await box.evaluate(
      (node) =>
        new Promise<boolean>((done) => {
          const seen = () => getComputedStyle(node).transform;
          const end = performance.now() + 400;
          const poll = () => {
            const value = seen();
            if (value !== 'none' && !/matrix\(1, 0, 0, 1, 0, 0\)/.test(value))
              return done(true);
            if (performance.now() > end) return done(false);
            requestAnimationFrame(poll);
          };
          poll();
        }),
    );
    expect(moved).toBe(true);
    await expect
      .poll(() => box.evaluate((node) => getComputedStyle(node).transform))
      .toMatch(/none|matrix\(1, 0, 0, 1, 0, 0\)/);
  });
});

test('EXP-01 · redução de movimento mantém o feedback parado', async ({
  page,
}) => {
  await page.goto('/');
  await pad(page, '3').tap();
  const box = page.getByTestId('feedback');
  await expect(box).toContainText('Erro');
  const transforms = await box.evaluate(
    (node) =>
      new Promise<string[]>((done) => {
        const values: string[] = [];
        const end = performance.now() + 300;
        const poll = () => {
          values.push(getComputedStyle(node).transform);
          if (performance.now() > end) return done(values);
          requestAnimationFrame(poll);
        };
        poll();
      }),
  );
  for (const value of transforms)
    expect(value).toMatch(/none|matrix\(1, 0, 0, 1, 0, 0\)/);
});

test('EXP-04 · segundo plano preserva a partida e avisa a retomada', async ({
  page,
}) => {
  await page.goto('/');
  await pad(page, '2').tap();
  await setVisibility(page, 'hidden');
  await setVisibility(page, 'visible');
  await expect(page.getByText('1 de 3')).toBeVisible();
  await expect(page.getByTestId('feedback')).toContainText('retomada');
  await pad(page, '1').tap();
  await pad(page, '3').tap();
  await expect(
    page.getByRole('heading', { name: 'Sinal enviado' }),
  ).toBeVisible();
  await setVisibility(page, 'hidden');
  await setVisibility(page, 'visible');
  await expect(page.getByTestId('feedback')).toContainText(
    'Sequência completa',
  );
  await page.reload();
  await expect(page.getByText('0 de 3')).toBeVisible();
  await expect(page.getByText('PARTIDA 1')).toBeVisible();
});

test('EXP-05 · offline com várias partidas seguidas', async ({
  page,
  context,
}) => {
  const origins = new Set<string>();
  page.on('request', (request) => origins.add(new URL(request.url()).origin));
  const failures: string[] = [];
  page.on('requestfailed', (request) => failures.push(request.url()));
  page.on('pageerror', (error) => failures.push(error.message));
  await page.goto('/');
  await expect(pad(page, '2')).toBeVisible();
  await context.setOffline(true);
  for (let round = 1; round <= 3; round++) {
    await expect(page.getByText(`PARTIDA ${round}`)).toBeVisible();
    await pad(page, '1').tap();
    await expect(page.getByText('0 de 3')).toBeVisible();
    await win(page);
    await pad(page, 'Repetir').tap();
  }
  await expect(page.getByText('PARTIDA 4')).toBeVisible();
  await expect(page.getByText('0 de 3')).toBeVisible();
  expect(failures).toEqual([]);
  expect([...origins]).toEqual(['http://127.0.0.1:4173']);
});
