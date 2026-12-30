import type { Locator } from '@playwright/test';
import { expect, openDoc, test } from './fixtures';
import { openRows, piece } from './size-rows';

/**
 * Alto contraste (colores forzados, M.45): el navegador cambia los fondos por los del sistema, así
 * que lo elegido se marca también con un borde (transparente en los demás casos).
 */
test.beforeEach(async ({ page }, testInfo) => {
  // `temas` es Chromium con lo que lleva la etiqueta `@aparte` (playwright.config.ts).
  const chromium = ['chromium', 'temas'].includes(testInfo.project.name);
  test.skip(!chromium, 'los colores forzados se emulan en Chromium');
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

for (const name of ['date-picker', 'date-range', 'time-picker', 'color-picker']) {
  test(`${name}: el foco del teclado se ve`, async ({ page }) => {
    await openDoc(page, `/docs/components/${name}`);
    const trigger = page.locator('article [data-slot="example-demo"] button[aria-haspopup]');
    await page.keyboard.press('Tab');
    await trigger.first().focus();
    const outline = trigger.first().evaluate((el) => getComputedStyle(el).outlineStyle);
    expect(await outline).toBe('solid');
  });
}

/** Los campos de escribir: el contorno, en el `<input>` o en la caja que lo rodea. */
for (const name of [
  'input',
  'textarea',
  'number-input',
  'password',
  'combobox',
  'tags-input',
  'input-mask',
]) {
  test(`${name}: el foco se ve (0.13.0)`, { tag: '@aparte' }, async ({ page }) => {
    await openDoc(page, `/docs/components/${name}`);
    const field = page
      .locator('[data-slot="example-preview"] :is(input, textarea):enabled:visible')
      .first();
    await field.focus();
    const outlined = () =>
      field.evaluate((el) => {
        for (let node: Element | null = el; node; node = node.parentElement) {
          const { outlineStyle, outlineWidth } = getComputedStyle(node);
          if (outlineStyle === 'solid' && parseFloat(outlineWidth) >= 2) return true;
          if (node.matches('[data-slot="example-preview"]')) return false;
        }
        return false;
      });
    await expect.poll(outlined).toBe(true);
    await field.blur();
    await expect.poll(outlined).toBe(false);
  });
}

const OTP = 'Input OTP: se ven la casilla activa y el cursor (0.13.0)';
test(OTP, { tag: '@aparte' }, async ({ page }) => {
  await openDoc(page, '/docs/components/input-otp');
  const otp = page.locator('[data-slot="example-preview"] mimi-input-otp').first();
  await otp.locator('input').focus();
  const active = otp.locator('[data-slot="box"][data-active]');
  await expect(active).toHaveCSS('outline-style', 'solid');
  await expect(otp.locator('[data-slot="box"]:not([data-active])').first()).toHaveCSS(
    'outline-style',
    'none',
  );
  // El cursor es un fondo: con un color del sistema no se borra.
  const caret = otp.locator('[data-slot="caret"]');
  if (await caret.count()) {
    const [ink, paper] = await Promise.all(
      [caret, active].map((el) => el.evaluate((e) => getComputedStyle(e).backgroundColor)),
    );
    expect(ink).not.toBe(paper);
  }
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
  // Los extremos: los días de en medio también llevan aria-selected, y se marcan con la línea.
  const chosen = panel.locator('[role="gridcell"][data-selected]');
  await expect(chosen.first()).toBeVisible();
  for (const day of await chosen.all()) expect(await marked(day)).toBe(true);
  expect(await marked(panel.locator('[role="gridcell"][aria-selected="false"]').first())).toBe(
    false,
  );
  const lines = await panel.locator('[role="gridcell"]').evaluateAll((days) =>
    days.map((day) => {
      const { borderBottomWidth } = getComputedStyle(day.parentElement!);
      return { selected: day.hasAttribute('data-selected'), line: borderBottomWidth };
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

/** El contorno del foco: su estilo y a cuánto queda por dentro del borde (sin contar el borde). */
const focusRing = (target: Locator) =>
  target.evaluate((el) => {
    const { outlineStyle, outlineOffset, outlineWidth, borderTopWidth } = getComputedStyle(el);
    return {
      style: outlineStyle,
      // Más de 0: el contorno pisa el borde.
      over: parseFloat(outlineOffset) + parseFloat(outlineWidth) + parseFloat(borderTopWidth),
    };
  });

test('Tree: se ven el foco y la fila elegida (0.11.1)', async ({ page }) => {
  await openDoc(page, '/docs/components/tree');
  const tree = page.locator('[data-slot="example"] mimi-tree').first();
  const rows = tree.locator('[role="treeitem"]');
  // Un archivo: una rama se abre, no se elige.
  await rows.last().click();
  const chosen = tree.locator('[data-selected]');
  await expect(chosen).toHaveCount(1);
  await page.keyboard.press('Home');
  await expect(rows.first()).toBeFocused();
  expect((await focusRing(rows.first())).style).toBe('solid');
  expect(await marked(rows.first())).toBe(false);
  expect(await marked(chosen)).toBe(true);
  // En la elegida, el foco va por dentro de su borde.
  await page.keyboard.press('End');
  const ring = await focusRing(chosen);
  expect(ring.style).toBe('solid');
  expect(ring.over).toBeLessThan(0);
});

test('Sidebar: la página actual se distingue, también plegada (0.11.1)', async ({ page }) => {
  await openDoc(page, '/docs/components/sidebar');
  const bar = page.locator('main mimi-sidebar').first();
  const current = bar.locator('[aria-current="page"]');
  const other = bar.locator('[mimiSidebarItem]:not([aria-current])').first();
  for (const state of ['expanded', 'collapsed']) {
    await expect(bar).toHaveAttribute('data-state', state);
    expect(await marked(current), state).toBe(true);
    expect(await marked(other), state).toBe(false);
    if (state === 'expanded') await bar.locator('button[mimiSidebarCollapse]').click();
  }
});

test('Toolbar: el foco de un botón encendido no se confunde con su borde (0.11.1)', async ({
  page,
}) => {
  await openDoc(page, '/docs/components/toolbar');
  const bar = page.locator('main app-toolbar-toggle-example mimi-toolbar').first();
  await bar.locator('button').first().focus();
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('Home');
  for (const state of ['active', 'pressed']) {
    const button = bar.locator(`[data-state="${state}"]`).first();
    await button.focus();
    const ring = await focusRing(button);
    expect(ring.style, state).toBe('solid');
    expect(ring.over, state).toBeLessThanOrEqual(0);
  }
});

test('File Upload: el foco de la zona se ve (0.11.1)', async ({ page }) => {
  await openDoc(page, '/docs/components/file-upload');
  const zone = page.locator('main mimi-file-upload button').first();
  await page.keyboard.press('Tab');
  await zone.focus();
  expect((await focusRing(zone)).style).toBe('solid');
});

test('Time Picker: la hora elegida se distingue de las demás', async ({ page }) => {
  await openDoc(page, '/docs/components/time-picker');
  await page.locator('[data-slot="example"] mimi-time-picker button').first().click();
  const hours = page.locator('[role="listbox"][data-part="hours"]');
  await hours.locator('[role="option"]:not([aria-disabled])').first().click();
  expect(await marked(hours.locator('[aria-selected="true"]'))).toBe(true);
  expect(await marked(hours.locator('[aria-selected="false"]').first())).toBe(false);
});
