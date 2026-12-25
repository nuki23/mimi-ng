import { expect, openDoc, test } from './fixtures';

/**
 * La plantilla nueva (1.0-20, primera parte): Button, login-01, Instalación e Introducción. axe
 * las recorre con las demás (axe.spec.ts, claro y oscuro); aquí, lo que es nuevo: las flechas, el
 * código plegado con el teclado, «Copiar como Markdown», el índice con niveles y el ancho en móvil.
 */
const PAGES = [
  '/docs/components/button',
  '/docs/blocks/login-01',
  '/docs/installation',
  '/docs/introduction',
  '/docs/components',
  '/docs/blocks',
];

for (const theme of ['Mimi', 'Simple']) {
  test(`listas de componentes y de Blocks: las miniaturas con los colores del tema, y se abre la página (${theme})`, async ({
    page,
  }) => {
    await page.addInitScript(
      (value) => localStorage.setItem('mimi-docs-preset', value),
      theme.toLowerCase(),
    );
    for (const [path, name, target] of [
      ['/docs/components', 'Button', /\/docs\/components\/button$/],
      ['/docs/blocks', 'Inicio de sesión', /\/docs\/blocks\/login-01$/],
    ] as const) {
      await openDoc(page, path);
      // Una variable sin valor deja la figura en negro (pasó en «Simple» con `--mimi-primary-solid`).
      const black = await page
        .locator('[data-slot="catalog"] svg :is(rect, text)')
        .evaluateAll(
          (els) => els.filter((e) => getComputedStyle(e).fill === 'rgb(0, 0, 0)').length,
        );
      expect(black, path).toBe(0);
      const card = page
        .locator('[data-slot="catalog"] a')
        .filter({ has: page.getByText(name, { exact: true }) })
        .first();
      await card.click();
      await expect(page).toHaveURL(target);
      await expect(page.locator('h1')).toContainText(name);
    }
  });
}

test('las flechas navegan dentro del sitio y se actualizan con la página', async ({ page }) => {
  await openDoc(page, '/docs/introduction');
  const head = page.locator('[data-slot="page-head"]');
  await head.getByRole('link', { name: 'Siguiente: Instalación' }).click();
  await expect(page).toHaveURL(/\/docs\/installation$/);
  await expect(page.locator('h1')).toHaveText('Instalación');
  await expect(head.getByRole('link', { name: 'Anterior: Introducción' })).toBeVisible();
  await expect(head.getByRole('link', { name: 'Siguiente: Tema' })).toBeVisible();
  // El pie repite las dos, con su nombre visible.
  const pager = page.getByRole('navigation', { name: 'Páginas anterior y siguiente' });
  await expect(pager.getByRole('link')).toHaveCount(2);
});

test('guía: el comando con Copiar redondo y centrado, y «Más detalles» abierto en violeta', async ({
  page,
}) => {
  await openDoc(page, '/docs/installation');
  const block = page.locator('app-code-block').first();
  const button = block.getByRole('button', { name: 'Copiar código' });
  const [b, c] = [(await block.boundingBox())!, (await button.boundingBox())!];
  expect(b.height).toBeLessThanOrEqual(52);
  expect(Math.abs(b.y + b.height / 2 - (c.y + c.height / 2))).toBeLessThanOrEqual(1);
  const radius = await button.evaluate((el) => parseFloat(getComputedStyle(el).borderRadius));
  expect(radius).toBeGreaterThanOrEqual(c.height / 2);

  const summary = page.locator('[data-slot="details-group"] summary').first();
  const color = () => summary.evaluate((el) => getComputedStyle(el).color);
  const closed = await color();
  await summary.click();
  await page.mouse.move(0, 0);
  await expect.poll(color).not.toBe(closed);

  // Una opción de la CLI no se parte en dos líneas, tampoco en el teléfono.
  await page.setViewportSize({ width: 390, height: 844 });
  const option = page.getByRole('rowheader', { name: '--overwrite' }).first().locator('code');
  expect(await option.evaluate((el) => el.getClientRects().length)).toBe(1);
});

