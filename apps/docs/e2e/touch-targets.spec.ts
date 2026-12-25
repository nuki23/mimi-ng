import { expect, openDoc, test } from './fixtures';
import { openRows, piece, SIZES } from './size-rows';

/**
 * Parte B, punto 7 (M.31): con el dedo, los controles principales tienen un área táctil de 44 px
 * como mínimo, sin cambiar su aspecto. Los `md` (Button, Input…) miden 44 px con puntero grueso
 * (`--mimi-control-height`), y los pequeños llevan `mimi-touch` (un `::after` de 44 × 44). Se mide
 * el elemento o su `::after`, lo que sea mayor, en la demo de cada página.
 */
test.describe('con ratón', () => {
  test('nada cambia: Button md sigue en 44 px y el Checkbox sin área extra', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'solo en escritorio');
    await openDoc(page, '/docs/components/checkbox');
    const demo = page.locator('[data-slot="doc-page"] [data-slot="example"]').first();
    const box = demo.locator('[role="checkbox"]').first();
    expect(await box.evaluate((el) => getComputedStyle(el, '::after').content)).toBe('none');
    await openDoc(page, '/docs/components/button');
    const button = page.locator('[data-slot="doc-page"] [data-slot="example"] button').first();
    // Firefox redondea la posición: 43,99997.
    expect((await button.boundingBox())!.height).toBeCloseTo(44, 1);
  });
});

/** `y`: solo crece en alto (`mimi-touch-y`), para no tapar el campo de al lado. */
const CASES: { page: string; selector: string; axis?: 'y' }[] = [
  { page: 'button', selector: 'button[mimiBtn]' },
  { page: 'input', selector: 'input[mimiInput]' },
  { page: 'checkbox', selector: '[role="checkbox"]' },
  { page: 'switch', selector: '[role="switch"]' },
  { page: 'slider', selector: '[role="slider"]' },
  { page: 'pagination', selector: 'mimi-pagination button' },
  { page: 'toggle-group', selector: '[mimiToggleGroupItem]' },
  { page: 'tabs', selector: '[role="tab"]' },
  { page: 'toolbar', selector: '[mimiToolbarItem]' },
  { page: 'number-input', selector: '[data-slot="increment"]', axis: 'y' },
  { page: 'password', selector: '[data-slot="toggle"]' },
  { page: 'tags-input', selector: '[data-slot="remove"], mimi-chip button' },
  // El disparador entero (la caja con borde); el `combobox` de aria va dentro, sin el borde.
  { page: 'select', selector: 'mimi-select [class*="group/select"]' },
  { page: 'sortable-list', selector: '[data-slot="handle"]' },
  { page: 'table', selector: 'th [data-slot="sort"]' },
  { page: 'rating', selector: 'mimi-rating [role="radio"]', axis: 'y' },
];

// M.45: con 44 px de ancho, el área de cada estrella tapaba a la anterior y el toque elegía otra.
test('el área táctil de una estrella no tapa a la anterior: rating', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'solo en los teléfonos');
  await openDoc(page, '/docs/components/rating');
  const group = page.locator('[data-slot="example"] mimi-rating[role="radiogroup"]').first();
  await group.scrollIntoViewIfNeeded();
  const wrong = await group.evaluate((host) =>
    Array.from(host.querySelectorAll('[role="radio"]')).flatMap((star, i) => {
      const r = star.getBoundingClientRect();
      return [0.1, 0.5, 0.9]
        .filter((at) => {
          const hit = document.elementFromPoint(r.left + r.width * at, r.top + r.height / 2);
          return !hit || !star.contains(hit);
        })
        .map((at) => `estrella ${i + 1} al ${at * 100} %`);
    }),
  );
  expect(wrong).toEqual([]);
});

