import type { Locator } from '@playwright/test';
import { expect, openDoc, test } from './fixtures';
import { openRows, piece } from './size-rows';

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

test('Select: el foco del teclado se ve', async ({ page }) => {
  await openDoc(page, '/docs/components/select');
  const box = page.locator('[data-slot="example"] mimi-select [class*="group/select"]').first();
  await page.keyboard.press('Tab');
  await box.locator('[role="combobox"]').focus();
  await expect(box).toHaveAttribute('data-focus-visible', '');
  expect(await box.evaluate((el) => getComputedStyle(el).outlineStyle)).toBe('solid');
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

test('Toggle Group y Tabs: lo elegido lleva borde', async ({ page }) => {
  await openDoc(page, '/docs/components/toggle-group');
  expect(await marked(page.locator('main mimi-toggle-group [data-slot="indicator"]').first())).toBe(
    true,
  );
  await openDoc(page, '/docs/components/tabs');
  for (const variant of ['underline', 'pill']) {
    const tabs = page.locator(`main mimi-tabs[data-variant="${variant}"]`).first();
    expect(await marked(tabs.locator('[data-slot="indicator"]')), variant).toBe(true);
  }
});

test('Select y menús: la opción activa con el teclado lleva contorno', async ({ page }) => {
  const outlined = (target: Locator) =>
    target.evaluate((el) => {
      const { outlineStyle, outlineWidth } = getComputedStyle(el);
      return outlineStyle !== 'none' && parseFloat(outlineWidth) >= 2;
    });
  await openDoc(page, '/docs/components/select');
  await page.locator('main [data-slot="example"] [role="combobox"]').first().focus();
  await page.keyboard.press('Enter');
  await page.keyboard.press('ArrowDown');
  const options = page.getByRole('listbox').getByRole('option');
  await expect.poll(() => outlined(options.and(page.locator('[data-active="true"]')))).toBe(true);
  expect(await outlined(options.and(page.locator(':not([data-active="true"])')).first())).toBe(
    false,
  );
  await openDoc(page, '/docs/components/dropdown-menu');
  await page.locator('main [data-slot="example"] button[aria-haspopup="menu"]').first().focus();
  await page.keyboard.press('Enter');
  await page.keyboard.press('ArrowDown');
  await expect.poll(() => outlined(page.locator('[role="menuitem"]:focus'))).toBe(true);
});

test('Sitio: la página actual del menú y el tamaño elegido van subrayados', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await openDoc(page, '/docs/theme');
  await expect(page.locator('aside app-docs-sidebar a[aria-current="page"]')).toHaveCSS(
    'text-decoration-line',
    'underline',
  );
  await page.getByRole('button', { name: /^Tema/ }).click();
  const sizes = page.getByRole('menuitemradio', { name: /^(sm|md|lg)$/ });
  await expect(sizes.and(page.locator('[aria-checked="true"]'))).toHaveCSS(
    'text-decoration-line',
    'underline',
  );
  await expect(sizes.and(page.locator('[aria-checked="false"]')).first()).toHaveCSS(
    'text-decoration-line',
    'none',
  );
});

test('Menú del teléfono: el idioma actual lleva su marca, también en «Mimi»', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openDoc(page, '/docs/theme');
  await page.getByRole('button', { name: 'Abrir menú' }).click();
  await expect(page.locator('mimi-sheet-frame').getByText('✓')).toBeVisible();
});

test('Date Range: los extremos, los días de en medio y el atajo se distinguen (1.0-28)', async ({
  page,
}) => {
  await openRows(page, 'own');
  await piece(page, 'md', 'date-range').locator('button').first().click();
  const panel = page.locator('[data-mimi-overlay-panel]:visible');
  const preset = panel.locator('[data-slot="presets"] button').nth(1);
  await preset.click();
  if (!(await panel.isVisible()))
    await piece(page, 'md', 'date-range').locator('button').first().click();
  const chosen = panel.locator('[role="gridcell"][aria-selected="true"]');
  await expect(chosen.first()).toBeVisible();
  for (const day of await chosen.all()) expect(await marked(day)).toBe(true);
  expect(await marked(panel.locator('[role="gridcell"][aria-selected="false"]').first())).toBe(
    false,
  );
  const lines = await panel.locator('[role="gridcell"]').evaluateAll((days) =>
    days.map((day) => {
      const { borderBottomWidth } = getComputedStyle(day.parentElement!);
      return { selected: day.getAttribute('aria-selected') === 'true', line: borderBottomWidth };
    }),
  );
  const first = lines.findIndex((day) => day.selected);
  const last = lines.findLastIndex((day) => day.selected);
  expect(last - first).toBeGreaterThan(2);
  for (const [i, { line }] of lines.entries()) {
    if (i > first && i < last) expect(line, `día ${i}`).toBe('2px');
    else if (i < first || i > last) expect(line, `día ${i}`).toBe('0px');
  }
  const presets = panel.locator('[data-slot="presets"] button');
  await expect
    .poll(async () => (await Promise.all((await presets.all()).map(marked))).filter(Boolean).length)
    .toBe(1);
});

test('Time Picker: la hora elegida se distingue de las demás', async ({ page }) => {
  await openDoc(page, '/docs/components/time-picker');
  await page.locator('[data-slot="example"] mimi-time-picker button').first().click();
  const hours = page.locator('[role="listbox"][data-part="hours"]');
  await hours.locator('[role="option"]:not([aria-disabled])').first().click();
  expect(await marked(hours.locator('[aria-selected="true"]'))).toBe(true);
  expect(await marked(hours.locator('[aria-selected="false"]').first())).toBe(false);
});
