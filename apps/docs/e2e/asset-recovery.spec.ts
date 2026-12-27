import { expect as baseExpect, test as base, type Page } from '@playwright/test';
import { type BadDeploy, chunkOf, initialFile, startBadDeploy } from './bad-deploy';

/**
 * Un archivo del sitio que llega como HTML (un despliegue a medias, 25/12/2026): el script de
 * `index.html` lo vuelve a pedir sin caché y recarga una sola vez; si sigue mal, avisa y no entra
 * en bucle. Con el servidor de `bad-deploy.ts` y la caché del navegador encendida: por eso no usa
 * `fixtures.ts`, que corta peticiones con `page.route`.
 */
const test = base.extend<{ site: BadDeploy }>({
  site: async ({}, use) => {
    const site = await startBadDeploy();
    await use(site);
    await site.close();
  },
});

// Firefox, con varios a la vez, tarda a veces de 8 a 15 s en una recarga cualquiera (también sin
// fallos y en el sitio anterior; medido el 25/12/2026). Más margen para las esperas.
const expect = baseExpect.configure({ timeout: 20_000 });
test.describe.configure({ timeout: 90_000 });

const MARK = 'mimi-docs-recovery';
const mark = (page: Page) => page.evaluate((key) => sessionStorage.getItem(key), MARK);
const notice = (page: Page) => page.locator('#mimi-recovery');
const ALWAYS = Number.POSITIVE_INFINITY;

/** La hoja global llegó y tiene reglas (sin ella queda solo el CSS que va dentro del HTML). */
const hasStyles = (page: Page) =>
  page.evaluate(() =>
    [...document.styleSheets].some(
      (sheet) => /\/styles-[^/]+\.css$/.test(sheet.href ?? '') && sheet.cssRules.length > 0,
    ),
  );

