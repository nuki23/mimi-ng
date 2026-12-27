import type { Locator, Page } from '@playwright/test';
import { expect, openDoc, test } from './fixtures';

/**
 * El estilo Mimi (0.10.0) en el navegador: lo que jsdom no puede medir (altos, luz, foco).
 */
test.beforeEach(({}, testInfo) => {
  test.skip(testInfo.project.name !== 'chromium', 'medidas y estilos calculados, en Chromium');
});

const box = async (locator: Locator) => (await locator.boundingBox())!;

test('Button e Input quedan alineados al píxel: 34, 44 y 50', async ({ page }) => {
  await openDoc(page, '/docs/sizes');
  for (const [size, height] of [
    ['sm', 34],
    ['md', 44],
    ['lg', 50],
  ] as const) {
    const row = page.locator(`[data-test="demo-${size}"]`);
    const button = await box(row.getByRole('button', { name: 'Guardar' }));
    const input = await box(row.getByRole('textbox'));
    expect(button.height, `Button ${size}`).toBe(height);
    expect(input.height, `Input ${size}`).toBe(height);
    expect(button.y, `alineados en ${size}`).toBe(input.y);
  }
});

const radius = async (locator: Locator) =>
  parseFloat(await locator.evaluate((el) => getComputedStyle(el).borderTopLeftRadius));

/** Alto y radio de los campos en cada tamaño; el radio es la mitad del alto. */
const FIELD_SIZES = [
  ['sm', 34, 17],
  ['md', 44, 22],
  ['lg', 50, 25],
] as const;

test('Button, Input y Select: el mismo alto y el mismo radio en sm, md y lg', async ({ page }) => {
  const measured: Record<string, number[]> = {};
  const measure = async (name: string, size: string, el: Locator) => {
    (measured[size] ??= []).push((await box(el)).height, await radius(el));
    expect(Math.round(await radius(el)), `${name} ${size}`).toBe(
      FIELD_SIZES.find(([s]) => s === size)![2],
    );
  };
  await openDoc(page, '/docs/sizes');
  for (const [size] of FIELD_SIZES) {
    const row = page.locator(`[data-test="demo-${size}"]`);
    await measure('Button', size, row.getByRole('button', { name: 'Guardar' }));
    await measure('Input', size, row.getByRole('textbox'));
  }
  await openDoc(page, '/docs/components/select');
  const select = page.locator('main mimi-select .mimi-shape:visible').first();
  for (const [size] of FIELD_SIZES) {
    await select.evaluate((el, s) => el.setAttribute('data-size', s), size);
    await measure('Select', size, select);
  }
  for (const [size, height] of FIELD_SIZES) {
    const [, r] = measured[size];
    expect(measured[size], size).toEqual([height, r, height, r, height, r]);
  }
});

test('los demás campos llevan el radio de su tamaño, aunque crezcan', async ({ page }) => {
  await openDoc(page, '/docs/states');
  const main = page.locator('main');
  for (const [size, , r] of FIELD_SIZES) {
    await main.evaluate((el, s) => el.setAttribute('data-size', s), size);
    for (const field of [
      'textarea',
      '[mimiInputGroup]',
      'mimi-combobox',
      'mimi-tags-input',
      'mimi-number-input',
      'mimi-input-mask',
      'mimi-password',
      'button.mimi-shape',
    ]) {
      // La caja es el anfitrión o está dentro.
      const el = main.locator(`:is(${field}, ${field} *).mimi-shape:visible`).first();
      expect(Math.round(await radius(el)), `${field} ${size}`).toBe(r);
    }
    // El radio sale del tamaño, no del alto real.
    const area = main.locator('textarea:visible').first();
    await area.evaluate((el) => (el.style.height = '200px'));
    expect(Math.round(await radius(area)), `Textarea alto ${size}`).toBe(r);
    // Un botón de dentro: el del campo menos los 4 px de separación y el borde.
    for (const inner of ['mimi-number-input button', 'mimi-password button'])
      expect(
        Math.round(await radius(main.locator(`${inner}:visible`).first())),
        `${inner} ${size}`,
      ).toBe(r - 5);
  }
});

