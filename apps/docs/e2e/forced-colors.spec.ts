import type { Locator } from '@playwright/test';
import { expect, openDoc, test } from './fixtures';

/**
 * Alto contraste (colores forzados, M.45): el navegador cambia los fondos por los del sistema, así
 * que lo elegido se marca también con un borde (transparente en los demás casos).
 */
test.beforeEach(async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'chromium', 'los colores forzados se emulan en Chromium');
  await page.emulateMedia({ forcedColors: 'active' });
});

/** El borde se ve: tiene ancho y su color no es el del fondo. */
const marked = (target: Locator) =>
  target.evaluate((el) => {
    const { borderTopWidth, borderTopColor, backgroundColor } = getComputedStyle(el);
    return (
      parseFloat(borderTopWidth) > 0 &&
      borderTopColor !== backgroundColor &&
      borderTopColor !== 'rgba(0, 0, 0, 0)'
    );
  });

test('Radio Group: el punto de la opción elegida se ve', async ({ page }) => {
  await openDoc(page, '/docs/components/radio-group');
  const radio = page.locator('[data-slot="example"] [role="radio"]').first();
  await radio.click();
  await expect(radio).toHaveAttribute('aria-checked', 'true');
  expect(await marked(radio.locator('[data-slot="dot"]'))).toBe(true);
});

test('Time Picker: la hora elegida se distingue de las demás', async ({ page }) => {
  await openDoc(page, '/docs/components/time-picker');
  await page.locator('[data-slot="example"] mimi-time-picker button').first().click();
  const hours = page.locator('[role="listbox"][data-part="hours"]');
  await hours.locator('[role="option"]:not([aria-disabled])').first().click();
  expect(await marked(hours.locator('[aria-selected="true"]'))).toBe(true);
  expect(await marked(hours.locator('[aria-selected="false"]').first())).toBe(false);
});
