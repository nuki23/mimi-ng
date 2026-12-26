import type { Page } from '@playwright/test';
import { describeViolations, runAxe } from './axe';
import { expect, openDoc, test } from './fixtures';

/** Lo que quedó pendiente en la 0.11.1 (revisión de accesibilidad); cada prueba fallaba con ella. */

test('Toolbar: el foco de un botón deshabilitado no se atenúa; el ícono, sí', async ({ page }) => {
  await openDoc(page, '/docs/components/toolbar');
  const locked = page.locator('app-toolbar-vertical-example [mimiToolbarItem][aria-disabled]');
  const opacity = () =>
    locked.evaluate((el) =>
      [el, el.querySelector('svg')!].map((node) => getComputedStyle(node).opacity),
    );
  await locked.scrollIntoViewIfNeeded();
  expect(await opacity()).toEqual(['0.5', '1']);
  await page.locator('app-toolbar-vertical-example [mimiToolbarItem][tabindex="0"]').focus();
  // Con las flechas: también se llega a los deshabilitados.
  for (let i = 0; i < 12; i++) {
    await page.keyboard.press('ArrowDown');
    if (await locked.evaluate((el) => el === document.activeElement)) break;
  }
  await expect(locked).toBeFocused();
  await expect.poll(opacity).toEqual(['1', '0.5']);
});

test('Image Preview: el foco de una flecha que ya no avanza no se atenúa', async ({ page }) => {
  await openDoc(page, '/docs/components/image-preview');
  await page.locator('article mimi-image-preview button').first().click();
  const off = page.getByRole('dialog').locator('button[aria-disabled="true"]').first();
  await expect(off).toBeVisible();
  await page.keyboard.press('Tab');
  await off.focus();
  await expect
    .poll(() =>
      off.evaluate((el) =>
        [el, el.querySelector('svg')!].map((node) => getComputedStyle(node).opacity),
      ),
    )
    .toEqual(['1', '0.5']);
});

for (const scheme of ['light', 'dark'] as const) {
  test(`File Upload: la ayuda se lee con un archivo encima (${scheme})`, async ({
    page,
    browserName,
  }) => {
    test.skip(browserName !== 'chromium', 'axe corre en chromium y android');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await openDoc(page, '/docs/components/file-upload', scheme);
    const zone = page
      .locator('main mimi-file-upload > button')
      .filter({ has: page.locator('[data-slot="hint"]') })
      .first();
    await zone.scrollIntoViewIfNeeded();
    await zone.evaluate((el) => {
      const data = new DataTransfer();
      data.items.add(new File(['x'], 'foto.png', { type: 'image/png' }));
      const init = { bubbles: true, cancelable: true, dataTransfer: data };
      el.dispatchEvent(new DragEvent('dragenter', init));
    });
    await expect(zone).toHaveAttribute('data-state', 'over');
    await page.waitForTimeout(400);
    // Medido aquí: axe no puede con la zona (su borde de luz es un `::before` encima).
    const ratio = await zone.evaluate((el) => {
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = 1;
      const context = canvas.getContext('2d', { willReadFrequently: true })!;
      const luminance = (...layers: string[]) => {
        for (const color of layers) {
          context.fillStyle = color;
          context.fillRect(0, 0, 1, 1);
        }
        const [r, g, b] = [...context.getImageData(0, 0, 1, 1).data].map((value) => {
          const c = value / 255;
          return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
        });
        return 0.2126 * r + 0.7152 * g + 0.0722 * b;
      };
      const card = getComputedStyle(el.closest('[data-slot="example"]')!).backgroundColor;
      const back = luminance(card, getComputedStyle(el).backgroundColor);
      const text = luminance(getComputedStyle(el.querySelector('[data-slot="hint"]')!).color);
      return (Math.max(back, text) + 0.05) / (Math.min(back, text) + 0.05);
    });
    expect(ratio).toBeGreaterThanOrEqual(4.5);
  });
}

test('Toolbar sm: el contador no tapa el ícono', async ({ page }) => {
  await openDoc(page, '/docs/components/toolbar');
  const bar = page.locator('app-toolbar-tooltips-example mimi-toolbar');
  for (const size of ['sm', 'md', 'lg']) {
    await bar.evaluate((el, s) => el.setAttribute('data-size', s), size);
    const covered = await bar.locator('[mimiToolbarItem="mentions"]').evaluate((el) => {
      const icon = el.querySelector('svg')!.getBoundingClientRect();
      const count = el.querySelector('[mimiToolbarCount]')!.getBoundingClientRect();
      const width = Math.min(icon.right, count.right) - Math.max(icon.left, count.left);
      const height = Math.min(icon.bottom, count.bottom) - Math.max(icon.top, count.top);
      return (Math.max(0, width) * Math.max(0, height)) / (icon.width * icon.height);
    });
    expect(covered, size).toBeLessThan(0.2);
  }
});

/** Lo que se sale de la pantalla y no se alcanza: ni la página ni su caja se desplazan. */
const cut = (page: Page) =>
  page.evaluate(() => {
    const boxes = [
      '[data-slot="page-head"] :is(h1, button, a)',
      '[data-slot="example-demo"] > *',
      '[data-slot="example-demo"] > * > *',
      '[data-slot="guide-example-preview"] > *',
      '[data-slot="guide-example-preview"] > * > *',
      'main code:not(pre code)',
    ];
    const scrolls = (el: Element | null): boolean =>
      !!el &&
      (/auto|scroll/.test(getComputedStyle(el).overflowX) ? true : scrolls(el.parentElement));
    return [...document.querySelectorAll<HTMLElement>(boxes.join())]
      .filter((el) => el.offsetWidth > 1 && el.getBoundingClientRect().right > innerWidth + 1)
      .filter((el) => !scrolls(el.closest('main') === el ? null : el.parentElement))
      .map((el) => `${el.tagName.toLowerCase()}: ${el.textContent!.trim().slice(0, 40)}`);
  });

test.describe('a 360 px con la letra al 200 %', () => {
  test.use({ viewport: { width: 360, height: 780 } });

  for (const path of [
    '/docs/installation',
    '/docs/theme',
    '/docs/forms',
    '/docs/components/input',
    '/docs/components/toolbar',
    '/docs/components/command',
    '/docs/components/image-preview',
    '/docs/blocks/login-01',
  ]) {
    test(`nada se corta: ${path}`, async ({ page }) => {
      // Antes de que arranque la app, como cuando la letra es la del navegador.
      await page.addInitScript(() =>
        document.addEventListener(
          'readystatechange',
          () => (document.documentElement.style.fontSize = '200%'),
          { once: true },
        ),
      );
      await openDoc(page, path);
      await expect(page.locator('[data-slot="copy-markdown"]')).toBeVisible();
      expect(await cut(page)).toEqual([]);
    });
  }
});