for (const [path, group, piece] of [
  ['toggle-group', 'mimi-toggle-group', 'button'],
  ['tabs', 'mimi-tabs [data-slot="list"][data-variant="pill"]', '[role="tab"]'],
  ['pagination', 'mimi-pagination', 'button'],
]) {
  test(`${path}: el radio de la caja es el de su pieza más 4 px y el borde`, async ({ page }) => {
    await openDoc(page, `/docs/components/${path}`);
    const caja = page.locator(`main ${group}:visible`).first();
    for (const [size, outer] of [
      ['sm', 17],
      ['md', 22],
      ['lg', 25],
    ] as const) {
      await caja.evaluate((el, s) => el.setAttribute('data-size', s), size);
      const item = caja.locator(piece).first();
      const [out, inside] = [await radius(caja), await radius(item)];
      expect(Math.round(out), `${path} ${size}`).toBe(outer);
      expect(out - inside, `la pieza de ${path} en ${size}`).toBeCloseTo(5, 1);
    }
  });
}

test('la píldora de Toggle Group encaja en su caja: 4 px y el borde por lado', async ({ page }) => {
  await openDoc(page, '/docs/components/toggle-group');
  const group = page.locator('main mimi-toggle-group:visible').first();
  const pill = group.locator('[data-slot="indicator"]');
  for (const size of ['sm', 'md', 'lg']) {
    await group.evaluate((el, s) => el.setAttribute('data-size', s), size);
    const [g, p] = [await box(group), await box(pill)];
    expect([p.y - g.y, g.y + g.height - p.y - p.height], size).toEqual([5, 5]);
    expect(await radius(pill), size).toBe(await radius(group.locator('button').first()));
  }
});

test('el radio de un campo sigue al del tema y a su variable propia, que gana', async ({
  page,
}) => {
  await openDoc(page, '/docs/components/input');
  const input = page.locator('main input[mimiInput]:visible').first();
  const set = (name: string, value: string) =>
    input.evaluate((el, [n, v]) => el.parentElement!.style.setProperty(n, v), [name, value]);
  await set('--mimi-radius', '0px');
  expect(await radius(input), 'esquinas rectas').toBe(0);
  await set('--mimi-input-radius', '5px');
  expect(await radius(input), 'la variable propia').toBe(5);
});

test('Input Group mide como Input y sus piezas van a 4 px del borde', async ({ page }) => {
  await openDoc(page, '/docs/components/input-group');
  const groups = page
    .locator('main [data-slot="example"]')
    .filter({ has: page.getByRole('textbox', { name: 'Buscar, tamaño md' }) })
    .locator('[mimiInputGroup]');
  for (const [index, height] of [34, 44, 50].entries()) {
    const group = await box(groups.nth(index));
    const button = await box(groups.nth(index).getByRole('button'));
    expect(group.height).toBe(height);
    // El borde de 1 px y 4 de separación.
    expect(button.height).toBe(height - 10);
    expect(Math.round(group.x + group.width - button.x - button.width)).toBe(5);
    await expect(groups.nth(index).getByRole('textbox')).toHaveCSS('border-top-width', '0px');
  }
  // Un botón con solo un ícono es cuadrado.
  const clear = await box(page.getByRole('button', { name: 'Borrar la ciudad' }));
  expect([clear.width, clear.height]).toEqual([34, 34]);
});

test('los controles de elegir miden 22 px', async ({ page }) => {
  await openDoc(page, '/docs/components/checkbox');
  const checkbox = await box(page.locator('main button[role="checkbox"]').first());
  expect([checkbox.width, checkbox.height]).toEqual([22, 22]);
  await openDoc(page, '/docs/components/switch');
  expect((await box(page.locator('main button[role="switch"]').first())).height).toBe(22);
});

/** Las coordenadas de la luz de un elemento, o `null` si está apagada. */
const light = (locator: Locator) =>
  locator.evaluate((el: HTMLElement) =>
    el.hasAttribute('data-light')
      ? [el.style.getPropertyValue('--mimi-mx'), el.style.getPropertyValue('--mimi-my')]
      : null,
  );

