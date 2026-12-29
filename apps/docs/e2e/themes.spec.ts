import type { Page } from '@playwright/test';
import { describeViolations, runAxe } from './axe';
import { expect, openDoc, test } from './fixtures';

/**
 * Los temas de la 0.12.0 (1.0-21), cada uno en claro y oscuro, sobre los componentes de verdad:
 * «Estados» los tiene todos juntos. El contraste de los tokens, uno por uno, está en
 * `contrast.spec.ts` (ui-core); aquí, axe con lo que se pinta.
 */
const THEMES = ['mono', 'simple', 'nube', 'tinta', 'pop'] as const;

/** WebKit devuelve `91.599998` donde los demás, `91.6`. */
const tidy = (color: string) =>
  color.replace(/\d+\.\d{4,}/g, (value) => String(Number(Number(value).toFixed(3))));

/** Abre una página con un tema puesto, como si se hubiera elegido en el menú. */
async function openWith(page: Page, theme: string, path: string, scheme: 'light' | 'dark') {
  // El modo, también a mano: en WebKit el de la prueba base se lee antes de `emulateMedia`.
  await page.addInitScript(
    ([id, mode]) => {
      localStorage.setItem('mimi-docs-preset', id);
      localStorage.setItem('mimi-docs-theme', mode);
    },
    [theme, scheme],
  );
  await openDoc(page, path, scheme);
  await expect(page.locator('html')).toHaveClass(
    scheme === 'dark' ? /\bdark\b/ : /^(?!.*\bdark\b)/,
  );
  await expect(page.locator(`style#mimi-docs-preset[data-theme="${theme}"]`)).toBeAttached();
}

for (const theme of THEMES) {
  for (const scheme of ['light', 'dark'] as const) {
    test(`${theme}: axe sin violaciones en «Estados» (${scheme})`, async ({
      page,
      browserName,
    }) => {
      test.skip(browserName !== 'chromium', 'axe corre en chromium y android');
      await openWith(page, theme, '/docs/states', scheme);
      const violations = await runAxe(page);
      expect(violations, describeViolations(violations)).toEqual([]);
    });
  }
}

test.describe('Tinta, sin pedir movimiento reducido', () => {
  test.beforeEach(({ page }) => page.emulateMedia({ reducedMotion: 'no-preference' }));

  test('todo recto, sin sombras y quieto; solo Radio es redondo', async ({ page }) => {
    await openWith(page, 'tinta', '/docs/states', 'light');
    const odd = await page.locator('main').evaluate((main) => {
      const found = new Set<string>();
      for (const el of main.querySelectorAll<HTMLElement>('*')) {
        // Solo lo que pintan los componentes, en las celdas de la tabla de estados.
        if (!el.closest('td') || el.closest('[mimiRadioGroupItem], mimi-radio-group')) continue;
        const row = el.closest('tr')?.querySelector('th')?.textContent?.trim();
        const name = `${row}: ${el.tagName.toLowerCase()}`;
        const style = getComputedStyle(el);
        if (parseFloat(style.borderTopLeftRadius) > 0) found.add(`${name}: radio`);
        // Un anillo o una línea (sin desplazamiento ni desenfoque) no es una sombra.
        const shadow = style.boxShadow.match(/\) -?[\d.]+px -?[\d.]+px [\d.]+px/g) ?? [];
        if (shadow.some((s) => s !== ') 0px 0px 0px')) found.add(`${name}: sombra`);
        const time = style.transitionDuration.split(', ').some((d) => parseFloat(d) > 0);
        if (time && style.transitionProperty !== 'none') found.add(`${name}: transición`);
      }
      return [...found];
    });
    expect(odd).toEqual([]);
  });

  test('lo elegido sigue en tinta sólida con el puntero encima', async ({ page }) => {
    await openWith(page, 'tinta', '/docs/components/select', 'light');
    // Al centro: abajo del todo, la lista se abre fuera de la pantalla (también en la 0.12.0).
    const field = page.locator('article [role=combobox]').first();
    await field.evaluate((el) => el.scrollIntoView({ block: 'center' }));
    await field.click();
    const chosen = page.getByRole('listbox').first().locator('[aria-selected="true"]').first();
    await chosen.hover();
    const paint = await chosen.evaluate((el) => {
      const { backgroundColor, backgroundImage, color } = getComputedStyle(el);
      return { backgroundColor, backgroundImage, color };
    });
    expect({
      ...paint,
      backgroundColor: tidy(paint.backgroundColor),
      color: tidy(paint.color),
    }).toEqual({
      backgroundColor: 'oklch(0.218 0.006 91.6)',
      backgroundImage: 'none',
      color: 'oklch(0.985 0.008 91.5)',
    });
  });
});

