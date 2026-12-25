import type { Locator, Page } from '@playwright/test';
import { expect, openDoc, test } from './fixtures';
import { countSlides, expectPillOn, pillColors, pillOf } from './pill';

/**
 * Command en el estilo «Mimi» (0.11.1): una sola píldora gris que se desliza con el puntero y con
 * las flechas, y que nunca se queda en una fila que ya no está. También en el Ctrl K del sitio.
 */

const ACTIVE = '[data-active="true"]';

/** La fila activa está entera dentro de la parte visible de la lista. */
const activeInView = (list: Locator) =>
  list.evaluate((el) => {
    const [view, row] = [el, el.querySelector('[data-active="true"]')!].map((e) =>
      e.getBoundingClientRect(),
    );
    return row.top >= view.top - 1 && row.bottom <= view.bottom + 1;
  });

async function openSearch(page: Page): Promise<Locator> {
  await openDoc(page, '/docs/components/command');
  // El buscador llega diferido: se repite el atajo hasta que abra.
  const list = page.locator('[role="dialog"] mimi-command [role="listbox"]');
  await expect(async () => {
    if (!(await list.isVisible())) await page.keyboard.press('Control+k');
    await expect(list).toBeVisible({ timeout: 1500 });
  }).toPass();
  return list;
}

test.describe('con movimiento', () => {
  test.beforeEach(({ page }) => page.emulateMedia({ reducedMotion: 'no-preference' }));

  test('Ctrl K: la píldora sigue a las flechas, al filtrar y sin resultados', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'el Ctrl K es del teclado');
    const list = await openSearch(page);
    await expectPillOn(list, ACTIVE, 'al abrir');
    for (let i = 0; i < 14; i++) await page.keyboard.press('ArrowDown');
    await expectPillOn(list, ACTIVE, 'con las flechas');
    expect(await activeInView(list), 'la fila activa se ve').toBe(true);
    const ring = await list.locator(ACTIVE).evaluate((el) => getComputedStyle(el).boxShadow);
    expect(ring, 'el anillo del teclado').toContain('2px');
    // Al filtrar cambian las filas: la píldora pasa a la primera de las que quedan.
    await page.keyboard.type('date');
    await expect(list.locator('[role="option"]').first()).toContainText(/date/i);
    await expectPillOn(list, ACTIVE, 'al filtrar');
    await page.keyboard.type('zzz');
    await expect(page.locator('[role="dialog"] [data-slot="empty"]')).toBeVisible();
    await expect(list.locator('[role="option"]')).toHaveCount(0);
    expect(await pillOf(list).evaluate((el) => (el as HTMLElement).style.opacity)).toBe('0');
    for (let i = 0; i < 3; i++) await page.keyboard.press('Backspace');
    await expectPillOn(list, ACTIVE, 'al volver a haber resultados');
  });

  test('la píldora se desliza a la fila del puntero, y es gris', async ({ page, isMobile }) => {
    test.skip(isMobile, 'el puntero');
    await openDoc(page, '/docs/components/command');
    const list = page.locator('main mimi-command').first().locator('[role="listbox"]');
    const rows = list.locator('[role="option"]');
    await rows.nth(0).hover();
    await expectPillOn(list, ACTIVE, 'la primera fila');
    const slides = await countSlides(list, async () => {
      await rows.nth(2).hover();
      await expect(rows.nth(2)).toHaveAttribute('data-active', 'true');
      await expectPillOn(list, ACTIVE, 'la tercera fila');
    });
    expect(slides).toBeGreaterThan(0);
    // Nada de violeta: el fondo es el gris de lo resaltado, no el de lo elegido.
    const colors = await pillColors(list);
    expect(colors.pill).toBe(colors.gray);
    expect(colors.pill).not.toBe(colors.violet);
  });
});

test('el buscador tiene el alto y la forma de un campo de su tamaño', async ({ page }) => {
  await openDoc(page, '/docs/components/command');
  const command = page.locator('main mimi-command').first();
  const search = command.locator('[data-slot="search"]');
  for (const [size, height] of [
    ['sm', 34],
    ['md', 44],
    ['lg', 50],
  ] as const) {
    await command.evaluate((el, s) => el.setAttribute('data-size', s), size);
    const shape = await search.evaluate((el) => ({
      height: (el as HTMLElement).offsetHeight,
      radius: parseFloat(getComputedStyle(el).borderTopLeftRadius),
      left: getComputedStyle(el).borderLeftWidth,
    }));
    expect(shape, size).toEqual({ height, radius: height / 2, left: '1px' });
  }
});
