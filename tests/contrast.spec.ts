import { test, expect, type Page } from '@playwright/test';

// WCAG AA: 4.5:1 for text, 3:1 when at least 24 px or 18.66 px bold.
const failures = (page: Page) =>
  page.evaluate(() => {
    const parse = (value: string) => {
      const [r, g, b, a = 1] = value.match(/[\d.]+/g)!.map(Number);
      return { rgb: [r, g, b], a };
    };
    const luminance = (rgb: number[]) => {
      const [r, g, b] = rgb.map((v) => {
        const c = v / 255;
        return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    const background = (node: Element | null): number[] => {
      for (let el = node; el; el = el.parentElement) {
        const color = parse(getComputedStyle(el).backgroundColor);
        if (color.a === 1) return color.rgb;
        if (color.a > 0) throw Error('fundo translúcido exige revisão manual');
      }
      return [255, 255, 255];
    };
    const result = { checked: 0, bad: [] as string[] };
    const walker = document.createTreeWalker(
      document.body,
      NodeFilter.SHOW_TEXT,
    );
    while (walker.nextNode()) {
      const el = walker.currentNode.parentElement!;
      const text = walker.currentNode.textContent!.trim();
      if (!text || !el.checkVisibility()) continue;
      const style = getComputedStyle(el);
      const [hi, lo] = [
        luminance(parse(style.color).rgb),
        luminance(background(el)),
      ].sort((a, b) => b - a);
      const ratio = (hi + 0.05) / (lo + 0.05);
      const size = parseFloat(style.fontSize);
      const large =
        size >= 24 || (size >= 18.66 && Number(style.fontWeight) >= 700);
      result.checked += 1;
      if (ratio < (large ? 3 : 4.5))
        result.bad.push(`${text}: ${ratio.toFixed(2)}`);
    }
    return result;
  });

test('DEV-02 · contraste do texto em cada estado', async ({ page }) => {
  await page.goto('/');
  const pad = (name: string) => page.getByRole('button', { name, exact: true });
  const feedback = page.getByTestId('feedback');
  const check = async () => {
    const { checked, bad } = await failures(page);
    expect(checked).toBeGreaterThan(5);
    expect(bad).toEqual([]);
  };
  await expect(pad('2')).toBeVisible();
  await check();
  await pad('3').tap();
  await expect(feedback).toContainText('Erro');
  await check();
  await pad('2').tap();
  await expect(feedback).toContainText('Acerto');
  await check();
  await pad('1').tap();
  await pad('3').tap();
  await expect(pad('Repetir')).toBeVisible();
  await check();
  await page.evaluate(() => {
    document.querySelector<HTMLElement>(
      '[role="heading"], h1, h2',
    )!.style.color = '#203036';
  });
  expect(
    (await failures(page)).bad,
    'o teste detecta texto ilegível',
  ).toHaveLength(1);
});

test('DEV-02 e ORB-05 · contraste nas telas de Órbita', async ({ page }) => {
  const button = (name: string) =>
    page.getByRole('button', { name, exact: true });
  const check = async () => {
    const { checked, bad } = await failures(page);
    expect(checked).toBeGreaterThan(3);
    expect(bad).toEqual([]);
  };
  await page.goto('/orbita');
  await expect(button('Jogar')).toBeVisible();
  await check();
  await button('Jogar').click();
  await check();
  await button('Pausar').click();
  await check();
  await button('Encerrar').click();
  await check();
});

test('DEV-02 e CAI-09 · contraste na pausa de Caixa de Música', async ({
  page,
}) => {
  await page.goto('/caixa');
  await page.getByRole('button', { name: 'Pausar' }).click();
  await page.getByRole('switch', { name: 'Modo assistido' }).click();
  const { checked, bad } = await failures(page);
  expect(checked).toBeGreaterThan(8);
  expect(bad).toEqual([]);
});
