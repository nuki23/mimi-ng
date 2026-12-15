import type { Page } from '@playwright/test';
import { describeViolations, runAxe } from './axe';
import { expect, openDoc, test } from './fixtures';

/**
 * Image Preview en un navegador de verdad (G5.4): el visor con el fondo de Dialog (oscuro y con
 * desenfoque), el teclado (← → y Escape), el foco devuelto a la miniatura y axe con el visor
 * abierto, en claro y oscuro. La unitaria cubre la lógica; aquí, lo que solo se ve con CSS.
 */
const PATH = '/docs/components/image-preview';

/** Las miniaturas de la demo: la primera galería de la página. */
const demoThumbs = (page: Page) =>
  page.locator('main mimi-image-preview').first().locator('[data-slot="thumbnail"]');

const viewer = (page: Page) => page.locator('.cdk-dialog-container [data-slot="viewer"]');

async function openViewer(page: Page, scheme: 'light' | 'dark' = 'light') {
  await openDoc(page, PATH, scheme);
  const thumb = demoThumbs(page).nth(1);
  await thumb.scrollIntoViewIfNeeded();
  await thumb.click();
  await expect(viewer(page)).toBeVisible();
  // La animación de entrada de Dialog: se mide al terminar.
  await expect
    .poll(() =>
      page.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running').length),
    )
    .toBe(0);
  return thumb;
}

test.beforeEach(async ({}, testInfo) => {
  test.skip(testInfo.project.name !== 'chromium', 'el visor se comprueba en Chromium');
});

test('el visor: fondo de Dialog con desenfoque, la imagen a la vista y el foco en Cerrar', async ({
  page,
}) => {
  await openViewer(page);
  const backdrop = page.locator('.cdk-overlay-backdrop').last();
  const filter = await backdrop.evaluate(
    (el) =>
      getComputedStyle(el).backdropFilter ||
      getComputedStyle(el).getPropertyValue('-webkit-backdrop-filter'),
  );
  expect(filter).toMatch(/blur\(/);
  const image = viewer(page).locator('[data-slot="image"]');
  await expect(image).toHaveAttribute('alt', 'Montañas grises con nieve en la cima');
  const box = await image.boundingBox();
  expect(box!.width).toBeGreaterThan(200);
  await expect(viewer(page).locator('[data-slot="close"]')).toBeFocused();
  await expect(viewer(page).locator('[data-slot="counter"]')).toHaveText('2 / 6');
  // Los botones del visor miden 36 px, como el diseño.
  const tool = await viewer(page).locator('[data-slot="zoom-in"]').boundingBox();
  expect(Math.round(tool!.width)).toBe(36);
});

test('← y → pasan de imagen, Tab no sale del visor y Escape devuelve el foco a la miniatura actual', async ({
  page,
}) => {
  await openViewer(page);
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowRight');
  await expect(viewer(page).locator('[data-slot="counter"]')).toHaveText('4 / 6');
  await expect(viewer(page).locator('[role="status"]')).toHaveText('4 de 6, Ciudad');
  for (let i = 0; i < 20; i++) await page.keyboard.press('Tab');
  expect(
    await page.evaluate(() => !!document.activeElement?.closest('.cdk-dialog-container')),
  ).toBe(true);
  await page.keyboard.press('Escape');
  await expect(viewer(page)).toHaveCount(0);
  const current = demoThumbs(page).nth(3);
  await expect(current).toBeFocused();
});

for (const scheme of ['light', 'dark'] as const) {
  test(`axe con el visor abierto (${scheme})`, async ({ page }) => {
    await openViewer(page, scheme);
    const violations = await runAxe(page, '.cdk-overlay-container');
    expect(violations, describeViolations(violations)).toEqual([]);
  });
}