test('menú lateral: una píldora sigue al puntero y al teclado y vuelve a la página actual', async ({
  page,
}, info) => {
  test.skip(/android|iphone/i.test(info.project.name), 'el menú lateral es de pantallas anchas');
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await openDoc(page, '/docs/installation');
  const nav = page.locator('aside app-docs-sidebar nav');
  const link = (name: string) => nav.getByRole('link', { name, exact: true });
  const pill = nav.locator('> [data-slot="nav-pill"]');
  const over = (name: string) =>
    expect
      .poll(async () => {
        const [p, r] = [await pill.boundingBox(), await link(name).boundingBox()];
        return Math.round(Math.abs(p!.y - r!.y) + Math.abs(p!.height - r!.height));
      })
      .toBe(0);
  await over('Instalación');
  await expect(pill).toHaveAttribute('data-current');
  await link('Tema').hover();
  await over('Tema');
  await expect(pill).not.toHaveAttribute('data-current');
  // Solo pinta la píldora.
  for (const name of ['Tema', 'Instalación'])
    await expect(link(name)).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
  await page.mouse.move(700, 500);
  await over('Instalación');
  await link('Instalación').focus();
  await page.keyboard.press('Shift+Tab');
  await over('Introducción');
  // Al cambiar de página, la píldora va a la nueva.
  await page.keyboard.press('Enter');
  await expect(link('Introducción')).toHaveAttribute('aria-current', 'page');
  await expect(pill).toHaveAttribute('data-current');
  // Con el movimiento reducido no hay píldora: el enlace actual pinta su fondo.
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.mouse.move(700, 400);
  await link('Tema').hover();
  await expect(pill).toHaveCount(0);
  await expect(link('Introducción')).not.toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
});

test('menú lateral: el enlace con el foco del teclado se lee (4,5:1) y su anillo se ve (3:1)', async ({
  page,
}, info) => {
  test.skip(/android|iphone/i.test(info.project.name), 'el menú lateral es de pantallas anchas');
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await openDoc(page, '/docs/installation');
  const nav = page.locator('aside app-docs-sidebar nav');
  await nav.getByRole('link', { name: 'Instalación', exact: true }).focus();
  for (const [key, name] of [
    ['Tab', 'Tema'],
    ['Shift+Tab', 'Instalación'],
  ]) {
    await page.keyboard.press(key);
    const link = nav.getByRole('link', { name, exact: true });
    await expect(link).toBeFocused();
    // Cuando la píldora llega, y con el fondo de la página debajo.
    await page.waitForTimeout(600);
    const { text, ring } = await link.evaluate((el) => {
      const context = document.createElement('canvas').getContext('2d')!;
      const paint = (...colors: string[]) => {
        context.clearRect(0, 0, 1, 1);
        for (const color of colors) {
          context.fillStyle = color;
          context.fillRect(0, 0, 1, 1);
        }
        const [r, g, b] = Array.from(context.getImageData(0, 0, 1, 1).data, (v) => {
          const c = v / 255;
          return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
        });
        return 0.2126 * r + 0.7152 * g + 0.0722 * b;
      };
      const pill = el.closest('nav')!.querySelector('[data-slot="nav-pill"]')!;
      const under = [
        getComputedStyle(document.body).backgroundColor,
        getComputedStyle(pill).backgroundColor,
      ];
      const back = paint(...under);
      const ratio = (color: string) => {
        const front = paint(...under, color);
        return (Math.max(front, back) + 0.05) / (Math.min(front, back) + 0.05);
      };
      const style = getComputedStyle(el);
      return { text: ratio(style.color), ring: ratio(style.outlineColor) };
    });
    expect(text, name).toBeGreaterThanOrEqual(4.5);
    expect(ring, name).toBeGreaterThanOrEqual(3);
  }
});

