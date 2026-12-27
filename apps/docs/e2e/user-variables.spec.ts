import type { Locator } from '@playwright/test';
import { expect, openDoc, test } from './fixtures';
import { openRows, piece, SIZES } from './size-rows';

/**
 * Las variables públicas del usuario ganan a la escala de tamaños, puestas en `:root` o en un
 * contenedor (revisión de la 0.11.0), y los valores extremos no rompen las cajas.
 */

const css = (target: Locator, property: string) =>
  target.evaluate((el, name) => getComputedStyle(el).getPropertyValue(name), property);

test('--mimi-input-px puesta en un contenedor vale en todos los campos', async ({ page }) => {
  // Sin `size` propio: la escala está por encima del contenedor que pone la variable.
  await openRows(page, 'inherit');
  await page.addStyleTag({ content: '[data-row] { --mimi-input-px: 40px; }' });
  for (const size of SIZES) {
    for (const [name, box] of [
      ['input', ''],
      ['textarea', ''],
      ['input-mask', '.mimi-shape'],
      ['password', '.mimi-shape'],
      ['input-group', ''],
      ['select', '.mimi-shape'],
      ['combobox', '.mimi-shape'],
      ['date-picker', '.mimi-shape'],
      ['time-picker', '.mimi-shape'],
      ['color-input', '.mimi-shape'],
    ]) {
      const host = piece(page, size, name);
      const field = box
        ? host
            .locator(box)
            .or(host.and(page.locator(box)))
            .first()
        : host;
      // Input Group con un botón delante lleva 4 px: se mira el lado del texto.
      const sides = [await css(field, 'padding-left'), await css(field, 'padding-right')];
      expect.soft(sides, `${name} ${size}`).toContain('40px');
    }
  }
});

test('--mimi-list-item-px vale en las listas de los tres tamaños', async ({ page, isMobile }) => {
  test.skip(isMobile, 'en el teléfono, la lista abre en una hoja');
  await openRows(page, 'own');
  await page.addStyleTag({ content: ':root { --mimi-list-item-px: 30px; }' });
  for (const size of SIZES) {
    await piece(page, size, 'select').locator('button').first().click();
    const option = page.locator('[data-mimi-overlay-panel] [role="option"]').first();
    await expect(option).toBeVisible();
    expect.soft(await css(option, 'padding-left'), size).toBe('30px');
    await page.keyboard.press('Escape');
    await expect(page.locator('[data-mimi-overlay-panel]')).toHaveCount(0);
  }
});

test('con --mimi-radius: 0, los campos y los paneles quedan rectos', async ({ page, isMobile }) => {
  test.skip(isMobile, 'en el teléfono, la lista abre en una hoja');
  await openRows(page, 'own');
  await page.addStyleTag({ content: ':root { --mimi-radius: 0px; }' });
  expect(await css(piece(page, 'md', 'input'), 'border-top-left-radius')).toBe('0px');
  for (const name of ['select', 'dropdown-menu', 'time-picker']) {
    await piece(page, 'md', name).locator('button').first().click();
    const panel = page.locator('[data-mimi-overlay-panel]:visible');
    await expect(panel).toBeVisible();
    expect.soft(await css(panel, 'border-top-left-radius'), name).toBe('0px');
    await page.keyboard.press('Escape');
    await expect(page.locator('[data-mimi-overlay-panel]')).toHaveCount(0);
  }
});

// CHANGELOG 0.11.0, «Rupturas»: lo que se recomienda en lugar de las variables que ya no mandan.
test('las recetas de las rupturas de la 0.11.0 cambian el radio', async ({ page, isMobile }) => {
  test.skip(isMobile, 'en el teléfono, la lista abre en una hoja');
  await openRows(page, 'own');
  await page.addStyleTag({
    content: `
      [data-slot='columns'] [role='option'],
      [data-slot='presets'] button { --mimi-list-radius: 14px; }`,
  });
  for (const [name, target] of [
    ['time-picker', '[data-slot="columns"] [role="option"]'],
    ['date-range', '[data-slot="presets"] button'],
  ]) {
    await piece(page, 'md', name).locator('button').first().click();
    const item = page.locator(`[data-mimi-overlay-panel] ${target}`).first();
    await expect(item).toBeVisible();
    expect.soft(await css(item, 'border-top-left-radius'), name).toBe('14px');
    await page.keyboard.press('Escape');
    await expect(page.locator('[data-mimi-overlay-panel]')).toHaveCount(0);
  }
  await openDoc(page, '/docs/components/command');
  await page.addStyleTag({ content: ':root { --mimi-command-item-radius: 3px; }' });
  const command = page.locator('main mimi-command [role="option"]').first();
  expect.soft(await css(command, 'border-top-left-radius')).toBe('3px');
  await openDoc(page, '/docs/components/tree');
  await page.addStyleTag({ content: ':root { --mimi-tree-row-radius: 4px; }' });
  const row = page.locator('main [role="treeitem"]').first();
  expect.soft(await css(row, 'border-top-left-radius')).toBe('4px');
});

