/// <reference types="node" />
import { test, expect } from '@playwright/test';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

test('REF-01 · cavalo offline', async ({ page, context }) => {
  await context.setOffline(true);
  await page.goto(pathToFileURL(resolve('examples/knight/index.html')).href);
  const press = (name: string) => page.getByRole('button', { name }).tap();
  await press('Iniciar');
  await press('b1');
  await expect(page.locator('.legal')).toHaveCount(3);
  await press('b2');
  await expect(page.locator('output')).toContainText('inválido');
  await press('d2');
  await press('d2');
  await press('f3');
  await expect(page.locator('output')).toContainText('Chegou');
  await press('Reiniciar');
  await expect(page.getByRole('button', { name: 'b1 cavalo' })).toBeEnabled();
  await press('b1');
  await press('a3');
  await press('a3');
  await press('b1');
  await expect(page.locator('output')).toContainText('Fim');
});
