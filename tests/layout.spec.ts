import { test, expect, type Page } from '@playwright/test';

// Small phones, common Android and iOS sizes, tablet and landscape.
const viewports = [
  { name: 'se', width: 320, height: 568 },
  { name: 'android', width: 360, height: 800 },
  { name: 'iphone', width: 390, height: 844 },
  { name: 'max', width: 430, height: 932 },
  { name: 'tablet', width: 768, height: 1024 },
  { name: 'paisagem', width: 844, height: 390 },
];

const fits = async (page: Page) => {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
  for (const button of await page.getByRole('button').all()) {
    await button.scrollIntoViewIfNeeded();
    const box = await button.boundingBox();
    expect(box).not.toBeNull();
    expect(Math.min(box!.width, box!.height)).toBeGreaterThanOrEqual(48);
    expect(box!.x).toBeGreaterThanOrEqual(0);
    expect(box!.x + box!.width).toBeLessThanOrEqual(page.viewportSize()!.width);
  }
};

for (const viewport of viewports)
  test.describe(`EXP-03 · ${viewport.name} ${viewport.width}×${viewport.height}`, () => {
    test.use({ viewport });
    test('início, erro e vitória cabem sem corte', async ({ page }) => {
      const pad = (name: string) =>
        page.getByRole('button', { name, exact: true });
      await page.goto('/');
      await expect(pad('2')).toBeVisible();
      await fits(page);
      await expect(page).toHaveScreenshot(`${viewport.name}-inicio.png`, {
        fullPage: true,
      });
      await pad('3').tap();
      await expect(page.getByTestId('feedback')).toContainText('Erro');
      await expect(page).toHaveScreenshot(`${viewport.name}-erro.png`, {
        fullPage: true,
      });
      for (const key of ['2', '1', '3']) await pad(key).tap();
      await expect(pad('Repetir')).toBeVisible();
      await fits(page);
      await expect(page).toHaveScreenshot(`${viewport.name}-fim.png`, {
        fullPage: true,
      });
    });
  });
