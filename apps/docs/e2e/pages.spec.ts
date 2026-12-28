import { expect, navPaths, openDoc, test } from './fixtures';
import { smallFields } from './small-fields';

/**
 * Cada página del sitio abre en los cinco proyectos (tres motores de escritorio y dos teléfonos)
 * sin errores en la consola y sin scroll lateral de la página.
 */
const PAGES = ['/', ...navPaths()];

for (const path of PAGES) {
  test(`abre sin errores ni scroll lateral: ${path}`, async ({ page, errors, isMobile }) => {
    await openDoc(page, path);
    if (isMobile) expect(await smallFields(page), 'campos de menos de 16 px').toEqual([]);
    if (path !== '/') await expect(page.locator('main article').first()).toBeVisible();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow, 'la página no se desplaza de lado').toBeLessThanOrEqual(0);
    if (path.startsWith('/docs/components/')) {
      // «Cuándo usarlo» y «Cuándo no»: entre la descripción y «Uso», sin que nada se corte.
      const when = page.locator('[data-slot="when-to-use"]');
      const tops = await Promise.all(
        [page.locator('[data-slot="lead"]'), when, page.locator('#usage')].map(
          async (part) => (await part.boundingBox())!.y,
        ),
      );
      expect(tops).toEqual([...tops].sort((a, b) => a - b));
      expect(
        await when
          .locator('[data-kind], li')
          .evaluateAll((all) => all.every((el) => el.scrollWidth <= el.clientWidth + 1)),
        'un texto se sale de su caja',
      ).toBe(true);
    }
    expect(errors).toEqual([]);
  });

  // En oscuro también (revisor, DP.P): en Chromium, para no duplicar los cinco proyectos.
  test(`abre sin errores en oscuro: ${path}`, async ({ page, errors }, testInfo) => {
    test.skip(testInfo.project.name !== 'chromium', 'el oscuro, solo en chromium');
    await openDoc(page, path, 'dark');
    await expect(page.locator('html')).toHaveClass(/dark/);
    if (path !== '/') await expect(page.locator('main article').first()).toBeVisible();
    expect(errors).toEqual([]);
  });
}

test('una ruta que no existe muestra la página 404', async ({ page }) => {
  await openDoc(page, '/docs/no-existe');
  await expect(page.locator('h1').first()).toHaveText('Esta página no existe');
});
