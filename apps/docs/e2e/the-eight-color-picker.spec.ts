import type { Locator } from '@playwright/test';
import { expect, openDoc, test } from './fixtures';

/**
 * Color Picker en el estilo «Mimi» (0.11.1): el panel en paralelo a sus campos, el formato como un
 * segmentado con la píldora, las muestras redondas y lo elegido con un anillo violeta separado 2 px.
 * Y en alto contraste, donde desaparecían los colores.
 */

const styles = (el: Locator, ...names: string[]) =>
  el.evaluate((node, props) => props.map((p) => getComputedStyle(node).getPropertyValue(p)), names);

const color = (el: Locator, value: string) =>
  el.evaluate((node, css) => {
    const probe = document.createElement('i');
    probe.style.color = css;
    node.append(probe);
    const found = getComputedStyle(probe).color;
    probe.remove();
    return found;
  }, value);

test.beforeEach(async ({ page }) => openDoc(page, '/docs/components/color-picker'));

test('el panel va en paralelo a sus campos en los tres tamaños', async ({ page }, testInfo) => {
  test.skip(['android', 'iphone'].includes(testInfo.project.name), 'con el dedo, sm mide 44 px');
  const field = page.locator('main app-color-picker-input-example mimi-color-input').first();
  for (const [size, height, radius] of [
    ['sm', 34, 17],
    ['md', 44, 22],
    ['lg', 50, 25],
  ] as const) {
    const picker = page.locator('main app-color-picker-panel-example mimi-color-picker').first();
    await field.evaluate((el, s) => el.setAttribute('data-size', s), size);
    await picker.evaluate((el, s) => el.setAttribute('data-size', s), size);
    const trigger = field.locator('button').first();
    expect(await styles(trigger, 'height', 'border-top-left-radius')).toEqual([
      `${height}px`,
      `${radius}px`,
    ]);
    for (const part of ['[role="radiogroup"]', '[data-slot="value"]']) {
      expect(
        await styles(picker.locator(part), 'height', 'border-top-left-radius'),
        `${part} en ${size}`,
      ).toEqual([`${height}px`, `${radius}px`]);
    }
    expect(await styles(picker.locator('[data-slot="area"]'), 'border-top-left-radius')).toEqual([
      `${radius}px`,
    ]);
    // El radio del panel: el del campo, los 12 del relleno y el borde.
    expect(await styles(picker, 'border-top-left-radius')).toEqual([`${radius + 13}px`]);
  }
});

test('con el dedo, ni el formato ni el valor bajan de 44 px, tampoco en sm', async ({
  page,
}, testInfo) => {
  test.skip(!['android', 'iphone'].includes(testInfo.project.name), 'solo con puntero grueso');
  const picker = page.locator('main app-color-picker-panel-example mimi-color-picker').first();
  await picker.evaluate((el) => el.setAttribute('data-size', 'sm'));
  for (const part of ['[role="radiogroup"]', '[data-slot="value"]']) {
    expect((await picker.locator(part).boundingBox())!.height, part).toBeGreaterThanOrEqual(44);
  }
});

test('el formato: la píldora se desliza al elegir con las flechas', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  const picker = page.locator('main app-color-picker-panel-example mimi-color-picker').first();
  const pill = picker.locator('[data-slot="pill"]');
  const on = async () => {
    const chosen = (await picker.locator('[role="radio"][aria-checked="true"]').boundingBox())!;
    const box = (await pill.boundingBox())!;
    return Math.abs(box.x - chosen.x) < 1.5 && Math.abs(box.width - chosen.width) < 1.5;
  };
  await picker.scrollIntoViewIfNeeded();
  await expect.poll(on).toBe(true);
  const before = (await pill.boundingBox())!.x;
  await picker.locator('[data-format="hex"][role="radio"]').focus();
  await page.keyboard.press('ArrowRight');
  await expect(picker.locator('[data-format="oklch"][role="radio"]')).toBeFocused();
  await expect.poll(on).toBe(true);
  expect((await pill.boundingBox())!.x).toBeGreaterThan(before + 100);
});

test('la muestra elegida: anillo violeta separado 2 px, y el foco por fuera de él', async ({
  page,
}, testInfo) => {
  const picker = page.locator('main app-color-picker-panel-example mimi-color-picker').first();
  const chosen = picker.locator('[data-slot="palette"] [aria-pressed="true"]');
  await expect(chosen).toHaveCount(1);
  const [shadow, width, height, radius] = await styles(
    chosen,
    'box-shadow',
    'width',
    'height',
    'border-top-left-radius',
  );
  expect(shadow).toContain('0px 0px 0px 2px');
  expect(shadow).toContain(`${await color(chosen, 'var(--mimi-primary)')} 0px 0px 0px 4px`);
  expect(width).toBe(height);
  expect(parseFloat(radius)).toBeGreaterThanOrEqual(parseFloat(width) / 2);
  test.skip(testInfo.project.name === 'webkit' || testInfo.project.name === 'iphone', 'sin Tab');
  // Tab entra al grupo por la elegida: su contorno no tapa el anillo (4 px).
  await picker.locator('[data-slot="value"]').focus();
  await page.keyboard.press('Tab');
  await expect(chosen).toBeFocused();
  const [style, offset] = await styles(chosen, 'outline-style', 'outline-offset');
  expect(style).toBe('solid');
  expect(parseFloat(offset)).toBeGreaterThan(4);
});

test('alto contraste: el área, el tono y las muestras se ven, y la elegida se distingue', async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== 'chromium', 'forced-colors solo se emula en Chromium');
  await page.emulateMedia({ forcedColors: 'active' });
  const picker = page.locator('main app-color-picker-panel-example mimi-color-picker').first();
  const area = picker.locator('[data-slot="area"]');
  expect((await styles(area, 'background-image'))[0]).toContain('gradient');
  expect((await styles(picker.locator('[data-slot="hue"]'), 'background-image'))[0]).toContain(
    'gradient',
  );
  const swatches = picker.locator('[data-slot="palette"] button');
  const colors = await swatches.evaluateAll((all) =>
    all.map((el) => getComputedStyle(el).backgroundColor),
  );
  expect(new Set(colors).size).toBe(colors.length);
  // La elegida lleva un anillo; las demás, solo su borde: no depende del color.
  const chosen = picker.locator('[data-slot="palette"] [aria-pressed="true"]');
  const other = picker.locator('[data-slot="palette"] [aria-pressed="false"]').first();
  const text = await color(chosen, 'CanvasText');
  const shadow = async (el: Locator) => (await styles(el, 'box-shadow'))[0];
  await expect.poll(() => shadow(chosen)).toContain(`${text} 0px 0px 0px 4px`);
  await expect.poll(() => shadow(other)).toContain(`${text} 0px 0px 0px 1px inset`);
  expect(await shadow(other)).not.toContain('0px 0px 0px 4px');
  // Y el color del disparador también se ve.
  const chip = page.locator('main mimi-color-input [data-slot="swatch"]').first();
  expect((await styles(chip, 'background-color'))[0]).toBe('rgb(79, 70, 229)');
  // El formato elegido, con un borde.
  const [on, off] = await Promise.all(
    ['true', 'false'].map((state) =>
      styles(picker.locator(`[role="radio"][aria-checked="${state}"]`), 'border-top-width'),
    ),
  );
  expect([on[0], off[0]]).toEqual(['1px', '0px']);
});
