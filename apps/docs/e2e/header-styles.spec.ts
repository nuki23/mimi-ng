import type { Page } from '@playwright/test';
import { expect, test } from './fixtures';

/**
 * El buscador, el menú del teléfono y el menú de secciones se abren con estilo a la primera
 * (M.55). Las clases de Command ya no van en el CSS global: están en la hoja de los componentes,
 * que fuera de esas páginas llega con la precarga. Si se abren antes, esperan a que llegue.
 *
 * Se mide en el instante en que el panel entra en la página (un MutationObserver, antes del
 * primer fotograma), con la hoja demorada 2 s, como con una red lenta.
 */
const SLOW_MS = 2000;

test.beforeEach(async ({ page }) => {
  await page.route('**/components.css*', async (route) => {
    await new Promise((resolve) => setTimeout(resolve, SLOW_MS));
    await route.continue();
  });
});

/**
 * Abre la página y comprueba que la hoja de los componentes todavía no está. Sin esperar a `load`:
 * la portada pide la hoja enseguida, para su app de ejemplo, y si el enlace entra antes de `load`,
 * el navegador la espera.
 */
async function visit(page: Page, path: string) {
  await page.goto(path, { waitUntil: 'commit' });
  await expect(page.locator('h1').first()).toBeVisible({ timeout: 20_000 });
  expect(await stylesheetLoaded(page)).toBe(false);
}

const stylesheetLoaded = (page: Page) =>
  page.evaluate(() => [...document.styleSheets].some((s) => s.href?.includes('components.css')));

/**
 * El alto de `selector` en cuanto aparece, sin esperar a ningún fotograma. Sin las clases de
 * Command, el campo del buscador mide lo que su texto (unos 20 px), no sus 45 a 52 px.
 */
function heightOnArrival(page: Page, selector: string) {
  return page.evaluate(
    (sel) =>
      new Promise<number>((resolve) => {
        const observer = new MutationObserver(() => {
          const el = document.querySelector<HTMLElement>(sel);
          if (!el) return;
          observer.disconnect();
          resolve(el.offsetHeight);
        });
        observer.observe(document.body, { childList: true, subtree: true });
      }),
    selector,
  );
}

test.describe('escritorio', () => {
  test.beforeEach(({}, info) => {
    test.skip(['android', 'iphone'].includes(info.project.name), 'el diálogo es de escritorio');
  });

  test('el buscador se abre con estilo a la primera, con la red lenta', async ({ page }) => {
    await visit(page, '/');
    const first = heightOnArrival(page, '.cdk-overlay-container [data-slot="search"]');
    await page.locator('[data-slot="search-field"]').click();
    expect(await first).toBeGreaterThanOrEqual(44);
    await expect(page.getByRole('combobox', { name: 'Buscar en la documentación' })).toBeFocused();
    expect(await stylesheetLoaded(page)).toBe(true);
  });

  test('Ctrl K también espera a la hoja', async ({ page }) => {
    await visit(page, '/docs/introduction');
    const first = heightOnArrival(page, '.cdk-overlay-container [data-slot="search"]');
    await page.keyboard.press('Control+k');
    expect(await first).toBeGreaterThanOrEqual(44);
  });
});

test.describe('teléfono', () => {
  test.beforeEach(({}, info) => {
    test.skip(!['android', 'iphone'].includes(info.project.name), 'las hojas son del teléfono');
  });

  test('la hoja del buscador se abre con estilo a la primera, con la red lenta', async ({
    page,
  }) => {
    await visit(page, '/');
    const first = heightOnArrival(page, 'mimi-sheet-frame [data-slot="search"]');
    await page.getByRole('button', { name: 'Buscar componentes' }).click();
    expect(await first).toBeGreaterThanOrEqual(44);
  });

  test('el menú de secciones de una guía se abre con estilo a la primera', async ({ page }) => {
    await visit(page, '/docs/introduction');
    const first = heightOnArrival(page, 'mimi-sheet-frame [data-slot="search"]');
    await page.locator('[data-slot="section-menu"]').click();
    expect(await first).toBeGreaterThanOrEqual(44);
  });

  test('el menú del sitio se abre con estilo a la primera (Sheet sigue en el CSS global)', async ({
    page,
  }) => {
    await visit(page, '/');
    const first = page.evaluate(
      () =>
        new Promise<number>((resolve) => {
          const observer = new MutationObserver(() => {
            const el = document.querySelector<HTMLElement>('mimi-sheet-frame');
            if (!el) return;
            observer.disconnect();
            resolve(el.offsetWidth);
          });
          observer.observe(document.body, { childList: true, subtree: true });
        }),
    );
    await page.getByRole('button', { name: 'Abrir menú' }).click();
    // 18 rem: el ancho que le da `mobile-nav.html`; sin estilos llenaría la pantalla.
    expect(await first).toBe(288);
  });
});
