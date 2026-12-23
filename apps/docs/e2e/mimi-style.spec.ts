import type { Locator, Page } from '@playwright/test';
import { expect, openDoc, test } from './fixtures';

/**
 * El estilo Mimi (0.10.0) en el navegador: lo que jsdom no puede medir (altos, luz, foco).
 */
test.beforeEach(({}, testInfo) => {
  test.skip(testInfo.project.name !== 'chromium', 'medidas y estilos calculados, en Chromium');
});

const box = async (locator: Locator) => (await locator.boundingBox())!;

test('Button e Input quedan alineados al píxel: 34, 44 y 50', async ({ page }) => {
  await openDoc(page, '/docs/sizes');
  for (const [size, height] of [
    ['sm', 34],
    ['md', 44],
    ['lg', 50],
  ] as const) {
    const row = page.locator(`[data-test="demo-${size}"]`);
    const button = await box(row.getByRole('button', { name: 'Guardar' }));
    const input = await box(row.getByRole('textbox'));
    expect(button.height, `Button ${size}`).toBe(height);
    expect(input.height, `Input ${size}`).toBe(height);
    expect(button.y, `alineados en ${size}`).toBe(input.y);
  }
});

test('los controles de elegir miden 22 px', async ({ page }) => {
  await openDoc(page, '/docs/components/checkbox');
  const checkbox = await box(page.locator('main button[role="checkbox"]').first());
  expect([checkbox.width, checkbox.height]).toEqual([22, 22]);
  await openDoc(page, '/docs/components/switch');
  expect((await box(page.locator('main button[role="switch"]').first())).height).toBe(22);
});

/** Las coordenadas de la luz de un elemento, o `null` si está apagada. */
const light = (locator: Locator) =>
  locator.evaluate((el: HTMLElement) =>
    el.hasAttribute('data-light')
      ? [el.style.getPropertyValue('--mimi-mx'), el.style.getPropertyValue('--mimi-my')]
      : null,
  );

async function hover(page: Page, target: Locator) {
  await target.scrollIntoViewIfNeeded();
  const b = await box(target);
  await page.mouse.move(b.x - 6, b.y - 6);
  await page.mouse.move(b.x + 10, b.y + 8);
  await page.mouse.move(b.x + 20, b.y + 12);
}

test('Toggle Group mide 44 px y su píldora solo se mueve al elegir', async ({ page }) => {
  await openDoc(page, '/docs/components/toggle-group');
  const group = page.locator('main mimi-toggle-group').first();
  expect((await box(group)).height).toBe(44);
  const pill = group.locator('[data-slot="indicator"]');
  const items = group.locator('button');
  const before = (await box(pill)).x;
  await items.last().hover();
  await page.waitForTimeout(300);
  expect((await box(pill)).x, 'con el puntero encima no se mueve').toBe(before);
  await items.last().click();
  await expect
    .poll(async () => Math.round((await box(pill)).x - (await box(items.last())).x))
    .toBe(0);
});

test('el tooltip sale con resorte y su flecha apunta al centro del botón', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await openDoc(page, '/docs/components/tooltip');
  const trigger = page.locator('main [data-slot="example"] [data-tooltip-state]').first();
  await trigger.scrollIntoViewIfNeeded();
  await trigger.hover();
  const tooltip = page.getByRole('tooltip');
  await expect(tooltip).toBeVisible();
  expect(await tooltip.evaluate((el) => getComputedStyle(el).animationName)).toContain(
    'mimi-overlay-spring',
  );
  await expect.poll(() => tooltip.evaluate((el) => el.getAnimations().length)).toBe(0);
  const arrow = await box(tooltip.locator('span[aria-hidden="true"]'));
  const button = await box(trigger);
  // La caja se mide sin el encogido del resorte: si no, la flecha quedaría corrida.
  expect(Math.abs(arrow.x + arrow.width / 2 - (button.x + button.width / 2))).toBeLessThanOrEqual(
    1.5,
  );
});

test.describe('la luz', () => {
  test.describe('con movimiento', () => {
    test.beforeEach(({ page }) => page.emulateMedia({ reducedMotion: 'no-preference' }));

    test('sigue al puntero en un campo y se apaga al salir', async ({ page }) => {
      await openDoc(page, '/docs/components/input');
      const input = page.locator('main input[mimiInput]:enabled').first();
      await hover(page, input);
      expect(await light(input)).toEqual(['20px', '12px']);
      await page.mouse.move(2, 2);
      expect(await light(input)).toBeNull();
    });

    test('una tarjeta también la lleva', async ({ page }) => {
      await openDoc(page, '/docs/components/card');
      const card = page.locator('main [mimiCard][data-variant="outline"]:visible').first();
      await hover(page, card);
      expect(await light(card)).toEqual(['20px', '12px']);
    });

    test('un sólido la lleva blanca; con la luz en 0 no se enciende', async ({ page }) => {
      await openDoc(page, '/docs/components/button');
      const button = page.locator('main button[mimiBtn][data-variant="solid"]:visible').first();
      await hover(page, button);
      expect(await light(button)).not.toBeNull();
      const white = await button.evaluate((el) => {
        const style = getComputedStyle(el);
        return (
          style.getPropertyValue('--mimi-light-in') === style.getPropertyValue('--mimi-glow-solid')
        );
      });
      expect(white).toBe(true);
      await page.mouse.move(2, 2);
      await page.evaluate(() =>
        document.documentElement.style.setProperty('--mimi-glow-strength', '0'),
      );
      await hover(page, button);
      expect(await light(button)).toBeNull();
    });
  });

  test('con movimiento reducido no se enciende', async ({ page }) => {
    await openDoc(page, '/docs/components/input');
    const input = page.locator('main input[mimiInput]:enabled').first();
    await hover(page, input);
    expect(await light(input)).toBeNull();
  });
});