// Revisiones de la 0.11.0: con las piezas de 24 px de `sm`, el área de un botón tapaba al anterior.
test('el área táctil de un botón de Toolbar no tapa a los de al lado, en los tres tamaños', async ({
  page,
  isMobile,
}) => {
  test.skip(!isMobile, 'solo en los teléfonos');
  await openRows(page, 'own');
  for (const size of SIZES) {
    const toolbar = piece(page, size, 'toolbar');
    await toolbar.scrollIntoViewIfNeeded();
    const wrong = await toolbar.evaluate((host) =>
      [...host.querySelectorAll<HTMLElement>('[mimiToolbarItem]')].flatMap((item, i) => {
        const r = item.getBoundingClientRect();
        return [0.02, 0.5, 0.98]
          .filter((at) => {
            const hit = document.elementFromPoint(r.left + r.width * at, r.top + r.height / 2);
            return !hit || !item.contains(hit);
          })
          .map((at) => `botón ${i + 1} al ${at * 100} %`);
      }),
    );
    expect.soft(wrong, size).toEqual([]);
  }
});

test('Input OTP: 44 px de alto para el dedo, en los tres tamaños', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'solo en los teléfonos');
  await openRows(page, 'own');
  for (const size of SIZES) {
    const otp = piece(page, size, 'input-otp');
    await otp.scrollIntoViewIfNeeded();
    const hits = await otp.evaluate((host) => {
      const field = host.querySelector('input')!;
      const r = field.getBoundingClientRect();
      return [-21, 21].map((y) => {
        const [x, middle] = [r.left + r.width / 2, r.top + r.height / 2];
        return document.elementFromPoint(x, middle + y) === field;
      });
    });
    expect.soft(hits, size).toEqual([true, true]);
  }
});

for (const c of CASES) {
  test(`área táctil de 44 px: ${c.page}`, async ({ page, isMobile }) => {
    test.skip(!isMobile, 'solo en los teléfonos');
    await openDoc(page, `/docs/components/${c.page}`);
    // La demo (el primer ejemplo de la página, sin encabezado propio).
    const demo = page.locator('[data-slot="doc-page"] [data-slot="example"]').first();
    const target = demo.locator(c.selector).first();
    await target.scrollIntoViewIfNeeded();
    const size = await target.evaluate((el, axis) => {
      const r = el.getBoundingClientRect();
      let w = r.width;
      let h = r.height;
      const after = getComputedStyle(el, '::after');
      if (after.content !== 'none' && after.position === 'absolute') {
        w = Math.max(w, parseFloat(after.width) || 0);
        h = Math.max(h, parseFloat(after.height) || 0);
      }
      return Math.round(axis === 'y' ? h : Math.min(w, h));
    }, c.axis);
    expect(size).toBeGreaterThanOrEqual(44);
  });
}

// Revisión de accesibilidad (H2 y H3): el área agrandada no capta toques del campo de al lado.
for (const c of [
  { page: 'number-input', button: '[data-slot="increment"]', field: 'input' },
  { page: 'select', button: '[data-slot="clear"]', field: '[role="combobox"]' },
]) {
  test(`el área táctil no tapa el campo: ${c.page}`, async ({ page, isMobile }) => {
    test.skip(!isMobile, 'solo en los teléfonos');
    await openDoc(page, `/docs/components/${c.page}`);
    const button = page.locator(`[data-slot="example"] ${c.button}`).first();
    await button.scrollIntoViewIfNeeded();
    const hit = await button.evaluate((el, field) => {
      const host = el.closest('mimi-number-input, mimi-select')!;
      const input = host.querySelector(field)!;
      const b = el.getBoundingClientRect();
      // Un píxel del campo, pegado al botón (por el lado del campo).
      const x = b.left - 2;
      const y = b.top + b.height / 2;
      const target = document.elementFromPoint(x, y);
      return {
        inField:
          !!target &&
          (target === input || input.contains(target) || !el.contains(target)) &&
          target !== el,
      };
    }, c.field);
    expect(hit.inField).toBe(true);
  });
}