test('con un alto propio más pequeño, los botones de dentro no se salen de la caja', async ({
  page,
}) => {
  await openRows(page, 'own');
  await page.addStyleTag({
    content: ':root { --mimi-input-height: 2rem; --mimi-number-input-height: 2rem; }',
  });
  for (const name of ['number-input', 'password']) {
    const host = piece(page, 'md', name);
    const box = host
      .locator('.mimi-shape')
      .or(host.and(page.locator('.mimi-shape')))
      .first();
    const outer = (await box.boundingBox())!;
    const inner = (await box.locator('button').first().boundingBox())!;
    expect(outer.height, name).toBeCloseTo(32, 0);
    expect.soft(inner.y, name).toBeGreaterThanOrEqual(outer.y);
    expect.soft(inner.y + inner.height, name).toBeLessThanOrEqual(outer.y + outer.height);
  }
});

for (const preset of ['mimi', 'simple']) {
  test(`${preset}: --mimi-sidebar-item-height vale en la barra, en su contenido y en un ítem`, async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'en el teléfono, la barra es una hoja');
    await page.addInitScript((id) => localStorage.setItem('mimi-docs-preset', id), preset);
    await openDoc(page, '/docs/components/sidebar');
    const bar = page.locator('main mimi-sidebar').first();
    const item = bar.locator('[mimiSidebarItem]').first();
    const last = bar.locator('[data-slot="content"] [mimiSidebarItem]').last();
    const before = await css(last, 'height');
    for (const target of [bar, bar.locator('[data-slot="content"]'), item]) {
      await target.evaluate((el) => el.style.setProperty('--mimi-sidebar-item-height', '56px'));
      expect.soft(await css(item, 'height')).toBe('56px');
      expect.soft(await css(last, 'height')).toBe(target === item ? before : '56px');
      await target.evaluate((el) => el.style.removeProperty('--mimi-sidebar-item-height'));
    }
  });

  test(`${preset}: quien solo cambió el fondo de lo encendido conserva el texto de la 0.11.0`, async ({
    page,
  }) => {
    await page.addInitScript((id) => localStorage.setItem('mimi-docs-preset', id), preset);
    await openDoc(page, '/docs/components/toolbar');
    const bar = page.locator('main app-toolbar-toggle-example mimi-toolbar').first();
    await bar.evaluate((el) => {
      el.style.setProperty('--mimi-toolbar-active-bg', 'rgb(20, 20, 20)');
      el.style.setProperty('--mimi-toolbar-pressed-bg', 'rgb(230, 230, 230)');
    });
    /** Un color del tema en los mismos números que da el navegador para el texto del botón. */
    const read = (state: string, token: string) =>
      bar.locator(`[data-state="${state}"]`).evaluate((el, name) => {
        const paint = (color: string) => {
          const context = document.createElement('canvas').getContext('2d')!;
          context.fillStyle = color;
          context.fillRect(0, 0, 1, 1);
          return [...context.getImageData(0, 0, 1, 1).data].join();
        };
        const probe = document.createElement('i');
        document.body.append(probe);
        probe.style.color = `var(${name})`;
        const expected = paint(getComputedStyle(probe).color);
        probe.remove();
        return paint(getComputedStyle(el).color) === expected;
      }, token);
    await expect.poll(() => read('active', '--mimi-primary-foreground')).toBe(true);
    await expect.poll(() => read('pressed', '--mimi-foreground')).toBe(true);
  });
}

test('las letras que el usuario pone en @layer base valen en títulos, etiquetas y encabezados', async ({
  page,
}) => {
  const base = `@layer base {
    h2, h3, h4, label, th { font-family: Georgia; }
    th { text-transform: lowercase; letter-spacing: 3px; }
  }`;
  for (const [path, target] of [
    ['card', '[data-slot="example-demo"] :is(h2, h3, h4)[mimiCardTitle]'],
    ['form-field', '[data-slot="example-demo"] mimi-form-field label'],
    ['table', '[data-slot="example-demo"] th'],
  ]) {
    await openDoc(page, `/docs/components/${path}`);
    await page.addStyleTag({ content: base });
    const text = page.locator(`article ${target}`).first();
    expect.soft(await css(text, 'font-family'), path).toBe('Georgia');
    if (path !== 'table') continue;
    expect.soft(await css(text, 'text-transform')).toBe('lowercase');
    expect.soft(await css(text, 'letter-spacing')).toBe('3px');
  }
});

test('un botón con un transform propio lo conserva al presionarlo', async ({ page, isMobile }) => {
  test.skip(isMobile, 'solo con ratón');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await openDoc(page, '/docs/components/button');
  const button = page.locator('article button[data-variant="solid"]:enabled').first();
  await page.addStyleTag({
    content: '@layer utilities { .user-turn { transform: rotate(90deg); } }',
  });
  await button.evaluate((el) => el.classList.add('user-turn'));
  await button.hover();
  await page.mouse.down();
  await expect.poll(() => button.evaluate((el) => el.matches(':active'))).toBe(true);
  expect(await css(button, 'transform')).toMatch(/^matrix\(0, 1, -1, 0, 0, 0\)$/);
  await page.mouse.up();
});

test('el color de borde que pone el usuario en un Input se queda con el puntero encima', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'solo con ratón');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await openRows(page, 'own');
  await page.addStyleTag({
    content: '[data-piece-name="input"] { border-color: rgb(1, 2, 3) !important; }',
  });
  const input = piece(page, 'md', 'input');
  await input.hover();
  await expect(input).toHaveAttribute('data-light', '');
  await expect.poll(() => css(input, 'border-top-color')).toBe('rgb(1, 2, 3)');
});