/** Los píxeles de una captura de `clip`, tal como se ven: `at(x, y)` da el color. */
async function pixels(page: Page, clip: { x: number; y: number; width: number; height: number }) {
  const shot = (await page.screenshot({ clip })).toString('base64');
  const { data, width } = await page.evaluate(async (src) => {
    const image = new Image();
    image.src = `data:image/png;base64,${src}`;
    await image.decode();
    const context = new OffscreenCanvas(image.width, image.height).getContext('2d')!;
    context.drawImage(image, 0, 0);
    const { data } = context.getImageData(0, 0, image.width, image.height);
    return { data: Array.from(data), width: image.width };
  }, shot);
  return {
    at: (x: number, y: number) => data.slice((y * width + x) * 4, (y * width + x) * 4 + 3),
  };
}

/** El peor contraste del color del texto con los píxeles de su caja (WCAG). */
async function worstContrast(
  page: Page,
  text: { color: string; x: number; y: number; width: number; height: number },
) {
  const { color, ...clip } = text;
  const shot = (await page.screenshot({ clip })).toString('base64');
  return page.evaluate(
    async ([src, textColor]) => {
      const image = new Image();
      image.src = `data:image/png;base64,${src}`;
      await image.decode();
      const context = new OffscreenCanvas(image.width, image.height).getContext('2d')!;
      const luminance = (d: Uint8ClampedArray, i: number) => {
        const [r, g, b] = [d[i], d[i + 1], d[i + 2]]
          .map((v) => v / 255)
          .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
        return 0.2126 * r + 0.7152 * g + 0.0722 * b;
      };
      context.fillStyle = textColor;
      context.fillRect(0, 0, 1, 1);
      const front = luminance(context.getImageData(0, 0, 1, 1).data, 0);
      context.drawImage(image, 0, 0);
      const { data } = context.getImageData(0, 0, image.width, image.height);
      let worst = Infinity;
      for (let i = 0; i < data.length; i += 4) {
        const [hi, lo] = [luminance(data, i), front].sort((p, q) => q - p);
        worst = Math.min(worst, (hi + 0.05) / (lo + 0.05));
      }
      return worst;
    },
    [shot, color] as const,
  );
}

/** El color del borde a media altura, a la izquierda y a la derecha. */
async function sideColors(page: Page, target: Locator) {
  const b = await box(target);
  const image = await pixels(page, b);
  const middle = Math.floor(b.height / 2);
  return [image.at(0, middle), image.at(Math.floor(b.width) - 1, middle)];
}

async function hover(page: Page, target: Locator) {
  await target.scrollIntoViewIfNeeded();
  const b = await box(target);
  await page.mouse.move(b.x - 6, b.y - 6);
  await page.mouse.move(b.x + 10, b.y + 8);
  await page.mouse.move(b.x + 20, b.y + 12);
}

test('Toggle Group mide 44 px y su píldora solo se mueve al elegir', async ({ page }) => {
  await openDoc(page, '/docs/components/toggle-group');
  const group = page.locator('main mimi-toggle-group').first();
  expect((await box(group)).height).toBe(44);
  const pill = group.locator('[data-slot="indicator"]');
  const items = group.locator('button');
  const before = (await box(pill)).x;
  await items.last().hover();
  await page.waitForTimeout(300);
  expect((await box(pill)).x, 'con el puntero encima no se mueve').toBe(before);
  await items.last().click();
  await expect
    .poll(async () => Math.round((await box(pill)).x - (await box(items.last())).x))
    .toBe(0);
});

test('el tooltip sale con resorte y su flecha apunta al centro del botón', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await openDoc(page, '/docs/components/tooltip');
  const trigger = page.locator('main [data-slot="example"] [data-tooltip-state]').first();
  await trigger.scrollIntoViewIfNeeded();
  await trigger.hover();
  const tooltip = page.getByRole('tooltip');
  await expect(tooltip).toBeVisible();
  expect(await tooltip.evaluate((el) => getComputedStyle(el).animationName)).toContain(
    'mimi-overlay-spring',
  );
  await expect.poll(() => tooltip.evaluate((el) => el.getAnimations().length)).toBe(0);
  const arrow = await box(tooltip.locator('span[aria-hidden="true"]'));
  const button = await box(trigger);
  // La caja se mide sin el encogido del resorte: si no, la flecha quedaría corrida.
  expect(Math.abs(arrow.x + arrow.width / 2 - (button.x + button.width / 2))).toBeLessThanOrEqual(
    1.5,
  );
});