test('retroceder con Mayús+Tab no deja el foco detrás de la cabecera', async ({ page }) => {
  await openDoc(page, '/docs/components/button');
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await page.locator('main a').last().focus();
  const hidden: string[] = [];
  for (let i = 0; i < 70; i++) {
    await page.keyboard.press('Shift+Tab');
    const covered = await page.evaluate(async () => {
      const el = document.activeElement as HTMLElement;
      const header = document.querySelector('app-site-header header')!;
      if (el === document.body || header.contains(el) || !el.closest('main')) return null;
      const behind = () => {
        const box = el.getBoundingClientRect();
        return box.height > 0 && box.bottom <= header.getBoundingClientRect().bottom;
      };
      // El desplazamiento puede llegar unos cuadros después del foco (WebKit): se espera medio
      // segundo, y si sigue detrás es que se queda ahí.
      const limit = performance.now() + 500;
      while (behind() && performance.now() < limit)
        await new Promise((resolve) => requestAnimationFrame(resolve));
      return behind() ? (el.textContent ?? '').trim() || el.outerHTML.slice(0, 80) : null;
    });
    if (covered) hidden.push(covered);
  }
  expect(hidden).toEqual([]);
});

test('Button: la matriz de variantes se desplaza en un teléfono estrecho', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await openDoc(page, '/docs/components/button');
  const matrix = page.locator('app-button-matrix-example');
  await page.getByText('Ver la matriz variante × tono').first().click();
  await expect(matrix).toBeVisible();
  const { host, box, scrolls } = await matrix.evaluate((el) => {
    const area = el.querySelector('.overflow-x-auto')!;
    return {
      host: el.getBoundingClientRect().right,
      box: el.closest('[data-slot="example-preview"]')!.getBoundingClientRect().right,
      scrolls: area.scrollWidth > area.clientWidth,
    };
  });
  expect(host).toBeLessThanOrEqual(box);
  expect(scrolls).toBe(true);
});

test('Block: la vista «Móvil» cabe en un teléfono estrecho', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await openDoc(page, '/docs/blocks/login-01');
  await page.getByRole('radio', { name: /375/ }).click();
  const frame = (await page.locator('app-block-frame iframe').boundingBox())!;
  const card = (await page.locator('app-block-frame').boundingBox())!;
  expect(frame.x + frame.width).toBeLessThanOrEqual(card.x + card.width);
});

test('código plegado: el desvanecido del diseño y «Ver código» no tapa líneas legibles', async ({
  page,
}) => {
  await openDoc(page, '/docs/components/button');
  const folded = page.locator('[data-slot="folded-code"][data-state="closed"]').first();
  await folded.scrollIntoViewIfNeeded();
  const m = await folded.evaluate((el) => {
    const pre = getComputedStyle(el.querySelector('pre')!);
    const box = el.getBoundingClientRect();
    const fade = el.querySelector<HTMLElement>('[data-slot="fade"]')!;
    const button = fade.querySelector('button')!.getBoundingClientRect();
    return {
      padTop: parseFloat(pre.paddingTop),
      line: parseFloat(pre.lineHeight),
      fadeH: fade.getBoundingClientRect().height,
      fadeBg: getComputedStyle(fade).backgroundImage,
      buttonTop: button.top - box.top,
      buttonCenter: (button.left + button.right) / 2 - (box.left + box.right) / 2,
    };
  });
  // .fade del diseño: 64 px, degradado al fondo del bloque, sólido desde el 70 %.
  expect(m.fadeH).toBe(64);
  expect(m.fadeBg).toMatch(/^linear-gradient\(rgba\(0, 0, 0, 0\) 0%, .+ 70%\)$/);
  expect(Math.abs(m.buttonCenter)).toBeLessThanOrEqual(1);
  // Las dos primeras líneas quedan enteras por encima del botón.
  expect(m.buttonTop).toBeGreaterThanOrEqual(m.padTop + 2 * m.line - 0.5);
});

test('«Ver código» se abre y se cierra con el teclado', async ({ page }) => {
  await openDoc(page, '/docs/components/button');
  const show = page.getByRole('button', { name: 'Ver código' }).first();
  await show.focus();
  await expect(show).toBeFocused();
  await expect(show).toHaveAttribute('aria-expanded', 'false');
  await page.keyboard.press('Enter');
  const hide = page.getByRole('button', { name: 'Ocultar' }).first();
  await expect(hide).toHaveAttribute('aria-expanded', 'true');
  await hide.focus();
  await page.keyboard.press('Space');
  await expect(page.getByRole('button', { name: 'Ver código' }).first()).toBeVisible();
});