for (const reducedMotion of ['no-preference', 'reduce'] as const) {
  test(`Pop: al presionar, el botón baja sobre su sombra (${reducedMotion})`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion });
    await openWith(page, 'pop', '/docs/components/button', 'light');
    const button = page
      .locator('article button[data-variant="solid"][data-tone="primary"]')
      .first();
    const look = () =>
      button.evaluate((el) => {
        const { boxShadow, transform } = getComputedStyle(el);
        return { hard: boxShadow.includes('3px 3px 0px 0px'), transform };
      });
    expect(await look()).toEqual({ hard: true, transform: 'none' });
    await button.hover();
    await page.mouse.down();
    // Con movimiento reducido solo desaparece la sombra.
    const transform = reducedMotion === 'reduce' ? 'none' : 'matrix(1, 0, 0, 1, 3, 3)';
    await expect.poll(look).toEqual({ hard: false, transform });
    await page.mouse.up();
  });
}

for (const reducedMotion of ['no-preference', 'reduce'] as const) {
  test(`Nube: el botón sube 3 px y el campo solo tiene línea abajo (${reducedMotion})`, async ({
    page,
    isMobile,
  }) => {
    await page.emulateMedia({ reducedMotion });
    await openWith(page, 'nube', '/docs/components/button', 'light');
    const button = page
      .locator('article button[data-variant="solid"][data-tone="primary"]')
      .first();
    await button.hover();
    const lifted = () => button.evaluate((el) => getComputedStyle(el).translate);
    // Con el dedo no hay puntero encima: tampoco sube.
    if (reducedMotion === 'reduce' || isMobile) await expect.poll(lifted).toBe('none');
    else await expect.poll(lifted).toBe('0px -3px');
    // El puntero se queda donde estaba al cambiar de página, y podría caer sobre el campo.
    await page.mouse.move(0, 0);

    await openWith(page, 'nube', '/docs/components/input', 'light');
    const sides = await page
      .locator('article [data-slot="example-preview"] input')
      .first()
      .evaluate((el) => {
        const s = getComputedStyle(el);
        return [s.borderTopColor, s.borderRightColor, s.borderBottomColor, s.borderLeftColor];
      });
    const clear = 'rgba(0, 0, 0, 0)';
    expect(sides.map(tidy)).toEqual([clear, clear, 'oklch(0.611 0.037 255.3)', clear]);
  });
}

test('Pop: con el foco, la sombra es de la caja y no del input de dentro', async ({ page }) => {
  for (const name of ['input-group', 'password']) {
    await openWith(page, 'pop', `/docs/components/${name}`, 'light');
    const input = page.locator('article [data-slot="example-preview"] input').first();
    await input.focus();
    const shadow = await input.evaluate((el) => getComputedStyle(el).boxShadow);
    expect(shadow, name).not.toMatch(/2px 2px/);
  }
});

test('Tinta: todos los encabezados de la tabla en mayúsculas, también los que ordenan', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'en el teléfono la tabla son tarjetas, sin encabezados');
  await openWith(page, 'tinta', '/docs/components/data-table', 'light');
  const buttons = page.locator('article th button[data-slot="sort"]');
  await expect(buttons.first()).toBeAttached();
  const cases = await buttons.evaluateAll((all) =>
    all.map((el) => getComputedStyle(el).textTransform),
  );
  expect([...new Set(cases)]).toEqual(['uppercase']);
});

