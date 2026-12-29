import type { Page } from '@playwright/test';
import { NEXT_VERSION } from '../src/app/next-version';
import { describeViolations, runAxe } from './axe';
import { expect, openDoc, test } from './fixtures';

/**
 * El aviso de versión (0.13.0, 28/12/2026), mientras el sitio va por delante de npm. Al publicar,
 * `NEXT_VERSION` queda vacía y estas pruebas comprueban que no quede nada.
 */
const THEMES = ['mimi', 'mono', 'simple', 'nube', 'tinta', 'pop'] as const;

const notice = (page: Page) => page.locator('[data-slot="site-notice"]');
const header = (page: Page) => page.locator('app-site-header header');

/**
 * Apunta cada posición de la cabecera, fotograma a fotograma, desde que tiene sus estilos (la hoja
 * global puede llegar después de la app: antes de ella no hay cabecera fija).
 */
async function watchHeader(page: Page) {
  await page.addInitScript(() => {
    const tops: number[] = [];
    Object.assign(window, { headerTops: tops });
    const look = () => {
      const el = document.querySelector('app-site-header header');
      const top = el?.getBoundingClientRect().top;
      const styled = el && getComputedStyle(el).position === 'sticky';
      if (styled && top !== undefined && tops.at(-1) !== top) tops.push(top);
      requestAnimationFrame(look);
    };
    look();
  });
}
const headerTops = (page: Page) =>
  page.evaluate(() => (window as unknown as { headerTops: number[] }).headerTops);

test('sin próxima versión, ni aviso ni espacio', async ({ page }) => {
  test.skip(
    !!NEXT_VERSION,
    'ahora hay una próxima versión (sin ella: site-notice.spec.ts, en src)',
  );
  await openDoc(page, '/docs/components/button');
  await expect(notice(page)).toHaveCount(0);
  expect((await header(page).boundingBox())!.y).toBe(0);
});

test.describe('con próxima versión', () => {
  test.skip(!NEXT_VERSION, 'NEXT_VERSION está vacía: no hay aviso');

  for (const [path, text, close] of [
    ['/', 'Estás viendo la próxima versión', 'Cerrar el aviso'],
    ['/en/docs/components/button', 'You are viewing the next version', 'Close the notice'],
  ]) {
    test(`sale sin mover la página, se cierra y se recuerda: ${path}`, async ({ page, errors }) => {
      test.slow(); // Abre dos páginas.
      await watchHeader(page);
      await openDoc(page, path);
      await expect(notice(page)).toContainText(text);
      await expect(notice(page)).toContainText(NEXT_VERSION);
      // El botón de Mimi reemplaza al provisional sin cambiar el alto.
      const button = notice(page).locator('button[mimiBtn]');
      await expect(button).toBeVisible();
      const { height } = (await notice(page).boundingBox())!;
      expect(await headerTops(page), 'la cabecera no se mueve').toEqual([height]);

      // Al desplazar la página, el aviso se va y la cabecera se queda.
      await page.evaluate(() => scrollTo(0, 400));
      await expect.poll(async () => (await header(page).boundingBox())!.y).toBe(0);
      await page.evaluate(() => scrollTo(0, 0));

      await expect(button).toHaveAttribute('aria-label', close);
      await button.click();
      await expect(notice(page)).toHaveCount(0);
      expect((await header(page).boundingBox())!.y, 'sin espacio').toBe(0);
      await expect(header(page).locator('a').first()).toBeFocused();

      // En otra página y al recargar, sigue cerrado y no llega a pintarse.
      await openDoc(page, '/docs/components/input');
      await expect(notice(page)).toHaveCount(0);
      expect(await headerTops(page)).toEqual([0]);
      expect(errors).toEqual([]);
    });
  }

  test('las vistas previas de los Blocks no lo llevan', async ({ page }) => {
    await page.goto('/preview/blocks/login-01');
    await expect(page.locator('h1, h2').first()).toBeVisible({ timeout: 20_000 });
    await expect(notice(page)).toHaveCount(0);
  });

  test('el editor de temas sigue llenando la pantalla, sin desplazar la página', async ({
    page,
  }, info) => {
    test.skip(['android', 'iphone'].includes(info.project.name), 'desde 1024 px');
    await openDoc(page, '/docs/theme/editor');
    await expect(notice(page)).toBeVisible();
    const extra = () =>
      page.evaluate(
        () => document.documentElement.scrollHeight - document.documentElement.clientHeight,
      );
    await expect.poll(extra).toBeLessThanOrEqual(0);
  });

  for (const theme of THEMES) {
    for (const scheme of ['light', 'dark'] as const) {
      test(`${theme} (${scheme}), a 390 px: dos líneas como máximo, sin tapar nada y con contraste`, async ({
        page,
        browserName,
      }, info) => {
        // Los seis temas, en Chromium; en el iPhone, el de fábrica (su trabajo de la CI va justo).
        const iphone = info.project.name === 'iphone' && theme === 'mimi' && scheme === 'light';
        test.skip(info.project.name !== 'chromium' && !iphone, 'el ancho se pone aquí');
        test.slow(); // Abre dos páginas.
        await page.setViewportSize({ width: 390, height: 844 });
        await page.addInitScript(
          ([id, mode]) => {
            localStorage.setItem('mimi-docs-preset', id);
            localStorage.setItem('mimi-docs-theme', mode);
          },
          [theme, scheme],
        );
        for (const path of ['/docs/components/separator', '/en/docs/components/separator']) {
          await openDoc(page, path, scheme);
          if (theme !== 'mimi') {
            await expect(
              page.locator(`style#mimi-docs-preset[data-theme="${theme}"]`),
            ).toBeAttached();
          }
          const lines = await notice(page)
            .locator('p')
            .evaluate((p) => {
              const range = document.createRange();
              range.selectNodeContents(p);
              return new Set([...range.getClientRects()].map((r) => Math.round(r.top))).size;
            });
          expect(lines, path).toBeLessThanOrEqual(2);
          const box = (await notice(page).boundingBox())!;
          expect(Math.abs(box.y + box.height - (await header(page).boundingBox())!.y)).toBeLessThan(
            1,
          );
          const close = (await notice(page).locator('button').boundingBox())!;
          expect(Math.min(close.width, close.height)).toBeGreaterThanOrEqual(44);
          expect(close.x + close.width).toBeLessThanOrEqual(390);
        }
        // El menú se abre con el aviso a la vista.
        await page.getByRole('button', { name: 'Open menu' }).click();
        await expect(page.getByRole('dialog')).toBeVisible();
        await page.keyboard.press('Escape');
        await expect(page.getByRole('dialog')).toHaveCount(0);
        if (browserName !== 'chromium') return;
        const violations = await runAxe(page);
        expect(violations, describeViolations(violations)).toEqual([]);
      });
    }
  }
});
