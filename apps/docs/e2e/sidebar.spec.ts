import type { Page } from '@playwright/test';
import { describeViolations, runAxe } from './axe';
import { expect, openDoc, test } from './fixtures';

/**
 * Sidebar en un navegador de verdad (G5.1): las medidas del diseño (236 y 61 px, ítems de
 * 40 px, desde la 0.11.1), el tooltip con el teclado al plegar, y en el teléfono (390 px) la hoja con la
 * navegación, con axe abierta. La unitaria cubre la lógica; aquí, lo que solo se ve con CSS.
 */
const PATH = '/docs/components/sidebar';
const demoBar = (page: Page) => page.locator('main mimi-sidebar').first();

/** Espera a que terminen las transiciones (el ancho al plegar, la entrada de la hoja). */
const settled = (page: Page) =>
  expect
    .poll(() =>
      page.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running').length),
    )
    .toBe(0);

test.beforeEach(async ({}, testInfo) => {
  test.skip(testInfo.project.name !== 'chromium', 'la barra se mide en Chromium');
});

test('pantalla ancha: 236 px abierta, 61 px plegada, ítems de 40 px y el tooltip con Tab', async ({
  page,
}) => {
  await openDoc(page, PATH);
  const bar = demoBar(page);
  await bar.scrollIntoViewIfNeeded();
  expect(Math.round((await bar.boundingBox())!.width)).toBe(236);
  const item = bar.locator('[mimiSidebarItem]').first();
  expect(Math.round((await item.boundingBox())!.height)).toBe(40);
  const collapse = bar.locator('button[mimiSidebarCollapse]');
  expect(Math.round((await collapse.boundingBox())!.width)).toBe(30);
  await collapse.click();
  await settled(page);
  expect(Math.round((await bar.boundingBox())!.width)).toBe(61);
  await expect(collapse).toHaveAttribute('aria-label', 'Menú lateral');
  await expect(collapse).toHaveAttribute('aria-expanded', 'false');
  // Con el teclado: del botón de plegar al primer ítem; su nombre sale en un tooltip.
  await collapse.focus();
  await page.keyboard.press('Tab');
  await expect(item).toBeFocused();
  await expect(page.locator('[role="tooltip"]')).toHaveText('Inicio');
});

test('teléfono (390 px): la barra no ocupa sitio y el disparador abre la hoja con la navegación', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openDoc(page, PATH);
  const trigger = page
    .locator('main button[aria-haspopup="dialog"][aria-label="Abrir el menú"]')
    .first();
  await trigger.scrollIntoViewIfNeeded();
  await expect(trigger).toBeVisible();
  await trigger.click();
  const dialog = page.locator('[role="dialog"]');
  await expect(dialog).toBeVisible();
  await settled(page);
  const nav = dialog.locator('[role="navigation"]');
  await expect(nav).toHaveAttribute('aria-label', 'Menú de la app');
  await expect(nav.locator('[aria-current="page"]')).toHaveText(/Inicio/);
  const violations = await runAxe(page, '.cdk-overlay-container');
  expect(violations, describeViolations(violations)).toEqual([]);
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(trigger).toBeFocused();
  // Elegir una página (en la demo, un botón) también cierra la hoja (M.45).
  await trigger.click();
  await dialog.getByRole('button', { name: /Pedidos/ }).click();
  await expect(dialog).toHaveCount(0);
  await expect(page.locator('main').getByText('Página: Pedidos')).toBeVisible();
});