/** Cuánto separa la píldora de una lista del ítem (0 = encima), o `null` si no se ve. */
const pillGap = async (list: Locator, item: Locator) => {
  const pill = list.locator(':scope > [data-slot="pill"]');
  if ((await pill.evaluate((el) => getComputedStyle(el).opacity)) !== '1') return null;
  const [a, b] = [await box(pill), await box(item)];
  return Math.round(Math.abs(a.x - b.x) + Math.abs(a.y - b.y) + Math.abs(a.height - b.height));
};

test('Select: la píldora sigue al puntero y al teclado, y vuelve a lo elegido', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await openDoc(page, '/docs/components/select');
  const trigger = page.locator('main [data-slot="example"] [role="combobox"]').first();
  await trigger.click();
  const list = page.getByRole('listbox');
  const options = list.getByRole('option');
  await options.nth(1).click();
  await trigger.click();
  await expect(options.nth(1)).toHaveAttribute('aria-selected', 'true');
  await expect.poll(() => pillGap(list, options.nth(1))).toBe(0);
  await options.nth(0).hover();
  await expect.poll(() => pillGap(list, options.nth(0))).toBe(0);
  await page.mouse.move(2, 2);
  await expect.poll(() => pillGap(list, options.nth(1)), 'vuelve al salir').toBe(0);
  await page.keyboard.press('End');
  await expect(options.last()).toHaveAttribute('data-active', 'true');
  await expect.poll(() => pillGap(list, options.last()), 'sigue al teclado').toBe(0);
  // Sin chulito: lo dicen el color, el peso y `aria-selected`.
  await expect(options.nth(1).locator('[data-slot="check"]')).toBeHidden();
});

test('Dropdown Menu: la píldora se desvanece al salir', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await openDoc(page, '/docs/components/dropdown-menu');
  await page.locator('main [data-slot="example"] [aria-haspopup="menu"]').first().click();
  const menu = page.getByRole('menu');
  const items = menu.getByRole('menuitem');
  await items.nth(1).hover();
  await expect.poll(() => pillGap(menu, items.nth(1))).toBe(0);
  await page.mouse.move(2, 2);
  await expect.poll(() => pillGap(menu, items.nth(1))).toBeNull();
});

test('con movimiento reducido no hay píldora: pinta la opción', async ({ page }) => {
  await openDoc(page, '/docs/components/select');
  await page.locator('main [data-slot="example"] [role="combobox"]').first().click();
  const list = page.getByRole('listbox');
  const option = list.getByRole('option').nth(1);
  await option.hover();
  await expect(list.locator('[data-slot="pill"]')).toHaveCount(0);
  await expect
    .poll(() => option.evaluate((el) => getComputedStyle(el).backgroundColor))
    .not.toBe('rgba(0, 0, 0, 0)');
});

test('Data Table: la paginación flota abajo al centro', async ({ page }) => {
  await openDoc(page, '/docs/components/data-table');
  const table = page.locator('main mimi-data-table').first();
  const footer = table.locator('[data-slot="footer"]');
  await footer.scrollIntoViewIfNeeded();
  expect(await footer.evaluate((el) => getComputedStyle(el).position)).toBe('sticky');
  const [t, first, last] = [
    await box(table),
    await box(footer.locator('[data-slot="range"]')),
    await box(footer.locator('mimi-pagination')),
  ];
  const center = (first.x + last.x + last.width) / 2;
  expect(Math.abs(center - (t.x + t.width / 2))).toBeLessThanOrEqual(1.5);
});

