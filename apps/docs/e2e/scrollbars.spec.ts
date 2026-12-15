import type { Locator } from '@playwright/test';
import { expect, openDoc, test } from './fixtures';

/**
 * Barras de scroll (M.40, revisión del usuario del 14/12/2026): en Chrome de Windows, Scroll Area
 * mostraba las flechas de la barra estándar. Desde Chrome 121, `scrollbar-width` o
 * `scrollbar-color` apagan `::-webkit-scrollbar`; ahora las propiedades estándar van solo donde no
 * existe `::-webkit-scrollbar` (Firefox) y en Chromium manda `::-webkit-scrollbar`, sin botones.
 *
 * Las flechas no se pueden medir en un navegador sin pantalla (Playwright oculta las barras), así
 * que se comprueba lo que las decide: los estilos calculados y la regla que aplica al elemento.
 */
test.beforeEach(({}, testInfo) => {
  test.skip(
    !['chromium', 'firefox'].includes(testInfo.project.name),
    'estilos de la barra: Chromium (::-webkit-scrollbar) y Firefox (la estándar)',
  );
});

/** Las reglas con `::-webkit-scrollbar…` que aplican al elemento: su propiedad y su valor. */
async function webkitRules(area: Locator, pseudo: string, property: string): Promise<string[]> {
  return area.evaluate(
    (el, [pseudo, property]) => {
      const found: string[] = [];
      const visit = (rules: CSSRuleList) => {
        for (const rule of Array.from(rules)) {
          if (rule instanceof CSSStyleRule) {
            for (const selector of rule.selectorText.split(',')) {
              if (!selector.trim().endsWith(pseudo)) continue;
              const base = selector.trim().slice(0, -pseudo.length) || '*';
              let matches = false;
              try {
                matches = el.matches(base);
              } catch {
                matches = false;
              }
              const value = rule.style.getPropertyValue(property);
              if (matches && value) found.push(value.trim());
            }
          }
          if ('cssRules' in rule && (rule as CSSGroupingRule).cssRules)
            visit((rule as CSSGroupingRule).cssRules);
        }
      };
      for (const sheet of Array.from(document.styleSheets)) {
        try {
          visit(sheet.cssRules);
        } catch {
          // Hojas de otro origen: no se leen.
        }
      }
      return found;
    },
    [pseudo, property] as const,
  );
}

test('Time Picker en la hoja del teléfono (M.41): columnas anchas, la elegida a lo ancho y sin barra', async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== 'chromium', 'medidas a 390 px, en Chromium');
  await page.setViewportSize({ width: 390, height: 844 });
  await openDoc(page, '/docs/components/time-picker');
  await page.getByRole('button', { name: /Alarma \(lg\)/ }).click();
  const columns = page.locator('[role="listbox"][data-part]');
  await expect(columns).toHaveCount(2);
  for (const column of await columns.all()) {
    const m = await column.evaluate((el) => ({
      width: el.getBoundingClientRect().width,
      bar: getComputedStyle(el).getPropertyValue('scrollbar-width'),
      selected: el.querySelector('[aria-selected="true"]')!.getBoundingClientRect().width,
      inner: el.clientWidth,
    }));
    // Antes, 56 px y apretadas en el centro; ahora reparten la hoja hasta 7rem (112 px).
    expect(m.width).toBeGreaterThanOrEqual(100);
    expect(m.width).toBeLessThanOrEqual(112);
    expect(m.bar).toBe('none');
    // La elegida ocupa el ancho de su columna (menos el relleno de 2 px a cada lado).
    expect(m.selected).toBeGreaterThanOrEqual(m.inner - 4);
  }
});

for (const scheme of ['light', 'dark'] as const) {
  test(`Scroll Area: sin flechas en Chromium, la barra fina en Firefox (${scheme})`, async ({
    page,
  }, testInfo) => {
    await openDoc(page, '/docs/components/scroll-area', scheme);
    const area = page.locator('main [data-slot="example-preview"] [data-overflowing]').first();
    await expect(area).toBeVisible();
    const style = await area.evaluate((el) => {
      const s = getComputedStyle(el);
      return {
        width: s.getPropertyValue('scrollbar-width'),
        color: s.getPropertyValue('scrollbar-color'),
        webkit: CSS.supports('selector(::-webkit-scrollbar)'),
      };
    });
    if (testInfo.project.name === 'chromium') {
      expect(style.webkit).toBe(true);
      // Sin las propiedades estándar: Chrome usa ::-webkit-scrollbar (no la barra con flechas).
      expect(style.width).toBe('auto');
      expect(style.color).toBe('auto');
      expect(await webkitRules(area, '::-webkit-scrollbar-button', 'display')).toContain('none');
      expect(await webkitRules(area, '::-webkit-scrollbar', 'width')).toContain(
        'var(--mimi-scrollbar-size,10px)',
      );
      expect(
        (await webkitRules(area, '::-webkit-scrollbar-thumb', 'border-radius')).length,
      ).toBeGreaterThan(0);
    } else {
      // Firefox: sin ::-webkit-scrollbar, la barra estándar. Su `scrollbar-width` no se puede
      // leer aquí (el Firefox sin pantalla de Playwright calcula `none` en todo elemento, también
      // en uno con `scrollbar-width: thin` en línea); `scrollbar-color` sí: el pulgar al 22 %.
      expect(style.webkit).toBe(false);
      expect(style.color).toMatch(/\/ 0\.22\)/);
    }
  });
}
