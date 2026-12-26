import type { Locator } from '@playwright/test';
import { expect, isPhone, openDoc, test } from './fixtures';

/**
 * Toolbar en el estilo «Mimi» (0.11.1): una píldora de vidrio del alto de un campo, con botones
 * redondos. Lo encendido va en violeta suave y la herramienta activa la marca la píldora que se
 * desliza, también en vertical y cuando la barra se parte en dos filas.
 */

const style = (el: Locator, name: string) =>
  el.evaluate((node, prop) => getComputedStyle(node).getPropertyValue(prop), name);

/** La píldora está sobre este botón. */
const covers = async (pill: Locator, button: Locator) => {
  const [a, b] = [(await pill.boundingBox())!, (await button.boundingBox())!];
  return Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y), Math.abs(a.width - b.width)) < 1.5;
};

test.beforeEach(async ({ page }) => openDoc(page, '/docs/components/toolbar'));

test('la barra y sus botones, en paralelo, en los tres tamaños', async ({ page }) => {
  const bar = page.locator('main app-toolbar-toggle-example mimi-toolbar').first();
  const vertical = page.locator('main app-toolbar-vertical-example mimi-toolbar').first();
  // En un teléfono de 360 px, `lg` no cabe en una fila: aquí se mide una sola.
  await bar.evaluate((el) => (el.style.flexWrap = 'nowrap'));
  for (const [size, height, radius] of [
    ['sm', 34, 17],
    ['md', 44, 22],
    ['lg', 50, 25],
  ] as const) {
    for (const el of [bar, vertical])
      await el.evaluate((node, s) => node.setAttribute('data-size', s), size);
    expect((await bar.boundingBox())!.height).toBe(height);
    expect((await vertical.boundingBox())!.width).toBe(height);
    for (const el of [bar, vertical]) {
      expect(await style(el, 'border-top-left-radius')).toBe(`${radius}px`);
      const button = (await el.locator('[mimiToolbarItem]').first().boundingBox())!;
      expect([button.width, button.height]).toEqual([height - 10, height - 10]);
    }
  }
});

for (const name of ['toggle', 'vertical'] as const) {
  test(`${name}: la píldora va de una herramienta a otra y no sigue al puntero`, async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.reload();
    const bar = page.locator(`main app-toolbar-${name}-example mimi-toolbar`).first();
    const tools = bar.locator('[data-kind="tool"]');
    const pill = bar.locator('[data-slot="pill"]');
    await bar.scrollIntoViewIfNeeded();
    await expect.poll(() => covers(pill, tools.first())).toBe(true);
    await tools.nth(1).hover();
    await page.waitForTimeout(500);
    expect(await covers(pill, tools.first())).toBe(true);
    await tools.nth(1).click();
    await expect(tools.nth(1)).toHaveAttribute('aria-pressed', 'true');
    await expect.poll(() => covers(pill, tools.nth(1))).toBe(true);
  });
}

test('si no cabe, se parte en dos filas con el mismo radio, y la píldora va a la suya', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  const bar = page.locator('main app-toolbar-toggle-example mimi-toolbar').first();
  const tools = bar.locator('[data-kind="tool"]');
  await bar.scrollIntoViewIfNeeded();
  await bar.evaluate((el) => (el.style.width = '170px'));
  await tools.last().click();
  expect((await bar.boundingBox())!.height).toBeGreaterThan(70);
  expect(await style(bar, 'border-top-left-radius')).toBe('22px');
  await expect.poll(() => covers(bar.locator('[data-slot="pill"]'), tools.last())).toBe(true);
});

test('con movimiento reducido no hay píldora: la herramienta activa se pinta sola', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.reload();
  const bar = page.locator('main app-toolbar-toggle-example mimi-toolbar').first();
  const active = bar.locator('[data-state="active"]');
  await expect(active).toHaveCount(1);
  await expect(bar.locator('[data-slot="pill"]')).toHaveCount(0);
  const toggle = bar.locator('[data-state="pressed"]');
  expect(await style(active, 'background-color')).toBe(await style(toggle, 'background-color'));
  expect(await style(active, 'color')).toBe(await style(toggle, 'color'));
});