for (const scheme of ['light', 'dark'] as const) {
  test(`dashboard-01: lo elegido en su menú, como en Sidebar, con varios temas (${scheme})`, async ({
    page,
    browserName,
    isMobile,
  }) => {
    test.skip(isMobile, 'en el teléfono el menú está en la hoja');
    test.slow();
    const look = (selector: string) =>
      page
        .locator(selector)
        .first()
        .evaluate((el) => {
          // El reflejo y el color pueden venir de una transición: se miran ya terminados.
          el.getAnimations({ subtree: true }).forEach((animation) => animation.finish());
          const { backgroundColor, color, boxShadow, fontWeight } = getComputedStyle(el);
          return { backgroundColor, color, boxShadow, fontWeight };
        });
    for (const theme of scheme === 'light' ? ['mimi', ...THEMES] : ['mimi', 'tinta', 'pop']) {
      await page.goto('about:blank');
      await page.addInitScript((id) => localStorage.setItem('mimi-docs-preset', id), theme);
      await openDoc(page, '/docs/components/sidebar', scheme);
      const sidebar = await look('app-sidebar-demo-example [aria-current="page"]');
      await openDoc(page, '/preview/blocks/dashboard-01', scheme);
      expect(await look('mimi-dashboard-01 [aria-current="page"]'), theme).toEqual(sidebar);
      if (browserName !== 'chromium') continue;
      // Uno con su insignia: también se tiene que leer sobre el fondo de lo elegido.
      await page.getByRole('button', { name: /^Billing/ }).click();
      await expect(page.locator('mimi-dashboard-01 [aria-current="page"]')).toContainText('4');
      const violations = await runAxe(page);
      expect(violations, `${theme}:${describeViolations(violations)}`).toEqual([]);
    }
  });
}

test('Tema: las muestras no reciben el foco y cada «Copiar código» dice su tema', async ({
  page,
}) => {
  await openDoc(page, '/docs/theme');
  const cards = page.locator('app-theme-gallery li');
  for (const card of await cards.all()) {
    await card.scrollIntoViewIfNeeded();
    await expect(card.locator('[data-theme-card]:not(.invisible)')).toBeVisible();
  }
  const stops = await cards.evaluateAll((all) =>
    all.map(
      (card) =>
        [...card.querySelectorAll<HTMLElement>('button, input, a, [tabindex="0"]')].filter(
          (el) => !el.closest('[inert]'),
        ).length,
    ),
  );
  // Usar, Descargar (Mimi no lo tiene), el comando (se desplaza) y Copiar.
  expect(stops).toEqual([3, 4, 4, 4, 4, 4]);
  for (const theme of ['Mimi', 'Mono', 'Simple', 'Nube', 'Tinta', 'Pop']) {
    await expect(
      page.getByRole('button', { name: `Copiar código de ${theme}`, exact: true }),
    ).toHaveCount(1);
  }
  await expect(page.getByRole('group', { name: 'Muestra de Nube' })).toContainText(
    'Sombras de color',
  );
});

