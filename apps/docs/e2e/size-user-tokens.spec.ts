import { expect, openDoc, test } from './fixtures';

/**
 * M.34 y los tokens del usuario (revisor de la tanda de calidad, 10/12/2026).
 *
 * 1. Un tema que fija `--mimi-badge-font-size`, `--mimi-toggle-group-font-size` o
 *    `--mimi-input-font-size` (Textarea) lo ve en los tres tamaños, como en la 0.9.2: la escala de
 *    `sm` solo baja el valor por defecto (H1).
 * 2. Los campos que pasaron de `text-sm` a `--mimi-field-text` conservan en md y lg el alto de
 *    línea de `text-sm` (20 px), no el que heredan (H3).
 *
 * Se clona el elemento real de cada página dentro de un `[data-size]` y se leen sus estilos
 * calculados.
 */
test.beforeEach(({}, testInfo) => {
  test.skip(testInfo.project.name !== 'chromium', 'estilos calculados, en Chromium');
});

const SIZES = ['sm', 'md', 'lg'] as const;

/**
 * El estilo calculado `prop` del primer `selector` de la página, con `data-size` puesto en el
 * propio elemento (la escala declara sus variables en `[data-size]`, que también valen para él).
 * Sin clonar: el CSS de algunos componentes es de su página y un clon fuera de ella lo pierde.
 */
async function inEachSize(
  page: import('@playwright/test').Page,
  selector: string,
  prop: 'fontSize' | 'lineHeight',
) {
  return page.evaluate(
    ([selector, prop, sizes]) => {
      const el = document.querySelector(`main ${selector}`);
      if (!el) return null;
      const before = el.getAttribute('data-size');
      const values = (sizes as string[]).map((size) => {
        el.setAttribute('data-size', size);
        return getComputedStyle(el)[prop as 'fontSize'];
      });
      if (before === null) el.removeAttribute('data-size');
      else el.setAttribute('data-size', before);
      return values;
    },
    [selector, prop, [...SIZES]] as const,
  );
}

const USER_TOKENS = [
  ['/docs/components/badge', '[class*="badge-font-size"]', '--mimi-badge-font-size'],
  [
    '/docs/components/toggle-group',
    '[class*="toggle-group-font-size"]',
    '--mimi-toggle-group-font-size',
  ],
  [
    '/docs/components/textarea',
    'textarea[class*="mimi-input-font-size"]',
    '--mimi-input-font-size',
  ],
] as const;

for (const [path, selector, token] of USER_TOKENS) {
  test(`${token} del tema gana en sm, md y lg (${path})`, async ({ page }) => {
    await openDoc(page, path);
    await page.addStyleTag({ content: `:root { ${token}: 20px; }` });
    expect(await inEachSize(page, selector, 'fontSize')).toEqual(['20px', '20px', '20px']);
  });
}

const FIELDS = [
  'select',
  'combobox',
  'number-input',
  'input-mask',
  'tags-input',
  'date-picker',
  'color-picker',
];

for (const name of FIELDS) {
  test(`${name}: letra de 14,5 px en md y 16 px en lg, con alto de línea de 20 px`, async ({
    page,
  }) => {
    await openDoc(page, `/docs/components/${name}`);
    const selector = '[class*="mimi-field-text"]';
    const [, ...mdLg] = (await inEachSize(page, selector, 'fontSize')) ?? [];
    expect(mdLg).toEqual(['14.5px', '16px']);
    const [, ...lineHeights] = (await inEachSize(page, selector, 'lineHeight')) ?? [];
    expect(lineHeights).toEqual(['20px', '20px']);
  });
}
