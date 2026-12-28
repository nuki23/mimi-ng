import { expect, openDoc, test } from './fixtures';
import { expectPillOn, pillColors, pillOf } from './pill';

/**
 * Sidebar en el estilo «Mimi» (0.11.1): filas en píldora de su tamaño, una sola píldora que sigue al
 * ratón y vuelve a la página actual, y plegada, cada fila es un círculo con su ícono en el centro.
 */

const CURRENT = '[aria-current="page"]';

test.beforeEach(({ isMobile }) => {
  test.skip(isMobile, 'en el teléfono, la barra es una hoja (sidebar.spec.ts)');
});

test('la píldora sigue al ratón y vuelve a la página actual, en violeta', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await openDoc(page, '/docs/components/sidebar');
  const bar = page.locator('main mimi-sidebar').first();
  const list = bar.locator('[data-slot="content"]');
  await bar.scrollIntoViewIfNeeded();
  await expectPillOn(list, CURRENT, 'al empezar');
  await expect
    .poll(async () => (await pillColors(list)).pill)
    .toBe((await pillColors(list)).violet);
  // Encima de una fila de otro grupo: la misma píldora, en gris.
  const other = list.locator('[mimiSidebarItem]').last();
  await other.hover();
  await expectPillOn(list, '[data-slot="group"]:last-child [mimiSidebarItem]', 'con el ratón');
  await expect.poll(async () => (await pillColors(list)).pill).toBe((await pillColors(list)).gray);
  // Al salir, vuelve.
  await page.locator('h1').first().hover();
  await expectPillOn(list, CURRENT, 'al salir');
  // Al elegir otra página, va con ella.
  await other.click();
  await page.locator('h1').first().hover();
  await expect(other).toHaveAttribute('aria-current', 'page');
  await expectPillOn(list, CURRENT, 'al elegir');
  await expect
    .poll(async () => (await pillColors(list)).pill)
    .toBe((await pillColors(list)).violet);
  // Con el teclado, también.
  await list.locator('[mimiSidebarItem]').nth(1).focus();
  await page.keyboard.press('Tab');
  await expectPillOn(list, '[mimiSidebarItem]:focus', 'con el teclado');
});

test('la píldora va pegada a su fila mientras la barra se pliega', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await openDoc(page, '/docs/components/sidebar');
  const bar = page.locator('main mimi-sidebar').first();
  const list = bar.locator('[data-slot="content"]');
  await bar.scrollIntoViewIfNeeded();
  await expectPillOn(list, CURRENT, 'al empezar');
  // En cada cuadro del pliegue, a menos de 12 px de la fila. Se mide lo que se pinta: con un
  // `ResizeObserver` creado después del de la píldora, que corre tras él y antes de pintar. En
  // `requestAnimationFrame` la píldora todavía no se enteró, y WebKit daba un salto que no se ve.
  const worst = await bar.evaluate(
    (el, current) =>
      new Promise<number>((done) => {
        const content = el.querySelector('[data-slot="content"]')!;
        el.querySelector<HTMLElement>('button[mimiSidebarCollapse]')!.click();
        const start = performance.now();
        let max = 0;
        const step = () => {
          const observer = new ResizeObserver(() => {
            observer.disconnect();
            const [pill, row] = ['[data-slot="pill"]', current].map((s) =>
              content.querySelector(s)!.getBoundingClientRect(),
            );
            max = Math.max(max, Math.abs(pill.y - row.y));
            if (performance.now() - start < 700) requestAnimationFrame(step);
            else done(max);
          });
          observer.observe(content);
        };
        requestAnimationFrame(step);
      }),
    CURRENT,
  );
  expect(worst).toBeLessThan(12);
  await expectPillOn(list, CURRENT, 'plegada');
});

test('al cambiar de claro a oscuro, la píldora cambia de color sin mover el puntero', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await openDoc(page, '/docs/components/sidebar');
  await page.addStyleTag({
    content:
      ':root { --mimi-sidebar-item-current: rgb(200, 210, 220); } .dark { --mimi-sidebar-item-current: rgb(20, 30, 40); }',
  });
  const list = page.locator('main mimi-sidebar [data-slot="content"]').first();
  await list.locator('[mimiSidebarItem]').last().hover();
  await page.locator('h1').first().hover();
  // Sin `pillColors`: su sonda cambia la lista y la píldora se pintaría de nuevo.
  const pill = pillOf(list);
  await expect(pill).toHaveCSS('background-color', 'rgb(200, 210, 220)');
  await page.evaluate(() => document.documentElement.classList.add('dark'));
  await expect(pill).toHaveCSS('background-color', 'rgb(20, 30, 40)');
});

test('una sección desplegada no le quita la píldora a la página actual', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await openDoc(page, '/docs/components/sidebar');
  const list = page.locator('main mimi-sidebar [data-slot="content"]').first();
  const other = list.locator('[mimiSidebarItem]').last();
  await other.evaluate((el) => el.setAttribute('aria-expanded', 'true'));
  await expectPillOn(list, CURRENT, 'desplegada');
  // Con un menú abierto, sí: se queda en el ítem que lo abrió.
  await other.evaluate((el) => el.setAttribute('aria-haspopup', 'menu'));
  await other.evaluate((el) => el.setAttribute('aria-expanded', 'true'));
  await expectPillOn(list, '[aria-haspopup]', 'con su menú abierto');
});

for (const [size, height] of [
  ['sm', 34],
  ['md', 40],
  ['lg', 46],
] as const) {
  test(`plegada en ${size}: cada fila es un círculo de ${height} px con el ícono en el centro`, async ({
    page,
  }) => {
    await openDoc(page, '/docs/components/sidebar');
    const bar = page.locator('main mimi-sidebar').first();
    await bar.evaluate((el, s) => el.parentElement!.setAttribute('data-size', s), size);
    const shape = () =>
      bar
        .locator('[mimiSidebarItem]')
        .first()
        .evaluate((el) => {
          const [row, icon] = [el, el.querySelector('svg')!].map((e) => e.getBoundingClientRect());
          return {
            width: row.width,
            height: row.height,
            radius: parseFloat(getComputedStyle(el).borderTopLeftRadius),
            centered:
              Math.abs(row.x + row.width / 2 - icon.x - icon.width / 2) < 0.6 &&
              Math.abs(row.y + row.height / 2 - icon.y - icon.height / 2) < 0.6,
          };
        });
    const open = await shape();
    expect([open.height, open.radius]).toEqual([height, height / 2]);
    await bar.locator('button[mimiSidebarCollapse]').click();
    await expect.poll(shape).toEqual({ width: height, height, radius: height / 2, centered: true });
    expect((await bar.boundingBox())!.width).toBe(height + 21);
  });
}

test('con menos movimiento no hay píldora: cada fila pinta su fondo', async ({ page }) => {
  await openDoc(page, '/docs/components/sidebar');
  const list = page.locator('main mimi-sidebar').first().locator('[data-slot="content"]');
  await expect(pillOf(list)).toHaveCount(0);
  const [current, other] = await list.evaluate((el) =>
    [...el.querySelectorAll('[mimiSidebarItem]')]
      .slice(0, 2)
      .map((e) => getComputedStyle(e).backgroundColor),
  );
  expect(current).not.toBe(other);
});