test('«Copiar como Markdown» copia y lo anuncia', async ({ page, context, browserName }) => {
  test.skip(browserName !== 'chromium', 'los permisos del portapapeles son de Chromium');
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await openDoc(page, '/docs/installation');
  await page.locator('[data-slot="copy-markdown"]').click();
  await expect(page.locator('[data-slot="page-head"] [role="status"]')).toHaveText(
    'Página copiada como Markdown',
  );
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  // Windows pasa los saltos del portapapeles a \r\n.
  expect(copied).toMatch(/^# Instalación\r?\n/);
  expect(copied).toContain('## 1. Requisitos');
});

test('«En esta página» tiene niveles y «Recursos»; el menú marca la página actual', async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== 'chromium', 'el índice lateral es de escritorio');
  await page.setViewportSize({ width: 1440, height: 900 });
  await openDoc(page, '/docs/components/button');
  const toc = page.getByRole('navigation', { name: 'En esta página' });
  await expect(toc.getByRole('link', { name: 'Tamaños' })).toBeVisible();
  await expect(toc.getByRole('link', { name: 'Código fuente' })).toHaveAttribute(
    'href',
    /packages\/ui-core\/src\/lib\/components\/button$/,
  );
  const menu = page.getByRole('navigation', { name: 'Documentación' });
  await expect(menu.locator('a[aria-current="page"]')).toHaveText('Button');
  // Lo que llega después («Pronto») no es un enlace.
  await expect(menu.getByText('mimi:check')).toBeVisible();
  await expect(menu.getByRole('link', { name: /mimi:check/ })).toHaveCount(0);
});

test('teléfono: «Componentes · Button» abre la lista, navega y marca la página', async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== 'android', 'el desplegable es del teléfono');
  await openDoc(page, '/docs/components/button', 'dark');
  const trigger = page.locator('[data-slot="section-menu"]');
  await expect(trigger).toHaveText('Componentes · Button');
  const box = (await trigger.boundingBox())!;
  expect(box.height).toBeGreaterThanOrEqual(44);
  // Encima del título.
  expect(box.y).toBeLessThan((await page.locator('h1').boundingBox())!.y);
  await trigger.click();
  const sheet = page.locator('mimi-sheet-frame[data-state="open"]');
  await expect(sheet).toBeVisible();
  // La hoja va de borde a borde y abre con el foco en «Filtrar…».
  const filter = sheet.getByRole('combobox');
  await expect(filter).toBeFocused();
  await expect(filter).toHaveAttribute('placeholder', 'Filtrar…');
  expect((await sheet.boundingBox())!.width).toBeCloseTo(page.viewportSize()!.width, 0);
  // La página actual, marcada (aria-current y su marca, M.36) y a la vista; solo ella.
  const current = sheet.getByRole('option', { name: 'Button', exact: true });
  await expect(current).toHaveAttribute('aria-current', 'page');
  await expect(current.locator('[data-slot="current"]')).toBeVisible();
  await expect(sheet.locator('[role="option"][aria-current]')).toHaveCount(1);
  await expect(current).toBeInViewport();
  // Cada opción, área táctil de 44 px como mínimo.
  expect((await current.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  // El buscador es un campo (0.11.1): se mide su caja, con el borde.
  const search = sheet.locator('[data-slot="search"]');
  expect((await search.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  // Filtrar y elegir con el teclado.
  await filter.fill('tool');
  await expect(sheet.getByRole('option')).toHaveCount(2);
  // Escape: con texto, Command lo borra primero; el segundo cierra la hoja.
  await page.keyboard.press('Escape');
  await expect(filter).toHaveValue('');
  await page.keyboard.press('Escape');
  await expect(sheet).toHaveCount(0);
  await expect(trigger).toBeFocused();
  await trigger.click();
  const again = page.locator('mimi-sheet-frame[data-state="open"]');
  await again.getByRole('combobox').fill('badge');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/docs\/components\/badge$/);
  await expect(page.locator('[data-slot="section-menu"]')).toHaveText('Componentes · Badge');
});

test('escritorio: sin el desplegable del teléfono', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'chromium', 'en escritorio');
  await page.setViewportSize({ width: 1440, height: 900 });
  await openDoc(page, '/docs/components/button');
  await expect(page.locator('h1')).toBeVisible();
  await expect(page.locator('[data-slot="section-menu"]')).toBeHidden();
});

