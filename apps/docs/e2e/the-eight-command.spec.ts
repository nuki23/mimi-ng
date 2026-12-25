import type { Locator, Page } from '@playwright/test';
import { expect, openDoc, test } from './fixtures';

/**
 * Command en el estilo «Mimi» (0.11.1): una sola píldora gris que se desliza con el puntero y con
 * las flechas, y que nunca se queda en una fila que ya no está. También en el Ctrl K del sitio.
 */

const pillOf = (list: Locator) => list.locator('[data-slot="pill"]');

/** La píldora está justo encima de la fila activa, y es una sola. */
async function expectOnActive(list: Locator, message: string): Promise<void> {
  await expect(pillOf(list), message).toHaveCount(1);
  await expect
    .poll(
      () =>
        list.evaluate((el) => {
          const pill = el.querySelector('[data-slot="pill"]')!;
          const active = el.querySelector('[data-active="true"]');
          if (!active || getComputedStyle(pill).opacity !== '1') return 'sin píldora';
          const [a, b] = [pill.getBoundingClientRect(), active.getBoundingClientRect()];
          const off = Math.max(
            Math.abs(a.x - b.x),
            Math.abs(a.y - b.y),
            Math.abs(a.width - b.width),
            Math.abs(a.height - b.height),
          );
          return off < 1 ? 'encima' : `a ${off} px`;
        }),
      { message },
    )
    .toBe('encima');
}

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
    await expectOnActive(list, 'al abrir');
    for (let i = 0; i < 14; i++) await page.keyboard.press('ArrowDown');
    await expectOnActive(list, 'con las flechas');
    expect(await activeInView(list), 'la fila activa se ve').toBe(true);
    const ring = await list
      .locator('[data-active="true"]')
      .evaluate((el) => getComputedStyle(el).boxShadow);
    expect(ring, 'el anillo del teclado').toContain('2px');
    // Al filtrar cambian las filas: la píldora pasa a la primera de las que quedan.
    await page.keyboard.type('date');
    await expect(list.locator('[role="option"]').first()).toContainText(/date/i);
    await expectOnActive(list, 'al filtrar');
    await page.keyboard.type('zzz');
    await expect(page.locator('[role="dialog"] [data-slot="empty"]')).toBeVisible();
    await expect(list.locator('[role="option"]')).toHaveCount(0);
    expect(await pillOf(list).evaluate((el) => (el as HTMLElement).style.opacity)).toBe('0');
    for (let i = 0; i < 3; i++) await page.keyboard.press('Backspace');
    await expectOnActive(list, 'al volver a haber resultados');
  });

  test('la píldora se desliza a la fila del puntero, y es gris', async ({ page, isMobile }) => {
    test.skip(isMobile, 'el puntero');
    await openDoc(page, '/docs/components/command');
    const command = page.locator('main mimi-command').first();
    const list = command.locator('[role="listbox"]');
    const rows = list.locator('[role="option"]');
    await rows.nth(0).hover();
    await expectOnActive(list, 'la primera fila');
    const before = (await pillOf(list).boundingBox())!.y;
    await rows.nth(2).hover();
    await expect(rows.nth(2)).toHaveAttribute('data-active', 'true');
    // A medio camino: ni donde estaba ni donde llega.
    const middle = await pillOf(list).evaluate(
      (el) =>
        new Promise<number>((done) =>
          requestAnimationFrame(() =>
            requestAnimationFrame(() => done(el.getBoundingClientRect().y)),
          ),
        ),
    );
    await expectOnActive(list, 'la tercera fila');
    const after = (await pillOf(list).boundingBox())!.y;
    expect(after).toBeGreaterThan(before + 60);
    expect(middle).toBeLessThan(after - 1);
    // Nada de violeta: el fondo es el gris de lo resaltado, no el de lo elegido.
    const colors = await pillOf(list).evaluate((el) => {
      const probe = document.createElement('i');
      el.parentElement!.append(probe);
      const read = (name: string) => {
        probe.style.background = `var(${name})`;
        return getComputedStyle(probe).backgroundColor;
      };
      const result = {
        pill: getComputedStyle(el).backgroundColor,
        gray: read('--mimi-highlight-bg'),
        violet: read('--mimi-selected-bg'),
      };
      probe.remove();
      return result;
    });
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
