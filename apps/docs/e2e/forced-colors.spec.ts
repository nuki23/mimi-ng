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

test('Switch: se ven la pista y el pulgar, y el pulgar cambia de lado (M.47)', async ({ page }) => {
  await openDoc(page, '/docs/components/switch');
  const control = page.locator('[data-slot="example"] [role="switch"]:enabled').first();
  const thumb = control.locator('span');
  const side = async () => (await thumb.boundingBox())!.x - (await control.boundingBox())!.x;
  if ((await control.getAttribute('aria-checked')) === 'true') await control.click();
  await expect(control).toHaveAttribute('aria-checked', 'false');
  expect(await marked(control)).toBe(true);
  expect(await marked(thumb)).toBe(true);
  await expect.poll(side).toBeCloseTo(2, 0);
  await control.click();
  await expect.poll(side).toBeCloseTo(18, 0);
});

/** El fondo de la parte llena se distingue del de la pista (y no es transparente). */
const filled = (fill: Locator, track: Locator) =>
  Promise.all(
    [fill, track].map((el) => el.evaluate((e) => getComputedStyle(e).backgroundColor)),
  ).then(([a, b]) => a !== b && a !== 'rgba(0, 0, 0, 0)');

test('Slider: se ven la pista y la parte llena (M.54)', async ({ page }) => {
  await openDoc(page, '/docs/components/slider');
  const slider = page.locator('[data-slot="example"] mimi-slider').first();
  const track = slider.locator('[data-slot="track"]');
  expect(await marked(track)).toBe(true);
  expect(await filled(slider.locator('[data-slot="fill"]'), track)).toBe(true);
  expect(await marked(slider.locator('[data-slot="thumb"]').first())).toBe(true);
});

test('Slider: la burbuja se separa de la etiqueta que tiene detrás (M.57)', async ({ page }) => {
  await openDoc(page, '/docs/components/slider');
  const bubble = page.locator('[data-slot="example"] [data-slot="bubble"]').first();
  await expect(bubble).toBeVisible();
  expect(await marked(bubble)).toBe(true);
  // La flecha, solo los dos lados de la punta: los otros dos cortarían la burbuja.
  const arrow = await bubble.locator('span').evaluate((el) => {
    const s = getComputedStyle(el);
    return [s.borderTopWidth, s.borderRightWidth, s.borderBottomWidth, s.borderLeftWidth].map(
      (width) => parseFloat(width) > 0,
    );
  });
  expect(arrow).toEqual([false, true, true, false]);
  // Opaca: la etiqueta no se lee a través de ella.
  expect(await bubble.evaluate((el) => getComputedStyle(el).backgroundColor)).not.toMatch(/^rgba/);
});

test('Progress: se ven la barra y lo que lleva, también sin valor (M.54)', async ({ page }) => {
  await openDoc(page, '/docs/components/progress');
  const bars = page.locator('[data-slot="example"] mimi-progress[data-shape="bar"]');
  for (const state of ['determinate', 'indeterminate']) {
    const bar = bars.and(page.locator(`[data-state="${state}"]`)).first();
    expect(await marked(bar), state).toBe(true);
    expect(await filled(bar.locator('[data-slot="fill"]'), bar), state).toBe(true);
  }
});

test('Time Picker: la hora elegida se distingue de las demás', async ({ page }) => {
  await openDoc(page, '/docs/components/time-picker');
  await page.locator('[data-slot="example"] mimi-time-picker button').first().click();
  const hours = page.locator('[role="listbox"][data-part="hours"]');
  await hours.locator('[role="option"]:not([aria-disabled])').first().click();
  expect(await marked(hours.locator('[aria-selected="true"]'))).toBe(true);
  expect(await marked(hours.locator('[aria-selected="false"]').first())).toBe(false);
});