test('un campo dentro de otra caja no se hunde aparte: se hunde la caja', async ({ page }) => {
  for (const [path, group] of [
    ['input-group', '[mimiInputGroup]'],
    ['password', 'mimi-password > [data-slot="box"]'],
  ]) {
    await openDoc(page, `/docs/components/${path}`);
    // Con movimiento reducido las escalas valen 1: se pone una que se note.
    await page.addStyleTag({
      content: ':root { --mimi-press-scale: 0.9; --mimi-press-scale-field: 0.9 }',
    });
    const field = page
      .locator(`main ${group}:not([data-readonly], [data-disabled]):visible`)
      .first();
    const input = field.locator('input');
    await input.scrollIntoViewIfNeeded();
    const b = await box(input);
    await page.mouse.move(b.x + 10, b.y + b.height / 2);
    await page.mouse.down();
    await expect(field, path).toHaveCSS('scale', '0.9');
    expect(await input.evaluate((el) => getComputedStyle(el).scale), path).toMatch(/^(1|none)$/);
    await page.mouse.up();
  }
});

test('el Checkbox sm conserva la forma: su radio es proporcional', async ({ page }) => {
  await openDoc(page, '/docs/components/checkbox');
  const ratios = await page
    .locator('main mimi-checkbox')
    .first()
    .evaluate((host) =>
      ['sm', 'md'].map((size) => {
        host.setAttribute('data-size', size);
        const button = host.querySelector('button')!;
        // Chromium lo da como `8px` o como `min(8px, 36.4%)`.
        const radius = getComputedStyle(button).borderTopLeftRadius;
        const width = button.offsetWidth;
        const values = [...radius.matchAll(/([\d.]+)(px|%)/g)].map(([, value, unit]) =>
          unit === '%' ? Number(value) / 100 : Number(value) / width,
        );
        return Math.min(...values);
      }),
    );
  // 0,5 sería un círculo, como un Radio.
  expect(ratios[0]).toBeGreaterThan(0);
  expect(ratios[0]).toBeLessThanOrEqual(ratios[1] + 0.01);
});