test.describe('un archivo que la primera vez llega como HTML', () => {
  test('la hoja de estilos: una recarga y la página queda bien', async ({ page, site }) => {
    site.break(initialFile('styles', 'css'), 1);
    await page.goto(`${site.origin}/`, { waitUntil: 'commit' });
    await expect.poll(() => site.loads()).toBe(2);
    await expect(page.locator('h1')).toBeVisible();
    await expect.poll(() => hasStyles(page)).toBe(true);
    // Arrancó bien: la marca se borra y un fallo posterior vuelve a tener su recarga.
    await expect.poll(() => mark(page)).toBeNull();
    await expect(notice(page)).toHaveCount(0);
    expect(site.loads()).toBe(2);
  });

  test('main: una recarga y la página queda bien', async ({ page, site }) => {
    site.break(initialFile('main', 'js'), 1);
    await page.goto(`${site.origin}/`, { waitUntil: 'commit' });
    await expect(page.locator('h1')).toBeVisible();
    await expect.poll(() => mark(page)).toBeNull();
    await expect(notice(page)).toHaveCount(0);
    expect(site.loads()).toBe(2);
  });

  // Con la página a medias, la hoja falla antes de que se lea el script `main`: así falló a veces en
  // la CI (26/12/2026), con la recarga gastada y `main` todavía mal.
  for (const [how, wait] of [
    ['', 0],
    [', con la página llegando en dos partes', 600],
  ] as const)
    test(`main y la hoja, ya guardados mal por un año: una recarga los corrige${how}`, async ({
      browserName,
      page,
      site,
    }) => {
      test.skip(
        browserName === 'webkit',
        'El WebKit de Playwright no guarda el fetch de otra página.',
      );
      site.slowTail(wait);
      const files = [initialFile('main', 'js'), initialFile('styles', 'css')];
      for (const file of files) site.break(file, 1);
      // Una visita anterior: el navegador guarda las dos respuestas malas.
      await page.goto(`${site.origin}/favicon.svg`);
      const types = await page.evaluate(
        (urls) =>
          Promise.all(
            urls.map((url) =>
              fetch(`/${url}`).then(async (response) => {
                await response.text();
                return response.headers.get('content-type');
              }),
            ),
          ),
        files,
      );
      expect(types.every((type) => type?.startsWith('text/html'))).toBe(true);

      const before = site.loads();
      await page.goto(`${site.origin}/`, { waitUntil: 'commit' });
      await expect(page.locator('h1')).toBeVisible();
      await expect.poll(() => hasStyles(page)).toBe(true);
      await expect.poll(() => mark(page)).toBeNull();
      await expect(notice(page)).toHaveCount(0);
      expect(site.loads() - before).toBe(2);
    });

  test('components.css, que se pide después: una recarga', async ({ page, site }) => {
    site.break('components.css', 1);
    await page.goto(`${site.origin}/docs/components/button`, { waitUntil: 'commit' });
    await expect.poll(() => site.loads()).toBe(2);
    await expect(page.locator('h1')).toBeVisible();
    await expect(notice(page)).toHaveCount(0);
    expect(site.loads()).toBe(2);
  });

  test('el chunk de la ruta que se abre: una recarga', async ({ page, site }) => {
    site.break(chunkOf('app-not-found-page'), 1);
    await page.goto(`${site.origin}/no-existe`, { waitUntil: 'commit' });
    await expect(page.locator('h1')).toHaveText('Esta página no existe');
    await expect.poll(() => mark(page)).toBeNull();
    expect(site.loads()).toBe(2);
  });

  test('el chunk de la ruta de un enlace: una carga, ya en la página pedida', async ({
    browserName,
    page,
    site,
  }) => {
    site.break(chunkOf('app-docs-layout'), 1);
    await page.goto(`${site.origin}/en`);
    const link = page.locator('main a[href^="/en/docs"]').first();
    const href = await link.getAttribute('href');
    await link.click();
    await expect(page.locator('app-docs-layout h1')).toBeVisible();
    expect(new URL(page.url()).pathname).toBe(href);
    await expect(notice(page)).toHaveCount(0);
    // Al señalar el enlace se precarga su página, y ese fallo no cuenta. Al hacer clic, Chromium
    // reutiliza la respuesta mala; Firefox vuelve a pedir el archivo y no necesita recargar.
    if (browserName === 'chromium') expect(site.loads()).toBe(2);
    else expect(site.loads()).toBeLessThanOrEqual(2);
  });

  test('el chunk de un bloque @defer: una recarga', async ({ page, site }) => {
    site.break(chunkOf('app-home-block-thumb'), 1);
    await page.goto(`${site.origin}/`);
    const block = page.locator('a[href^="/docs/blocks/"]:has(> span.block)').first();
    await block.scrollIntoViewIfNeeded();
    await expect.poll(() => site.loads()).toBe(2);
    await expect(page.locator('h1')).toBeVisible();
    await block.scrollIntoViewIfNeeded();
    await expect(block.locator('app-home-block-thumb svg')).toBeVisible();
    await expect(notice(page)).toHaveCount(0);
    expect(site.loads()).toBe(2);
  });
});

