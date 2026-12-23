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
