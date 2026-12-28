import type { Page } from '@playwright/test';
import { expect, navPaths, openDoc, test } from './fixtures';
import { openRows, SIZES } from './size-rows';

/**
 * Con el dedo (0.13.0, protección 4), en los ejemplos de todas las páginas y en los paneles que
 * abren:
 *
 * - ningún campo donde se escribe mide menos de 16 px: con menos, Safari acerca la página al tocarlo;
 * - todo lo que ocupa la pantalla tiene algo que se toca, de 44 px, y lo cierra: en un teléfono no
 *   hay Escape, y sin fondo a la vista tampoco se puede tocar fuera.
 */
test.skip(({ isMobile }) => !isMobile, 'solo en los teléfonos');

const EXAMPLES = 'main [data-slot="example"], main [data-slot="example-preview"]';
/** Lo que puede abrir un panel: cualquier botón de un ejemplo y los campos de lista. */
const TRIGGERS = EXAMPLES.split(', ')
  .flatMap((root) => [
    `${root} button:not(:disabled):not([aria-disabled="true"])`,
    `${root} [role="combobox"]:not(:disabled):not([aria-disabled="true"])`,
  ])
  .join(', ');

/** Los campos de texto a la vista con menos de 16 px. */
function smallFields(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const NOT_TEXT = /^(hidden|file|checkbox|radio|range|color|button|submit|reset|image)$/;
    const fields = document.querySelectorAll<HTMLElement>(
      'input, textarea, select, [contenteditable]:not([contenteditable="false"])',
    );
    return Array.from(fields).flatMap((el) => {
      if (el instanceof HTMLInputElement && NOT_TEXT.test(el.type)) return [];
      if (!el.checkVisibility({ visibilityProperty: true })) return [];
      const size = parseFloat(getComputedStyle(el).fontSize);
      // WebKit devuelve 15,9999 en algunos cálculos.
      if (size > 15.99) return [];
      const owner = el.closest('[data-size]')?.tagName.toLowerCase() ?? '';
      const name = el.getAttribute('aria-label') ?? el.getAttribute('placeholder') ?? el.id;
      return [`${owner} ${el.tagName.toLowerCase()} «${name}»: ${size}px`];
    });
  });
}

/** Marca lo que tapa la pantalla entera (sin contar el fondo) y devuelve qué es, o `null`. */
function markFullscreen(page: Page): Promise<string | null> {
  return page.evaluate(() => {
    document.querySelector('[data-test-full]')?.removeAttribute('data-test-full');
    const panes = document.querySelectorAll<HTMLElement>(
      '.cdk-overlay-container .cdk-overlay-pane, .cdk-overlay-pane *, mimi-sheet-frame, dialog[open]',
    );
    for (const el of panes) {
      const box = el.getBoundingClientRect();
      const covers =
        box.left <= 0 && box.top <= 0 && box.right >= innerWidth && box.bottom >= innerHeight;
      if (!covers || !el.checkVisibility({ visibilityProperty: true })) continue;
      if (getComputedStyle(el).pointerEvents === 'none') continue;
      // La carga bloquea a propósito y se va sola: cerrarla a mano no tendría sentido.
      if (el.closest('mimi-loading-overlay') || el.querySelector('mimi-loading-overlay')) continue;
      el.setAttribute('data-test-full', '');
      const named = el.closest('[role="dialog"]') ?? el.querySelector('[role="dialog"]') ?? el;
      return named.getAttribute('aria-label') ?? el.tagName.toLowerCase();
    }
    return null;
  });
}