/** Lo que se pinta en cada tarjeta de «Los temas de Mimi», con el tema del sitio que haya. */
async function cardLooks(page: Page): Promise<Record<string, unknown>> {
  const gallery = page.locator('app-theme-gallery');
  for (const card of await gallery.locator('li').all()) {
    await card.scrollIntoViewIfNeeded();
    await expect(card.locator('[data-theme-card]:not(.invisible)')).toBeVisible();
  }
  await page.mouse.move(0, 0);
  // Con las letras de los tres temas que traen las suyas: el ancho de un botón depende de ellas.
  await expect
    .poll(() =>
      gallery.evaluate((el) => {
        const sheets = [...document.styleSheets].map((sheet) => sheet.href ?? '');
        const asked = ['nube', 'tinta', 'pop'].every((id) =>
          sheets.some((href) => href.includes(`theme-${id}.css`)),
        );
        // Medir hace que el navegador pida las que falten.
        return asked && el.offsetWidth > 0 && document.fonts.status === 'loaded';
      }),
    )
    .toBe(true);
  const read = () =>
    gallery.evaluate((el) => {
      // Lo que cambia con una transición se mira ya terminado.
      el.getAnimations({ subtree: true }).forEach((animation) => animation.finish());
      const props = ['color', 'backgroundColor', 'borderColor', 'borderWidth', 'borderRadius'];
      const more = ['boxShadow', 'fontFamily', 'fontWeight', 'fontSize', 'width', 'height'];
      return Object.fromEntries(
        [...el.querySelectorAll<HTMLElement>('[data-theme-card]')].map((card) => [
          card.dataset['themeCard'],
          [card, ...card.querySelectorAll('h3, p, button, input, [mimiBadge], button span')].map(
            (node) => {
              const style = getComputedStyle(node) as unknown as Record<string, string>;
              // El ancho y el alto de la tarjeta son los de su columna, no los del tema.
              const list = node === card ? props : [...props, ...more];
              return [node.tagName, ...list.map((name) => `${name}: ${style[name]}`)].join('; ');
            },
          ),
        ]),
      );
    });
  await expect
    .poll(async () => {
      const before = JSON.stringify(await read());
      await page.waitForTimeout(200);
      return JSON.stringify(await read()) === before;
    })
    .toBe(true);
  return read();
}

for (const scheme of ['light', 'dark'] as const) {
  test(`las tarjetas de «Tema» se ven igual con cualquier tema puesto (${scheme})`, async ({
    page,
    browserName,
  }) => {
    test.skip(browserName !== 'chromium', 'compara el CSS calculado: basta un navegador');
    test.slow();
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await openDoc(page, '/docs/theme', scheme);
    const expected = await cardLooks(page);
    expect(Object.keys(expected)).toEqual(['mimi', 'mono', 'simple', 'nube', 'tinta', 'pop']);
    const violations = await runAxe(page);
    expect(violations, describeViolations(violations)).toEqual([]);
    for (const theme of THEMES) {
      await page
        .locator(`app-theme-gallery li[data-theme="${theme}"] button[aria-label^="Usar"]`)
        .click();
      await expect(page.locator(`style#mimi-docs-preset[data-theme="${theme}"]`)).toBeAttached();
      expect(await cardLooks(page), theme).toEqual(expected);
    }
  });
}

test('las letras de un tema se piden solo con él, y del propio sitio', async ({ page }) => {
  const asked: string[] = [];
  page.on('request', (request) => {
    const file = request.url().match(/(theme-\w+\.css|[\w-]+-latin-\d+)/);
    if (file) asked.push(file[1]);
  });
  await openDoc(page, '/docs/components/button', 'light');
  await expect(page.locator('article button[data-variant="solid"]').first()).toBeVisible();
  expect(asked).toEqual([]);
  await openWith(page, 'nube', '/docs/components/button', 'light');
  await expect.poll(() => asked.some((file) => file.startsWith('poppins-latin'))).toBe(true);
  expect(asked.filter((file) => !/^(poppins-latin-\d+|theme-nube\.css)$/.test(file))).toEqual([]);
});

test('Mono: la luz del botón blanco es negra, y la de los demás sigue blanca', async ({ page }) => {
  await openWith(page, 'mono', '/docs/components/button', 'dark');
  const band = (tone: string) =>
    page
      .locator(`article button[data-variant="solid"][data-tone="${tone}"]`)
      .first()
      .evaluate((b) => getComputedStyle(b, '::before').boxShadow);
  expect(await band('primary')).toMatch(/oklch\(0 0 0 \/ 0\.34\)|rgba\(0, 0, 0, 0\.34\)/);
  expect(await band('danger')).toMatch(/oklch\(1 0 0 \/ 0\.72\)|rgba\(255, 255, 255, 0\.72\)/);
});