test.describe('la luz', () => {
  test('no cambia el tamaño de una tarjeta con desplazamiento propio', async ({ page }) => {
    for (const preset of ['mimi', 'simple']) {
      await page.addInitScript((p) => localStorage.setItem('mimi-docs-preset', p), preset);
      await openDoc(page, '/docs/components/card');
      const card = page.locator('main [mimiCard][data-variant="outline"]:visible').first();
      const extra = await card.evaluate((el: HTMLElement) => {
        el.style.overflow = 'auto';
        return [el.scrollWidth - el.clientWidth, el.scrollHeight - el.clientHeight];
      });
      expect(extra, preset).toEqual([0, 0]);
    }
  });

  test.describe('con movimiento', () => {
    test.beforeEach(({ page }) => page.emulateMedia({ reducedMotion: 'no-preference' }));

    test('una tarjeta con desplazamiento propio se enciende sin el borde', async ({ page }) => {
      await openDoc(page, '/docs/components/card');
      const card = page.locator('main [mimiCard][data-variant="outline"]:visible').first();
      await card.evaluate((el: HTMLElement) => (el.style.overflow = 'auto'));
      await hover(page, card);
      expect(await light(card)).not.toBeNull();
      expect(await card.evaluate((el) => [el.scrollWidth - el.clientWidth, el.scrollTop])).toEqual([
        0, 0,
      ]);
    });

    test('se apaga si el botón se deshabilita con el puntero encima', async ({ page }) => {
      await openDoc(page, '/docs/components/button');
      const button = page.locator('main button[mimiBtn][data-variant="solid"]:visible').first();
      await hover(page, button);
      const edge = () =>
        button.evaluate((el) => {
          const after = getComputedStyle(el, '::after');
          return after.display === 'none' ? 0 : Number(after.opacity);
        });
      await expect.poll(edge).toBe(1);
      await button.evaluate((el: HTMLButtonElement) => (el.disabled = true));
      await expect.poll(edge).toBe(0);
    });

    test('sigue al puntero en un campo y se apaga al salir', async ({ page }) => {
      await openDoc(page, '/docs/components/input');
      const input = page.locator('main input[mimiInput]:enabled').first();
      await hover(page, input);
      expect(await light(input)).toEqual(['20px', '12px']);
      await page.mouse.move(2, 2);
      expect(await light(input)).toBeNull();
    });

    // 0.11.0: con un foco más grande que el botón se pintaba todo el borde y parecía fijo.
    for (const [name, path, selector, width] of [
      ['un botón', 'button', 'button[mimiBtn][data-variant="outline"]', 110],
      ['un botón suave', 'button', 'button[mimiBtn][data-variant="soft"]', 110],
      ['un campo', 'input', 'input[mimiInput]:enabled', 200],
      ['un Select', 'select', 'mimi-select .mimi-shape', 200],
    ] as const) {
      test(`se mueve: en ${name}, el borde solo cambia cerca del puntero`, async ({ page }) => {
        await openDoc(page, `/docs/components/${path}`);
        const target = page
          .locator(`main [data-slot="example-preview"] ${selector}:visible`)
          .first();
        // En un píxel entero: a medias, el borde se reparte entre dos y su color no se puede medir.
        await target.evaluate(
          (el: HTMLElement, w) =>
            Object.assign(el.style, { position: 'fixed', top: '200px', left: '400px', width: w }),
          `${width}px`,
        );
        const { x, y, height } = await box(target);
        await page.mouse.move(2, 2);
        const rest = await sideColors(page, target);
        const changed = async (px: number) => {
          await page.mouse.move(x + px, y + height / 2);
          // La luz tarda 0,35 s en encenderse.
          await page.waitForTimeout(500);
          const now = await sideColors(page, target);
          return now.map((rgb, i) => Math.max(...rgb.map((v, c) => Math.abs(v - rest[i][c]))));
        };
        // Lejos, 20 de margen: el borde es translúcido y debajo cambia un poco el fondo de hover.
        const [leftNear, rightFar] = await changed(8);
        expect(leftNear, 'el borde junto al puntero').toBeGreaterThan(35);
        expect(rightFar, 'el borde del otro lado, como en reposo').toBeLessThan(20);
        const [leftFar, rightNear] = await changed(width - 8);
        expect(rightNear, 'ahora, el de la derecha').toBeGreaterThan(35);
        expect(leftFar, 'y el de la izquierda, en reposo').toBeLessThan(20);
      });
    }

    test('una tarjeta también la lleva', async ({ page }) => {
      await openDoc(page, '/docs/components/card');
      const card = page.locator('main [mimiCard][data-variant="outline"]:visible').first();
      await hover(page, card);
      expect(await light(card)).toEqual(['20px', '12px']);
    });

    // Se mide el fondo que queda detrás del texto (o del ícono), con el texto invisible.
    for (const scheme of ['light', 'dark'] as const) {
      test(`la luz de un sólido no baja el contraste de su texto (${scheme})`, async ({ page }) => {
        test.slow();
        await openDoc(page, '/docs/components/button', scheme);
        // La luz, encendida del todo al instante.
        await page.addStyleTag({ content: '*::before, *::after { transition: none !important; }' });
        const rows: string[] = [];
        for (const tone of ['primary', 'success', 'warning', 'info', 'danger']) {
          const button = page
            // El ejemplo que tiene todos los tonos: botones solo con texto.
            .locator('[data-slot="example-preview"]:has(button[data-tone="warning"])')
            .first()
            .locator(`button[mimiBtn][data-variant="solid"][data-tone="${tone}"]`)
            .first();
          for (const size of ['sm', 'md', 'lg', 'icon'] as const) {
            const text = await button.evaluate((el: HTMLElement, s) => {
              const icon = s === 'icon';
              el.dataset['size'] = icon ? 'md' : s;
              if (icon) {
                el.innerHTML = '<svg viewBox="0 0 16 16"></svg>';
                Object.assign(el.style, { width: `${el.offsetHeight}px`, padding: '0' });
              }
              // Sin transición: si no, el color se lee a medias. La de la luz es de `::before`.
              Object.assign(el.style, {
                position: 'fixed',
                top: '200px',
                left: '400px',
                transition: 'none',
                color: '',
              });
              const color = getComputedStyle(el).color;
              el.style.color = 'transparent';
              const range = document.createRange();
              range.selectNodeContents(el);
              const r = range.getBoundingClientRect();
              return { color, x: r.x, y: r.y, width: r.width, height: r.height };
            }, size);
            const { x, y, width, height } = await box(button);
            // En reposo (0.12.0), la luz está arriba a la izquierda, y siempre encendida.
            await page.mouse.move(2, 2);
            await button.evaluate((el: HTMLElement) => {
              el.style.removeProperty('--mimi-mx');
              el.style.removeProperty('--mimi-my');
            });
            await expect(button).not.toHaveAttribute('data-light');
            const ratios = [await worstContrast(page, text)];
            for (const [px, py] of [
              [width * 0.22, height * 0.2],
              [width / 2, 2],
              [width / 2, height / 2],
              [2, height / 2],
              [width - 2, height / 2],
              [width / 2, height - 2],
            ]) {
              await page.mouse.move(x + px, y + py);
              await expect(button).toHaveAttribute('data-light', '');
              ratios.push(await worstContrast(page, text));
            }
            const worst = Math.min(...ratios);
            rows.push(`${tone} ${size}: ${worst.toFixed(2)}`);
            expect.soft(worst, `${tone} ${size}`).toBeGreaterThanOrEqual(size === 'icon' ? 3 : 4.5);
          }
          // El siguiente va en el mismo sitio.
          await button.evaluate((el: HTMLElement) => (el.style.top = '-200px'));
        }
        await test.info().attach('contraste', { body: rows.join('\n') });
        if (process.env['MIMI_E2E_TABLES']) console.log(rows.join('\n'));
      });
    }

    test('la luz de un sólido se ve por dentro, junto al borde, y no en el otro lado', async ({
      page,
    }) => {
      await openDoc(page, '/docs/components/button');
      const button = page
        .locator('main [data-slot="example-preview"] button[mimiBtn][data-tone="primary"]:visible')
        .first();
      await button.evaluate((el: HTMLElement) =>
        Object.assign(el.style, { position: 'fixed', top: '200px', left: '400px', width: '130px' }),
      );
      const b = await box(button);
      const middle = Math.round(b.height / 2);
      const near = async () => {
        const image = await pixels(page, b);
        return [image.at(3, middle), image.at(b.width - 4, middle)].map((rgb) => rgb[1]);
      };
      await page.mouse.move(2, 2);
      // En reposo también hay luz (0.12.0): se compara con el botón sin ella.
      const rest = (value: string) =>
        page.evaluate(
          (v) => document.documentElement.style.setProperty('--mimi-glow-rest', v),
          value,
        );
      await rest('0');
      await page.waitForTimeout(500);
      const off = await near();
      await rest('1');
      await page.mouse.move(b.x + 6, b.y + middle);
      await page.waitForTimeout(500);
      const lit = await near();
      expect(lit[0] - off[0], 'junto al puntero').toBeGreaterThan(40);
      expect(lit[1] - off[1], 'al otro lado').toBeLessThan(12);
    });

    test('un sólido la lleva blanca; con la luz en 0 no se enciende', async ({ page }) => {
      await openDoc(page, '/docs/components/button');
      const button = page.locator('main button[mimiBtn][data-variant="solid"]:visible').first();
      await hover(page, button);
      expect(await light(button)).not.toBeNull();
      const white = await button.evaluate((el) => {
        const style = getComputedStyle(el);
        return (
          style.getPropertyValue('--mimi-light-edge') ===
          style.getPropertyValue('--mimi-glow-solid-edge')
        );
      });
      expect(white).toBe(true);
      await page.mouse.move(2, 2);
      await page.evaluate(() =>
        document.documentElement.style.setProperty('--mimi-glow-strength', '0'),
      );
      await hover(page, button);
      expect(await light(button)).toBeNull();
    });
  });

  test('con movimiento reducido no se enciende', async ({ page }) => {
    await openDoc(page, '/docs/components/input');
    const input = page.locator('main input[mimiInput]:enabled').first();
    await hover(page, input);
    expect(await light(input)).toBeNull();
  });
});