/** Con cada tema, todos los controles en `sm`, `md` y `lg` (/preview/sizes, «own»). */
for (const theme of ['mimi', 'mono', 'simple', 'nube', 'tinta', 'pop']) {
  test(`${theme}: 16 px en los tres tamaños, y los disparadores igual que Input`, async ({
    page,
  }) => {
    await page.addInitScript((id) => localStorage.setItem('mimi-docs-preset', id), theme);
    await openRows(page, 'own');
    if (theme !== 'mimi')
      await expect(page.locator(`style#mimi-docs-preset[data-theme="${theme}"]`)).toBeAttached();
    expect(await smallFields(page)).toEqual([]);
    for (const size of SIZES) {
      const sizes = await page.locator(`[data-row="${size}"]`).evaluate((row) => {
        const px = (el: Element) => Math.round(parseFloat(getComputedStyle(el).fontSize) * 10) / 10;
        return {
          input: px(row.querySelector('input[mimiInput]')!),
          triggers: [...row.querySelectorAll('[class*="mimi-field-text"]')].map(px),
        };
      });
      expect(sizes.triggers.length, `${size}: hay disparadores`).toBeGreaterThan(3);
      expect([...new Set(sizes.triggers)], `${size}: la letra de Input`).toEqual([sizes.input]);
    }
  });
}

test('un tamaño propio mayor de 16 px se conserva', async ({ page }) => {
  await openDoc(page, '/docs/components/input');
  await page.addStyleTag({ content: ':root { --mimi-input-font-size: 20px; }' });
  await expect(page.locator('main input[mimiInput]').first()).toHaveCSS('font-size', '20px');
});

const anyPanel = (page: Page) =>
  page.evaluate(() =>
    Array.from(document.querySelectorAll('.cdk-overlay-pane')).some((el) => !!el.childElementCount),
  );

/**
 * Android abre todo en todas las páginas. En el iPhone, solo donde un panel lleva un campo o llena la
 * pantalla: el CSS es el mismo, WebKit tarda el doble y el trabajo de la CI no pasa de 30 minutos.
 */
const IPHONE_OPENS =
  /\/(color-picker|combobox|command|confirm|data-table|date-picker|date-range|dialog|image-preview|select|sheet|time-picker)$/;

for (const path of navPaths()) {
  test(`campos de 16 px y todo se cierra tocando: ${path}`, async ({ page }, info) => {
    test.setTimeout(120_000);
    await openDoc(page, path);
    const problems = new Set(await smallFields(page));

    const triggers = page.locator(TRIGGERS);
    const opens = info.project.name !== 'iphone' || IPHONE_OPENS.test(path);
    for (let i = 0; opens && i < (await triggers.count()); i++) {
      const trigger = triggers.nth(i);
      if (!(await trigger.isVisible())) continue;
      // Lo que otra cosa tapa no se puede tocar: no es un disparador en este momento.
      const tapped = await trigger.tap({ timeout: 1500 }).then(
        () => true,
        () => false,
      );
      if (!tapped) continue;
      if (new URL(page.url()).pathname !== path) {
        await openDoc(page, path);
        continue;
      }
      await page.evaluate(
        () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
      );
      if (!(await anyPanel(page))) continue;
      for (const field of await smallFields(page)) problems.add(field);

      const full = await markFullscreen(page);
      if (full) {
        const close = page
          .locator('[data-test-full]')
          .locator('button[data-slot="close"]')
          .or(page.locator('[data-test-full] ~ button[data-slot="close"]'))
          .filter({ visible: true })
          .first();
        if (!(await close.count())) {
          problems.add(`«${full}» ocupa la pantalla y no tiene botón de cerrar`);
        } else {
          const size = await close.evaluate((el) => {
            const own = el.getBoundingClientRect();
            const after = getComputedStyle(el, '::after');
            const side = (value: string) => (after.content === 'none' ? 0 : parseFloat(value) || 0);
            return Math.min(
              Math.max(own.width, side(after.width)),
              Math.max(own.height, side(after.height)),
            );
          });
          if (size < 43.9) problems.add(`el cierre de «${full}» mide ${size}px`);
          expect(await close.getAttribute('aria-label'), 'el cierre tiene nombre').toBeTruthy();
          await close.tap();
          await expect(page.locator('[data-test-full]')).toHaveCount(0);
          continue;
        }
      }
      // Se cierra para seguir con el siguiente disparador; si algo se queda, se recarga la página.
      for (let n = 0; n < 3 && (await anyPanel(page)); n++) {
        await page.keyboard.press('Escape');
        await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(resolve)));
      }
      if (await page.locator('.cdk-overlay-backdrop').count()) await openDoc(page, path);
    }
    expect([...problems]).toEqual([]);
  });
}
