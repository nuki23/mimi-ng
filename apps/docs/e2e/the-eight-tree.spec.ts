import { expect, openDoc, test } from './fixtures';
import { expectPillOn, pillColors, pillOf } from './pill';

/**
 * Tree en el estilo «Mimi» (0.11.1): filas en píldora de su tamaño, una sola píldora que sigue al
 * ratón y vuelve a lo elegido, líneas finas de nivel y la flecha que gira. Al abrir o cerrar una
 * rama, la píldora sigue en la fila elegida.
 */

const SELECTED = '[data-selected]';
const node = (id: string) => `[data-id="${id}"]`;

test('la píldora vuelve a lo elegido y se mueve con él al abrir y cerrar', async ({
  page,
  isMobile,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await openDoc(page, '/docs/components/tree');
  // El ejemplo de archivos: uno elegido y carga diferida.
  const list = page
    .locator('main mimi-tree', { has: page.locator(node('assets')) })
    .first()
    .locator('[role="tree"]');
  await list.scrollIntoViewIfNeeded();
  await expectPillOn(list, SELECTED, 'al empezar');
  await expect
    .poll(async () => (await pillColors(list)).pill)
    .toBe((await pillColors(list)).violet);
  if (!isMobile) {
    await list.locator(node('mimi')).hover();
    await expectPillOn(list, node('mimi'), 'con el ratón');
    await expect
      .poll(async () => (await pillColors(list)).pill)
      .toBe((await pillColors(list)).gray);
    await page.locator('h1').first().hover();
  }
  // Se elige una fila de abajo y se cierra la rama de arriba: la fila sube y la píldora con ella.
  await list.locator(node('package')).click();
  await page.locator('h1').first().hover();
  await expectPillOn(list, SELECTED, 'al elegir');
  await list.locator(`${node('src')} [data-slot="chevron"]`).click();
  await page.locator('h1').first().hover();
  await expect(list.locator(node('app'))).toHaveCount(0);
  await list.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
  await expectPillOn(list, SELECTED, 'al cerrar la rama');
  // La carga diferida mete filas encima: primero la de «Cargando» y luego los hijos.
  await list.locator(`${node('assets')} [data-slot="chevron"]`).click();
  await list.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
  await page.locator('h1').first().hover();
  await expect(list.locator('[data-slot="loading"]')).toBeVisible();
  await expectPillOn(list, SELECTED, 'cargando');
  await expect(list.locator(node('logo'))).toBeVisible();
  await expectPillOn(list, SELECTED, 'con los hijos');
});

test('con varios a la vez, la píldora solo sigue al ratón: nada de violeta', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'el puntero');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await openDoc(page, '/docs/components/tree');
  const list = page
    .locator('main mimi-tree[data-multiple]', { has: page.locator(node('billing')) })
    .first()
    .locator('[role="tree"]');
  await list.scrollIntoViewIfNeeded();
  const opacity = () => pillOf(list).evaluate((el) => (el as HTMLElement).style.opacity);
  await expect.poll(opacity).toBe('0');
  await expect(list.locator('[aria-checked="mixed"]').first()).toBeVisible();
  await list.locator(node('billing')).hover();
  await expectPillOn(list, node('billing'), 'con el ratón');
  await expect.poll(async () => (await pillColors(list)).pill).toBe((await pillColors(list)).gray);
  await page.locator('h1').first().hover();
  await expect.poll(opacity).toBe('0');
});

test('las filas miden lo de su tamaño, en píldora y con sus líneas de nivel', async ({ page }) => {
  await openDoc(page, '/docs/components/tree');
  const tree = page.locator('main mimi-tree', { has: page.locator(node('assets')) }).first();
  const measure = () =>
    tree.evaluate((el) => {
      const row = el.querySelector<HTMLElement>('[data-id="table"]')!;
      const guide = getComputedStyle(row, '::before');
      const caret = el.querySelector<HTMLElement>('[data-id="app"] [data-slot="chevron"]')!;
      return {
        height: row.offsetHeight,
        radius: parseFloat(getComputedStyle(row).borderTopLeftRadius),
        // Tercer nivel: dos antepasados, dos líneas (dos sangrías de ancho).
        guides: parseFloat(guide.width) / 30,
        painted: guide.backgroundImage.includes('repeating-linear-gradient'),
        // La línea de su padre nace bajo la flecha de su padre.
        gap: Math.round(
          caret.getBoundingClientRect().x +
            caret.offsetWidth / 2 -
            (row.getBoundingClientRect().x + parseFloat(guide.left) + 30 + 0.5),
        ),
      };
    });
  const touch = await page.evaluate(() => matchMedia('(pointer: coarse)').matches);
  for (const [size, height] of [
    ['sm', 34],
    ['md', 40],
    ['lg', 46],
  ] as const) {
    await tree.evaluate((el, s) => el.setAttribute('data-size', s), size);
    const row = await measure();
    expect(row, size).toMatchObject({ guides: 2, painted: true, gap: 0 });
    // Con el dedo, 44 px como mínimo.
    expect(row.height, size).toBe(touch ? Math.max(44, height) : height);
    expect(row.radius, size).toBe(row.height / 2);
  }
});

test('con menos movimiento no hay píldora y la fila elegida se pinta', async ({ page }) => {
  await openDoc(page, '/docs/components/tree');
  const list = page
    .locator('main mimi-tree', { has: page.locator(node('assets')) })
    .first()
    .locator('[role="tree"]');
  await expect(pillOf(list)).toHaveCount(0);
  const colors = await list.evaluate((el) =>
    ['[data-selected]', '[data-id="mimi"]'].map(
      (s) => getComputedStyle(el.querySelector(s)!).backgroundColor,
    ),
  );
  expect(colors[0]).not.toBe(colors[1]);
});