test.describe('un archivo que siempre llega como HTML: sin bucle y con aviso', () => {
  const cases: [name: string, file: () => string][] = [
    ['main', () => initialFile('main', 'js')],
    ['la hoja de estilos', () => initialFile('styles', 'css')],
    ['el chunk de una ruta', () => chunkOf('app-home-page')],
    // La app arranca bien y falla después: el caso que haría un bucle si el arranque borrara la marca.
    ['el chunk de un bloque @defer', () => chunkOf('app-site-header-menus')],
    ['una hoja que se pide después', () => 'components.css'],
  ];
  for (const [name, file] of cases) {
    test(name, async ({ page, site }) => {
      site.break(file(), ALWAYS);
      await page.goto(`${site.origin}/`, { waitUntil: 'commit' });
      await expect(notice(page)).toContainText('No se pudo cargar una parte de la página.');
      await expect(notice(page)).toHaveAttribute('role', 'alert');
      await expect(notice(page).getByRole('button')).toBeInViewport({ ratio: 1 });
      expect(site.loads()).toBe(2);

      // Solo recarga quien lee: una vez por clic, y el aviso vuelve.
      await notice(page).getByRole('button', { name: 'Recargar' }).click();
      await expect.poll(() => site.loads()).toBe(3);
      await expect(notice(page)).toBeVisible();
      expect(site.loads()).toBe(3);

      // Cuando el servidor se arregla, el botón también arregla lo guardado.
      site.break(file(), 0);
      await notice(page).getByRole('button', { name: 'Recargar' }).click();
      await expect.poll(() => site.loads()).toBe(4);
      await expect(page.locator('h1')).toBeVisible();
      await expect.poll(() => hasStyles(page)).toBe(true);
      await expect(notice(page)).toHaveCount(0);
    });
  }

  test('en inglés, el aviso en inglés', async ({ page, site }) => {
    site.break(initialFile('main', 'js'), ALWAYS);
    await page.goto(`${site.origin}/en/docs`, { waitUntil: 'commit' });
    await expect(notice(page)).toContainText('Part of the page could not load.');
    await expect(notice(page).getByRole('button', { name: 'Reload' })).toBeVisible();
    expect(site.loads()).toBe(2);
  });

  test('sin sessionStorage no hay marca: avisa sin recargar', async ({ page, site }) => {
    await page.addInitScript(() => {
      Object.defineProperty(window, 'sessionStorage', {
        get: () => {
          throw new Error('bloqueado');
        },
      });
    });
    site.break(initialFile('main', 'js'), ALWAYS);
    await page.goto(`${site.origin}/`, { waitUntil: 'commit' });
    await expect(notice(page)).toBeVisible();
    expect(site.loads()).toBe(1);
  });
});

test.describe('cuándo no actúa', () => {
  test('sin conexión: ni recarga ni aviso', async ({ page, site, context }) => {
    await page.goto(`${site.origin}/`);
    await expect(page.locator('h1')).toBeVisible();
    await context.setOffline(true);
    const failed = page.evaluate(
      () =>
        new Promise<void>((resolve) =>
          addEventListener('error', () => setTimeout(resolve), { capture: true, once: true }),
        ),
    );
    await page.evaluate(() => {
      const script = document.createElement('script');
      script.src = '/chunk-no-existe.js';
      document.head.append(script);
    });
    await failed;
    expect(await mark(page)).toBeNull();
    await expect(notice(page)).toHaveCount(0);
    expect(site.loads()).toBe(1);
  });

  test('con archivos de otro dominio o que no son JS ni CSS', async ({ page, site }) => {
    await page.goto(`${site.origin}/`);
    await expect(page.locator('h1')).toBeVisible();
    const before = site.requests(initialFile('main', 'js'));
    await page.evaluate(async () => {
      const fail = (tag: 'script' | 'img', src: string) =>
        new Promise((resolve) => {
          const element = document.createElement(tag);
          element.onerror = () => setTimeout(resolve);
          element.src = src;
          document.head.append(element);
        });
      // El puerto 9 no contesta: es otro origen y falla enseguida, sin salir a internet.
      await fail('script', 'http://127.0.0.1:9/otro.js');
      await fail('img', '/no-es-una-imagen');
      await import(/* @vite-ignore */ 'http://127.0.0.1:9/otro.js' as string).catch(
        (error) => void Promise.reject(error),
      );
      await new Promise((resolve) => setTimeout(resolve));
    });
    expect(await mark(page)).toBeNull();
    await expect(notice(page)).toHaveCount(0);
    expect(site.loads()).toBe(1);
    expect(site.requests(initialFile('main', 'js'))).toBe(before);
  });
});