test('una acción solo responde al clic: no se queda encendida', async ({ page }, testInfo) => {
  const action = page.locator('main app-toolbar-basic-example [mimiToolbarItem="redo"]').first();
  const before = await style(action, 'background-color');
  await action.click();
  await expect(page.locator('main app-toolbar-basic-example p')).toContainText('redo');
  await expect(action).toHaveAttribute('data-state', 'idle');
  if (!isPhone(testInfo.project.name)) await page.mouse.move(0, 0);
  if (!isPhone(testInfo.project.name))
    await expect.poll(() => style(action, 'background-color')).toBe(before);
});

test('las variables que el usuario ya cambió siguen ganando', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  const bar = page.locator('main app-toolbar-toggle-example mimi-toolbar').first();
  await bar.evaluate((el) => {
    el.style.setProperty('--mimi-toolbar-active-bg', 'rgb(1, 2, 3)');
    el.style.setProperty('--mimi-toolbar-active-fg', 'rgb(4, 5, 6)');
    el.style.setProperty('--mimi-toolbar-pressed-bg', 'rgb(7, 8, 9)');
    el.style.setProperty('--mimi-toolbar-ring', 'rgb(10, 11, 12)');
  });
  const tools = bar.locator('[data-kind="tool"]');
  await tools.last().click();
  await expect
    .poll(() => style(bar.locator('[data-slot="pill"]'), 'background-color'))
    .toBe('rgb(1, 2, 3)');
  await expect.poll(() => style(tools.last(), 'color')).toBe('rgb(4, 5, 6)');
  await expect
    .poll(() => style(bar.locator('[data-state="pressed"]'), 'background-color'))
    .toBe('rgb(7, 8, 9)');
  await expect
    .poll(() => style(tools.last(), 'box-shadow'))
    .toContain('rgb(10, 11, 12) 0px 0px 0px 4px');
});

for (const [scheme, backdrop] of [
  ['light', '#000'],
  ['dark', '#fff'],
] as const)
  test(`${scheme}: sobre un fondo ${backdrop}, lo encendido se sigue viendo (3:1)`, async ({
    page,
  }) => {
    await openDoc(page, '/docs/components/toolbar', scheme);
    const button = page.locator('main app-toolbar-toggle-example [data-state="pressed"]').first();
    // Las capas, pintadas una sobre otra: el fondo, la barra, el relleno del botón y su borde.
    const contrast = () =>
      button.evaluate((el, color) => {
        const context = document.createElement('canvas').getContext('2d', {
          willReadFrequently: true,
        })!;
        const layers = (...colors: string[]) => {
          for (const layer of colors) {
            context.fillStyle = layer;
            context.fillRect(0, 0, 1, 1);
          }
          const [r, g, b] = [...context.getImageData(0, 0, 1, 1).data].map((v) => {
            const c = v / 255;
            return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
          });
          return 0.2126 * r + 0.7152 * g + 0.0722 * b;
        };
        const ratio = (a: number, b: number) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
        const style = getComputedStyle(el);
        const bar = getComputedStyle(el.closest('mimi-toolbar')!).backgroundColor;
        const fill = [color, bar, style.backgroundColor];
        // La última sombra: las primeras son las vacías de Tailwind.
        const edge = /((?:rgba?|oklch|color)\([^)]*\))[^()]*$/.exec(style.boxShadow)![1];
        return Math.min(
          ratio(layers(...fill, edge), layers(color, bar)),
          ratio(layers(...fill, style.color), layers(...fill)),
        );
      }, backdrop);
    await expect.poll(contrast).toBeGreaterThanOrEqual(3);
  });

test('alto contraste: lo encendido lleva un borde', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'chromium', 'forced-colors solo se emula en Chromium');
  await page.emulateMedia({ forcedColors: 'active' });
  const bar = page.locator('main app-toolbar-toggle-example mimi-toolbar').first();
  for (const [state, width] of [
    ['active', '2px'],
    ['pressed', '2px'],
    ['idle', '0px'],
  ] as const)
    expect(
      await style(bar.locator(`[data-state="${state}"]`).first(), 'border-top-width'),
      state,
    ).toBe(width);
});
