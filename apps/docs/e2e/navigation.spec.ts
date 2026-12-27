import type { Page } from '@playwright/test';
import { expect, openDoc, test } from './fixtures';

/**
 * Navegar por el sitio con una red lenta (M.44): la página se pide al señalar el enlace, antes del
 * clic, y mientras llega hay una barra arriba, que no aparece en las navegaciones rápidas.
 */
test.beforeEach(async ({}, testInfo) => {
  test.skip(testInfo.project.name !== 'chromium', 'la navegación se comprueba en Chromium');
});

const bar = (page: Page) => page.locator('[data-slot="nav-progress"]');
const sideLink = (page: Page, path: string) =>
  page.locator(`app-docs-sidebar a[href="${path}"]:visible`).first();

/** Los archivos .js que se piden desde ahora. */
function watchScripts(page: Page): string[] {
  const files: string[] = [];
  page.on('request', (request) => {
    if (/\.js$/.test(request.url())) files.push(request.url());
  });
  return files;
}

/** Espera a la precarga de lo común: la hoja de los componentes, sin haber entrado en ninguno. */
async function settled(page: Page): Promise<void> {
  await expect(page.locator('link[data-mimi-components]')).toHaveCount(1);
  await page.waitForLoadState('networkidle');
}

test('al señalar un enlace se pide su página; el clic la pinta sin esperar a la red', async ({
  page,
}) => {
  await openDoc(page, '/docs/introduction');
  await settled(page);

  const files = watchScripts(page);
  const link = sideLink(page, '/docs/components/accordion');
  await link.scrollIntoViewIfNeeded();
  await link.hover();
  await expect.poll(() => files.length).toBeGreaterThan(0);
  // Un archivo pide a otro, y `networkidle` solo espera la primera vez: hasta que no se pida más.
  let before = -1;
  await expect
    .poll(
      () => {
        const same = files.length === before;
        before = files.length;
        return same;
      },
      { intervals: [500] },
    )
    .toBe(true);
  // Desde aquí ningún archivo llega (el resaltado del código se pide después de pintar).
  await page.route(/\.js$/, () => {});
  await link.click();
  await expect(page.locator('main h1')).toHaveText('Accordion');
});

test('con la red lenta, la barra aparece mientras llega la página y después se quita', async ({
  page,
}) => {
  await openDoc(page, '/docs/introduction');
  await settled(page);
  let release!: () => void;
  const gate = new Promise<void>((resolve) => (release = resolve));
  await page.route(/\.js$/, async (route) => {
    await gate;
    await route.continue();
  });
  await sideLink(page, '/docs/components/accordion').click();
  await expect(bar(page)).toBeVisible();
  await expect(bar(page)).toHaveAttribute('aria-label', 'Cargando la página');
  await expect.poll(() => bar(page).evaluate((el) => Number(getComputedStyle(el).opacity))).toBe(1);
  expect((await bar(page).boundingBox())!.y).toBe(0);
  release();
  await expect(page.locator('main h1')).toHaveText('Accordion');
  await expect(bar(page)).toHaveCount(0);
});

test('«Saltar al contenido» lleva al contenido de la página, no al menú lateral (M.37)', async ({
  page,
}) => {
  await openDoc(page, '/docs/components/button');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Saltar al contenido' })).toBeFocused();
  await page.keyboard.press('Enter');
  await page.keyboard.press('Tab');
  // El primer elemento del contenido: el menú lateral queda atrás.
  const where = await page.evaluate(() => {
    const el = document.activeElement!;
    return {
      inMenu: !!el.closest('aside'),
      inContent: !!el.closest('main [data-slot="doc-page"]'),
    };
  });
  expect(where).toEqual({ inMenu: false, inContent: true });
  expect(await page.evaluate(() => window.scrollY)).toBeLessThan(400);
  // Fuera de la documentación no hay menú: el foco va a <main>.
  await openDoc(page, '/');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  await expect(page.locator('main#contenido')).toBeFocused();
});

test('con movimiento reducido, la barra no se mueve', async ({ page }) => {
  await openDoc(page, '/docs/introduction');
  await settled(page);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.route(/\.js$/, () => {});
  await sideLink(page, '/docs/components/accordion').click();
  await expect(bar(page)).toBeVisible();
  expect(await bar(page).evaluate((el) => getComputedStyle(el, '::before').animationName)).toBe(
    'none',
  );
});