test('teléfono: el desplegable en una guía marca la página y pasa axe (claro y oscuro)', async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== 'android', 'el desplegable es del teléfono');
  const { describeViolations, runAxe } = await import('./axe');
  for (const scheme of ['light', 'dark'] as const) {
    await openDoc(page, '/docs/installation', scheme);
    await page.locator('[data-slot="section-menu"]').click();
    const sheet = page.locator('mimi-sheet-frame[data-state="open"]');
    await expect(sheet.getByRole('option', { name: 'Instalación' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    await sheet.evaluate((el) =>
      Promise.all(el.getAnimations({ subtree: true }).map((a) => a.finished)),
    );
    const violations = await runAxe(page, 'mimi-sheet-frame');
    expect(violations, describeViolations(violations)).toEqual([]);
    await page.keyboard.press('Escape');
  }
});

test('Opciones del ejemplo: el teclado abre el panel, elige y la demo cambia en vivo', async ({
  page,
}) => {
  await openDoc(page, '/docs/components/button');
  const toggle = page.getByRole('button', { name: 'Opciones del ejemplo' });
  // 32 px, arriba a la derecha de la vista previa.
  const box = (await toggle.boundingBox())!;
  const preview = (await page.locator('[data-slot="example-preview"]').first().boundingBox())!;
  expect(Math.round(box.width)).toBe(32);
  expect(preview.x + preview.width - (box.x + box.width)).toBeCloseTo(12, 0);
  expect(box.y - preview.y).toBeCloseTo(12, 0);

  await toggle.focus();
  await page.keyboard.press('Enter');
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  const variant = page.getByRole('radiogroup', { name: 'Variante' });
  await expect(variant).toBeVisible();
  // Tab entra en el primer grupo, en la opción elegida; las flechas eligen.
  await page.keyboard.press('Tab');
  await expect(variant.getByRole('radio', { name: 'solid' })).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await expect(variant.getByRole('radio', { name: 'soft' })).toHaveAttribute(
    'aria-checked',
    'true',
  );
  const demo = page.locator('app-button-demo-example button');
  await expect(demo).toHaveAttribute('data-variant', 'soft');
  await expect(page.locator('[data-slot="folded-code"] pre').first()).toContainText(
    '<button mimiBtn variant="soft">Guardar</button>',
  );
  // Los booleanos, con Switch: Espacio.
  await page.getByRole('switch', { name: 'Desactivado' }).focus();
  await page.keyboard.press('Space');
  await expect(demo).toBeDisabled();
  // Cerrar devuelve el foco al botón (es el mismo botón).
  await toggle.focus();
  await page.keyboard.press('Enter');
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await expect(variant).toBeHidden();
});

test('Opciones del ejemplo: el tamaño empieza en «Auto» (el sm del sitio) y lg se elige con flechas', async ({
  page,
}) => {
  await openDoc(page, '/docs/components/button');
  await page.getByRole('button', { name: 'Opciones del ejemplo' }).click();
  const size = page.getByRole('radiogroup', { name: 'Tamaño' });
  const auto = size.getByRole('radio', { name: 'Auto' });
  await expect(auto).toHaveAttribute('aria-checked', 'true');
  await expect(
    page.getByText('Hereda el tamaño del contenedor; en este sitio es sm.'),
  ).toBeVisible();
  const code = page.locator('[data-slot="folded-code"] pre').first();
  await expect(code).not.toContainText('size=');
  const demo = page.locator('app-button-demo-example button');
  const small = (await demo.boundingBox())!.height;

  await auto.focus();
  for (let i = 0; i < 3; i++) await page.keyboard.press('ArrowRight');
  await expect(size.getByRole('radio', { name: 'lg' })).toHaveAttribute('aria-checked', 'true');
  await expect(demo).toHaveAttribute('data-size', 'lg');
  await expect(code).toContainText('<button mimiBtn size="lg">Guardar</button>');
  expect((await demo.boundingBox())!.height).toBeGreaterThan(small);

  for (let i = 0; i < 3; i++) await page.keyboard.press('ArrowLeft');
  await expect(auto).toHaveAttribute('aria-checked', 'true');
  await expect(code).not.toContainText('size=');
  expect((await demo.boundingBox())!.height).toBe(small);
});

for (const name of ['number-input', 'password']) {
  test(`Opciones del ejemplo: «Desactivado» en ${name}, con el teclado`, async ({ page }) => {
    await openDoc(page, `/docs/components/${name}`);
    await page.getByRole('button', { name: 'Opciones del ejemplo' }).click();
    const fields = page.locator('[data-slot="example-preview"]').first().locator('input');
    await expect(fields.first()).toBeEnabled();
    await page.getByRole('switch', { name: 'Desactivado' }).focus();
    await page.keyboard.press('Space');
    for (const field of await fields.all()) await expect(field).toBeDisabled();
    await expect(page.locator('[data-slot="folded-code"] pre').first()).toContainText('disabled');
  });
}

test('Number Input: la demo de «Uso» en tres columnas en escritorio y en una en el teléfono', async ({
  page,
}) => {
  await openDoc(page, '/docs/components/number-input');
  const preview = page.locator('[data-slot="example-preview"]').first();
  const qty = (await preview.getByText('Cantidad', { exact: true }).boundingBox())!;
  const weight = (await preview.getByText('Peso', { exact: true }).boundingBox())!;
  // Por el ancho de la vista (el `sm` de Tailwind, 640 px), no por el proyecto: Android e iPhone.
  if (page.viewportSize()!.width < 640) expect(weight.y).toBeGreaterThan(qty.y + 40);
  else expect(Math.abs(weight.y - qty.y)).toBeLessThan(2);
});

/** Las páginas con controles en «Uso» (D-3). */
const PLAYGROUND_PAGES = [
  'button',
  'badge',
  'input',
  'switch',
  // Formularios.
  'textarea',
  'password',
  'number-input',
  'input-mask',
  'input-otp',
  'select',
  'combobox',
  'checkbox',
  'slider',
  'date-picker',
  'date-range',
  'color-picker',
  'file-upload',
  'tags-input',
  'toggle-group',
  // Acciones y menús.
  'dropdown-menu',
  'command',
  // Ventanas y avisos.
  'sheet',
  'popover',
  'tooltip',
  // Datos.
  'table',
  'data-table',
  'tree',
  'sortable-list',
  'pagination',
  'avatar',
  // Estructura.
  'card',
  'accordion',
  'tabs',
  'stepper',
  // Estado y carga.
  'progress',
];

// Una prueba por página y modo: las páginas grandes (Select, Data Table) no caben dos veces en
// los 30 s de una prueba.
for (const name of PLAYGROUND_PAGES) {
  for (const scheme of ['light', 'dark'] as const) {
    test(`Opciones del ejemplo: ${name}, axe sin violaciones con el panel abierto (${scheme})`, async ({
      page,
    }, testInfo) => {
      test.skip(testInfo.project.name === 'firefox', 'axe corre en chromium y android');
      const { describeViolations, runAxe } = await import('./axe');
      await openDoc(page, `/docs/components/${name}`, scheme);
      await page.getByRole('button', { name: 'Opciones del ejemplo' }).click();
      await expect(page.locator('[data-slot="playground"]')).toBeVisible();
      const violations = await runAxe(page, '[data-slot="example"]');
      expect(violations, `${name} (${scheme}): ${describeViolations(violations)}`).toEqual([]);
    });
  }
}

for (const path of PAGES) {
  test(`${path}: a 390 px no se desborda a lo ancho`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await openDoc(page, path, 'dark');
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });
}
