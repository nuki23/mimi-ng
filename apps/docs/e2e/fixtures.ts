import { test as base, expect, type Locator, type Page } from '@playwright/test';
import { DOCS_NAV, type DocsNavKind } from '../src/app/layout/docs-nav';

/**
 * Base común de las pruebas de extremo a extremo (M.18).
 *
 * - Sin recursos externos: toda petición que no vaya al sitio se corta (las fuentes de Google
 *   caen a la fuente de respaldo, igual en todas las ejecuciones).
 * - Fecha fija (`page.clock.setFixedTime`): los calendarios y lo que muestra «hoy» no cambian con
 *   el día en que corre la CI. Los temporizadores siguen siendo reales; las pruebas esperan
 *   condiciones (`expect.poll`, `toBeVisible`…), nunca un tiempo fijo.
 * - Recoge los errores de la consola y de la página: `errors` (cada prueba decide si los mira).
 */
export const FIXED_NOW = new Date('2026-11-16T15:00:00Z');

type Fixtures = {
  errors: string[];
  /** Con `true`, el sitio con sus valores por defecto (oscuro y `sm`): `test.use({ siteDefaults: true })`. */
  siteDefaults: boolean;
};

const BLOCKED_RESOURCE =
  /Failed to load resource|ERR_BLOCKED_BY_CLIENT|downloadable font|fonts\.googleapis|fonts\.gstatic/i;

export const test = base.extend<Fixtures>({
  siteDefaults: [false, { option: true }],
  errors: async ({ page }, use) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`));
    page.on('console', (message) => {
      // Las peticiones externas que corta `page` (abajo) dejan su aviso en la consola.
      if (message.type() === 'error' && !BLOCKED_RESOURCE.test(message.text())) {
        errors.push(`console: ${message.text()}`);
      }
    });
    await use(errors);
  },
  page: async ({ page, baseURL, siteDefaults }, use) => {
    const origin = new URL(baseURL!).origin;
    await page.route(
      (url) => url.origin !== origin && url.protocol.startsWith('http'),
      (route) => route.abort('blockedbyclient'),
    );
    await page.clock.setFixedTime(FIXED_NOW);
    // Diseño nuevo del sitio (08/12/2026): oscuro y `sm` por defecto. Las pruebas miden los
    // componentes en sus valores por defecto (md) y en el modo que pide `openDoc` (claro u
    // oscuro), así que, si la prueba no eligió otra cosa, se guardan como la elección del
    // usuario. `siteDefaults` (abajo) lo apaga para probar los valores del sitio.
    if (!siteDefaults) {
      await page.addInitScript(() => {
        try {
          if (!localStorage.getItem('mimi-docs-size')) localStorage.setItem('mimi-docs-size', 'md');
          const dark = matchMedia('(prefers-color-scheme: dark)').matches;
          localStorage.setItem('mimi-docs-theme', dark ? 'dark' : 'light');
        } catch {
          // about:blank y otras páginas sin localStorage.
        }
      });
    }
    await use(page);
  },
});

export { expect };

/** Las páginas que existen (`status: 'ready'`) del menú, o de un tipo de sección. */
export function navPaths(kind?: DocsNavKind): string[] {
  return DOCS_NAV.filter((s) => !kind || s.kind === kind)
    .flatMap((s) => s.items)
    .filter((item) => item.status === 'ready')
    .map((item) => item.path);
}

/** Abre una página del sitio y espera a que la página de documentación esté pintada. */
export async function openDoc(page: Page, path: string, scheme: 'light' | 'dark' = 'light') {
  await page.emulateMedia({ colorScheme: scheme });
  await page.goto(path);
  // La primera carga de una página (sus chunks diferidos) es lo más lento, sobre todo en WebKit
  // con todos los workers ocupados: 20 s para que aparezca, y después los 7 s de siempre.
  await expect(page.locator('h1').first()).toBeVisible({ timeout: 20_000 });
  // Las páginas de componentes cargan components.css aparte (M.23): esperar a que aplique.
  await page.waitForLoadState('load');
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
}

/**
 * Espera a que la página se quede quieta, en lugar de un tiempo fijo (0.13.0): dos fotogramas, para
 * que empiece lo que tenga que empezar, y ninguna animación ni transición en marcha (tampoco en los
 * `::before`). Las que no terminan nunca, como un indicador de carga, no cuentan.
 */
export async function still(page: Page) {
  await expect
    .poll(() =>
      page.evaluate(async () => {
        const frame = () => new Promise((resolve) => requestAnimationFrame(resolve));
        await frame();
        await frame();
        return document
          .getAnimations()
          .filter(
            ({ playState, pending, effect }) =>
              (playState === 'running' || pending) &&
              Number.isFinite(Number(effect?.getComputedTiming().endTime)),
          ).length;
      }),
    )
    .toBe(0);
}

/**
 * La vista previa de un ejemplo de la plantilla, por el id de su encabezado (`h3#id`): el h3 va
 * en un div y la tarjeta es la hermana siguiente de ese div (1.0-20).
 */
export function example(page: Page, id: string): Locator {
  return page.locator(
    `div:has(> div > [id="${id}"]) > app-example-card [data-slot="example-preview"]`,
  );
}

export const isPhone = (projectName: string) =>
  ['android', 'android-aparte', 'iphone'].includes(projectName);
