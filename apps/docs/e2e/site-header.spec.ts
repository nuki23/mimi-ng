import { describeViolations, runAxe } from './axe';
import { expect, isPhone, test } from './fixtures';

/**
 * Cabecera y base del sitio nuevo (diseño del 08/12/2026; parte de la 1.0-16, D11): oscuro y `sm`
 * por defecto, la navegación Docs · Componentes · Blocks, y los menús Idioma y Tema (con el tamaño
 * del sitio). Con los valores del sitio, no con los de las demás pruebas (`siteDefaults`).
 */
test.use({ siteDefaults: true });

/** Abre una página y espera a que los menús de la cabecera (en diferido) estén cargados. */
async function open(page: import('@playwright/test').Page, path: string) {
  await page.goto(path);
  await expect(page.locator('h1').first()).toBeVisible({ timeout: 20_000 });
  await page.locator('app-site-header-menus').waitFor({ state: 'attached', timeout: 15_000 });
}

test('sin elección: oscuro y sm en todo el sitio (un Button sin size mide 34 px)', async ({
  page,
}, info) => {
  test.skip(isPhone(info.project.name), 'con el dedo, el área táctil cambia la medida');
  await open(page, '/docs/components/button');
  const html = page.locator('html');
  await expect(html).toHaveClass(/\bdark\b/);
  await expect(html).toHaveAttribute('data-size', 'sm');
  const button = page.locator('[data-slot="doc-page"] [data-slot="example"] button').first();
  await expect.poll(async () => (await button.boundingBox())!.height).toBe(34);
});

test('navegación principal: la sección actual con aria-current', async ({ page }, info) => {
  test.skip(isPhone(info.project.name), 'en el teléfono va en el menú');
  await open(page, '/docs/installation');
  const nav = page.getByRole('navigation', { name: 'Principal' });
  await expect(nav.getByRole('link', { name: 'Docs' })).toHaveAttribute('aria-current', 'true');
  await nav.getByRole('link', { name: 'Componentes' }).click();
  await expect(page).toHaveURL(/\/docs\/components$/);
  await expect(nav.getByRole('link', { name: 'Componentes' })).toHaveAttribute(
    'aria-current',
    'true',
  );
});

test('menú Tema con el teclado: md cambia el tamaño de todo el sitio y se recuerda', async ({
  page,
}, info) => {
  test.skip(isPhone(info.project.name), 'en el teléfono el menú es una hoja (abajo)');
  await open(page, '/docs/components/button');
  const trigger = page.getByRole('button', { name: 'Tema: Mimi' });
  await trigger.focus();
  await page.keyboard.press('Enter');
  const menu = page.getByRole('menu');
  await expect(menu).toBeVisible();
  // El texto del menú, alineado al inicio (con align="end" como atributo, Chrome lo alineaba al final).
  expect(await menu.evaluate((el) => getComputedStyle(el).textAlign)).not.toBe('end');
  await expect(menu.getByRole('menuitemradio', { name: 'sm' })).toHaveAttribute(
    'aria-checked',
    'true',
  );
  await menu.getByRole('menuitemradio', { name: 'md' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-size', 'md');
  const button = page.locator('[data-slot="doc-page"] [data-slot="example"] button').first();
  // Firefox redondea la posición: 43,99997.
  await expect.poll(async () => (await button.boundingBox())!.height).toBeCloseTo(44, 1);
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-size', 'md');
  // Escape cierra el menú y el foco vuelve al disparador.
  await page.locator('app-site-header-menus').waitFor({ state: 'attached' });
  await page.getByRole('button', { name: 'Tema: Mimi' }).click();
  await expect(page.getByRole('menu')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('menu')).toBeHidden();
  await expect(page.getByRole('button', { name: 'Tema: Mimi' })).toBeFocused();
});

test('menú Tema como el diseño: texto a la izquierda, sm · md · lg en una fila, «Crea el tuyo» desactivado', async ({
  page,
}) => {
  await open(page, '/docs/components/button');
  await page.getByRole('button', { name: 'Tema: Mimi' }).click();
  const menu = page.getByRole('menu');
  const mimi = menu.getByRole('menuitemradio', { name: /^Mimi/ });
  await expect(mimi).toBeVisible();
  await expect(mimi).toHaveAttribute('aria-checked', 'true');
  // Los dos círculos y solo el nombre (0.11.0): cómo es cada tema lo dice la página «Tema».
  await expect(mimi.locator('[data-slot="swatch"] > span')).toHaveCount(2);
  expect((await mimi.innerText()).trim()).toBe('Mimi');
  // En «Mimi», lo elegido va en violeta suave: ni el punto del radio ni el check.
  await expect(mimi.locator('[data-slot="menu-mark"]')).toBeHidden();
  await expect(mimi.locator('[data-slot="check"]')).toBeHidden();
  for (const align of await menu
    .locator('[role^="menuitem"], [role="presentation"]')
    .evaluateAll((els) => els.map((el) => getComputedStyle(el).textAlign))) {
    expect(['left', 'start']).toContain(align);
  }
  // Los tres tamaños en la misma fila.
  const tops = await Promise.all(
    ['sm', 'md', 'lg'].map(
      async (name) => (await menu.getByRole('menuitemradio', { name }).boundingBox())!.y,
    ),
  );
  expect(Math.max(...tops) - Math.min(...tops)).toBeLessThanOrEqual(1);
  await expect(menu.getByRole('menuitem', { name: /Crea el tuyo/ })).toHaveAttribute(
    'aria-disabled',
    'true',
  );
  await expect(menu.getByRole('menuitem', { name: /Crea el tuyo/ })).toContainText('Próximamente');
  // Teclado: ↓ recorre las filas, Escape cierra y devuelve el foco.
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Escape');
  await expect(menu).toBeHidden();
  await expect(page.getByRole('button', { name: 'Tema: Mimi' })).toBeFocused();
});

test('menú Tema: filas de 40 px (44 en la hoja) y el tamaño con las esquinas paralelas', async ({
  page,
}, info) => {
  const phone = isPhone(info.project.name);
  await open(page, '/docs/components/button');
  await page.getByRole('button', { name: 'Tema: Mimi' }).click();
  const themes = page.getByRole('menu').getByRole('group', { name: 'Tema' });
  const rows = themes.getByRole('menuitemradio');
  await expect(rows).toHaveText(['Mimi', 'Mono', 'Simple', 'Nube', 'Tinta', 'Pop']);
  await expect(rows.first()).toBeVisible();
  const layout = (el: Element) => {
    const { offsetTop: top, offsetHeight: height } = el as HTMLElement;
    return { top, height, radius: parseFloat(getComputedStyle(el).borderTopLeftRadius) };
  };
  const [a, b] = [await rows.first().evaluate(layout), await rows.nth(1).evaluate(layout)];
  expect([a.height, b.height]).toEqual(phone ? [44, 44] : [40, 40]);
  expect(b.top - a.top - a.height).toBe(4);
  // El control segmentado: por fuera, el radio de la pieza más los 4 px y el borde.
  const sizes = page.locator('[data-slot="size-segmented"]');
  const [box, piece] = [
    await sizes.evaluate(layout),
    await sizes.getByRole('menuitemradio', { name: 'sm' }).evaluate(layout),
  ];
  expect([box.height, piece.height]).toEqual(phone ? [54, 44] : [38, 28]);
  expect(box.radius - piece.radius).toBeCloseTo(5, 1);
});

// 1.0-29 (WCAG 1.4.4): «Abrir menú» se salía de la pantalla y no se alcanzaba.
for (const width of [320, 360, 412, 700]) {
  test(`a ${width} px con el texto al 200 %: toda la cabecera a la vista y usable`, async ({
    page,
  }, info) => {
    test.skip(!isPhone(info.project.name) && info.project.name !== 'chromium', 'basta con uno');
    await page.setViewportSize({ width, height: 760 });
    await open(page, '/docs/components/button');
    const header = page.locator('app-site-header header');
    const boxes = () =>
      header.locator('a:visible, button:visible').evaluateAll((all) =>
        all.map((el) => {
          const r = el.getBoundingClientRect();
          return { left: r.left, right: r.right, width: r.width, height: r.height };
        }),
      );
    const normal = await boxes();
    expect(normal).toHaveLength(5);
    await page.addStyleTag({ content: 'html { font-size: 200%; }' });
    const double = await boxes();
    expect(double).toHaveLength(5);
    double.forEach((box, i) => {
      const where = `${i + 1} a ${width} px`;
      expect(box.left, where).toBeGreaterThanOrEqual(0);
      expect(box.right, where).toBeLessThanOrEqual(width);
      // Ninguno se encoge, ni tapa al anterior.
      expect(box.width, where).toBeGreaterThanOrEqual(normal[i].width - 0.5);
      if (i) expect(box.left, where).toBeGreaterThanOrEqual(double[i - 1].right - 0.5);
    });
    await header.getByRole('button', { name: 'Abrir menú' }).click();
    const menu = page.getByRole('dialog');
    await expect(menu).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(menu).toHaveCount(0);
    await header.getByRole('button', { name: /^Buscar/ }).click();
    await expect(page.locator('.cdk-overlay-container [data-slot="search"]')).toBeInViewport();
  });
}

test('menú Tema con el texto al 200 %: «Próximamente» no se recorta', async ({ page }) => {
  await open(page, '/docs/components/button');
  await page.addStyleTag({ content: 'html { font-size: 200%; }' });
  await page.getByRole('button', { name: 'Tema: Mimi' }).click();
  const item = page.getByRole('menu').getByRole('menuitem', { name: /Crea el tuyo/ });
  await expect(item).toBeVisible();
  const [row, badge] = [await item.boundingBox(), await item.locator('[mimiBadge]').boundingBox()];
  expect(badge!.width).toBeGreaterThan(20);
  expect(badge!.x + badge!.width).toBeLessThanOrEqual(row!.x + row!.width);
});

test('menú Tema: una sola píldora, gris al pasar y violeta en lo elegido, que vuelve al salir', async ({
  page,
}, info) => {
  test.skip(isPhone(info.project.name), 'sin puntero no hay a dónde seguirlo');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await open(page, '/docs/components/button');
  await page.getByRole('button', { name: 'Tema: Mimi' }).click();
  const themes = page.getByRole('menu').getByRole('group', { name: 'Tema' });
  const [mimi, next] = [
    themes.getByRole('menuitemradio', { name: 'Mimi' }),
    themes.getByRole('menuitemradio', { name: 'Mono' }),
  ];
  const pill = themes.locator('> [data-slot="pill"]');
  const over = (row: typeof mimi) =>
    expect
      .poll(async () => {
        const [p, r] = [await pill.boundingBox(), await row.boundingBox()];
        return Math.round(Math.abs(p!.y - r!.y) + Math.abs(p!.height - r!.height));
      })
      .toBe(0);
  await over(mimi);
  await expect(pill).toHaveAttribute('data-selected');
  await next.hover();
  await over(next);
  await expect(pill).not.toHaveAttribute('data-selected');
  // Solo pinta la píldora: ninguna fila tiene fondo propio, y la del panel no se ve.
  for (const row of [mimi, next])
    await expect(row).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
  await expect(page.locator('[role="menu"] > [data-slot="pill"]')).toHaveCSS('opacity', '0');
  await page.mouse.move(2, 400);
  await over(mimi);
  await expect(pill).toHaveAttribute('data-selected');
  // Con el teclado, el anillo del foco también en lo elegido (no solo su borde de 1 px).
  await page.keyboard.press('Home');
  await expect(mimi).toBeFocused();
  await expect(mimi).toHaveCSS('box-shadow', /0px 0px 0px 2px inset/);
  await page.keyboard.press('ArrowDown');
  await over(next);
});

test('menú Tema: «Simple» cambia todo el sitio, se recuerda y se puede volver a «Mimi»', async ({
  page,
}) => {
  await open(page, '/docs/components/button');
  const radius = () =>
    page.evaluate(() =>
      getComputedStyle(document.documentElement).getPropertyValue('--mimi-radius').trim(),
    );
  // El radio, y no la luz: las pruebas piden movimiento reducido, que ya la apaga.
  expect(await radius()).toBe('1rem');
  await page.getByRole('button', { name: 'Tema: Mimi' }).click();
  await page.getByRole('menuitemradio', { name: /^Simple/ }).click();
  await expect(page.getByRole('button', { name: 'Tema: Simple' })).toBeVisible();
  await expect.poll(radius).toBe('0.75rem');
  await page.reload();
  await expect.poll(radius).toBe('0.75rem');
  await page.locator('app-site-header-menus').waitFor({ state: 'attached' });
  await page.getByRole('button', { name: 'Tema: Simple' }).click();
  const simple = page.getByRole('menuitemradio', { name: /^Simple/ });
  await expect(simple).toHaveAttribute('aria-checked', 'true');
  await expect(simple.locator('[data-slot="check"]')).toBeVisible();
  await page.getByRole('menuitemradio', { name: /^Mimi/ }).click();
  await expect.poll(radius).toBe('1rem');
});

test('menú Idioma con el teclado (1.0-22): English abre la misma página en inglés y se recuerda', async ({
  page,
}, info) => {
  test.skip(isPhone(info.project.name), 'en el teléfono el idioma va en el menú');
  await open(page, '/docs/components/button');
  // El nombre empieza por lo visible («ES»); los navegadores ponen o no un espacio antes de la coma.
  const trigger = page.getByRole('button', { name: /^ES ?, idioma: Español$/ });
  await trigger.focus();
  await page.keyboard.press('Enter');
  const menu = page.getByRole('menu');
  await expect(menu.getByRole('menuitemradio', { name: 'Español' })).toHaveAttribute(
    'aria-checked',
    'true',
  );
  const english = menu.getByRole('menuitemradio', { name: 'English' });
  await expect(english).not.toHaveAttribute('aria-disabled', 'true');
  // ↓ hasta English y Enter: la misma página, en /en, con <html lang="en">.
  await page.keyboard.press('ArrowDown');
  await expect(english).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/en\/docs\/components\/button$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('h1').first()).toHaveText('Button');
  await expect(page.getByRole('heading', { name: 'Installation' }).first()).toBeVisible();
  // Recordado como el tema: la dirección sin /en lleva a la página en inglés.
  // El script de index.html cambia de página antes de que cargue la primera: se espera la URL.
  await page.goto('/docs/introduction', { waitUntil: 'commit' });
  await expect(page).toHaveURL(/\/en\/docs\/introduction$/, { timeout: 15_000 });
  await expect(page.locator('h1').first()).toHaveText('Introduction', { timeout: 20_000 });
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  // Y de vuelta al español, también con el teclado.
  await page.locator('app-site-header-menus').waitFor({ state: 'attached', timeout: 15_000 });
  await page.getByRole('button', { name: /^EN ?, language: English$/ }).focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('menuitemradio', { name: 'Español' })).toBeVisible();
  await page.keyboard.press('Home');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/docs\/introduction$/);
  await expect(page).not.toHaveURL(/\/en\//);
  await expect(page.locator('html')).toHaveAttribute('lang', 'es');
});

test('menú Idioma: la misma píldora que Tema, sin punto ni check, y los botones separados', async ({
  page,
}, info) => {
  test.skip(isPhone(info.project.name), 'en el teléfono el idioma va en el menú');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await open(page, '/docs/introduction');
  const trigger = page.getByRole('button', { name: /^ES ?, idioma: Español$/ });
  // La cabecera separa los dos botones también cuando ya cargaron los menús.
  const [a, b] = [
    (await trigger.boundingBox())!,
    (await page.getByRole('button', { name: 'Tema: Mimi' }).boundingBox())!,
  ];
  expect(b.x - a.x - a.width).toBeGreaterThanOrEqual(8);
  await trigger.click();
  const group = page.getByRole('menu').getByRole('group', { name: 'Idioma' });
  const spanish = group.getByRole('menuitemradio', { name: 'Español' });
  const english = group.getByRole('menuitemradio', { name: 'English' });
  await expect(spanish.locator('[data-slot="menu-mark"]')).toBeHidden();
  await expect(spanish.locator('[data-slot="check"]')).toBeHidden();
  const pill = group.locator('> [data-slot="pill"]');
  const over = (row: typeof spanish) =>
    expect
      .poll(async () =>
        Math.round(Math.abs((await pill.boundingBox())!.y - (await row.boundingBox())!.y)),
      )
      .toBe(0);
  await over(spanish);
  await expect(pill).toHaveAttribute('data-selected');
  await english.hover();
  await over(english);
  await expect(pill).not.toHaveAttribute('data-selected');
  await page.mouse.move(2, 400);
  await over(spanish);
});

test('buscador: en «Mimi», panel de vidrio con el campo redondo; en «Simple», el de siempre', async ({
  page,
}, info) => {
  test.skip(isPhone(info.project.name), 'el diálogo es de escritorio');
  await open(page, '/docs/introduction');
  const field = page.locator('.cdk-overlay-container [data-slot="search"]');
  await page.locator('[data-slot="search-field"]').click();
  // La mitad del alto del campo en `sm`: 34 px, con su borde (0.11.1).
  await expect(field).toHaveCSS('border-top-left-radius', '17px');
  // La luz es de los componentes, no del sitio: solo la lleva el campo de Command (0.11.1).
  await expect(page.locator('.cdk-overlay-container .mimi-light')).toHaveCount(1);
  await expect(field).toHaveClass(/\bmimi-light\b/);
  await page.keyboard.press('Escape');
  await expect(field).toHaveCount(0);
  await page.getByRole('button', { name: 'Tema: Mimi' }).click();
  await page.getByRole('menuitemradio', { name: /^Simple/ }).click();
  await page.locator('[data-slot="search-field"]').click();
  await expect(field).toHaveCSS('border-top-left-radius', '0px');
});

test('modo: el botón pasa a claro y se recuerda', async ({ page }) => {
  await open(page, '/docs/introduction');
  await page.getByRole('button', { name: 'Cambiar a modo claro' }).click();
  await expect(page.locator('html')).not.toHaveClass(/\bdark\b/);
  await page.reload();
  await expect(page.locator('html')).not.toHaveClass(/\bdark\b/);
  await expect(page.getByRole('button', { name: 'Cambiar a modo oscuro' })).toBeVisible();
});

test('teléfono: Tema (hoja), modo y menú de 44 px; el menú trae la navegación y el idioma', async ({
  page,
}, info) => {
  test.skip(!isPhone(info.project.name), 'solo en los teléfonos');
  await open(page, '/docs/introduction');
  for (const name of ['Buscar componentes', 'Tema: Mimi', 'Cambiar a modo claro', 'Abrir menú']) {
    const box = (await page.getByRole('button', { name }).boundingBox())!;
    expect(box.width, name).toBeGreaterThanOrEqual(44);
    expect(box.height, name).toBeGreaterThanOrEqual(44);
  }
  await page.getByRole('button', { name: 'Tema: Mimi' }).click();
  await expect(page.getByRole('menuitemradio', { name: 'sm' })).toBeVisible();
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Abrir menú' }).click();
  const dialog = page.getByRole('dialog', { name: 'Navegación' });
  await expect(dialog.getByRole('navigation', { name: 'Principal' })).toBeVisible();
  const languages = dialog.getByRole('group', { name: 'Idioma' });
  await expect(languages).toContainText('Español');
  await languages.getByRole('button', { name: 'English' }).click();
  await expect(page).toHaveURL(/\/en\/docs\/introduction$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
});

/**
 * El campo del buscador abierto. Se espera el campo y no el `role="dialog"`: el contenedor del
 * CDK mide 0×0 (el panel de Dialog es `fixed`), y Playwright lo daría por oculto.
 */
const searchBox = (page: import('@playwright/test').Page) =>
  page.getByRole('dialog', { name: 'Buscar en la documentación' }).locator('input');

test('buscador: Ctrl K lo abre, busca sin tildes, Enter navega y Escape devuelve el foco', async ({
  page,
}, info) => {
  test.skip(isPhone(info.project.name), 'el atajo es de teclado físico');
  await open(page, '/docs/introduction');
  await page.locator('app-site-search').waitFor({ state: 'attached', timeout: 15_000 });
  const field = page.locator('[data-slot="search-field"]');
  await expect(field).toContainText(/Ctrl K|⌘ K/);
  await page.keyboard.press('ControlOrMeta+k');
  const dialog = page.getByRole('dialog', { name: 'Buscar en la documentación' });
  await expect(searchBox(page)).toBeFocused();
  await page.keyboard.type('instalacion');
  await expect(dialog.getByRole('option')).toHaveText(['Instalación']);
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/docs\/installation$/);
  await expect(dialog).toHaveCount(0);
  // Con el campo: Escape cierra y el foco vuelve al campo.
  await field.click();
  await expect(searchBox(page)).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(field).toBeFocused();
});

test('buscador en el teléfono: el botón de 44 px abre el diálogo', async ({ page }, info) => {
  test.skip(!isPhone(info.project.name), 'solo en los teléfonos');
  await open(page, '/docs/introduction');
  await page.locator('app-site-search').waitFor({ state: 'attached', timeout: 15_000 });
  await page.getByRole('button', { name: 'Buscar componentes' }).click();
  const dialog = page.getByRole('dialog', { name: 'Buscar en la documentación' });
  await expect(searchBox(page)).toBeVisible();
  await page.keyboard.type('login 01');
  await expect(dialog.getByRole('option')).toHaveText(['Inicio de sesión']);
});

for (const scheme of ['dark', 'light'] as const) {
  test(`axe sin violaciones en el buscador abierto (${scheme})`, async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium', 'axe corre en chromium y android');
    await page.addInitScript((s) => localStorage.setItem('mimi-docs-theme', s), scheme);
    await open(page, '/docs/introduction');
    await page.locator('app-site-search').waitFor({ state: 'attached', timeout: 15_000 });
    const opener = page.getByRole('button', { name: 'Buscar componentes' });
    await (
      (await opener.isVisible()) ? opener : page.locator('[data-slot="search-field"]')
    ).click();
    await expect(searchBox(page)).toBeFocused();
    await page.keyboard.type('but');
    await expect(page.getByRole('option').first()).toBeVisible();
    const violations = await runAxe(page);
    expect(violations, describeViolations(violations)).toEqual([]);
  });

  test(`axe sin violaciones en la cabecera y sus menús (${scheme})`, async ({
    page,
    browserName,
  }) => {
    test.skip(browserName !== 'chromium', 'axe corre en chromium y android');
    await page.addInitScript((s) => localStorage.setItem('mimi-docs-theme', s), scheme);
    await open(page, '/docs/introduction');
    let violations = await runAxe(page, 'header');
    expect(violations, describeViolations(violations)).toEqual([]);
    await page.getByRole('button', { name: 'Tema: Mimi' }).click();
    await expect(page.getByRole('menuitemradio', { name: 'md' })).toBeVisible();
    violations = await runAxe(page);
    expect(violations, describeViolations(violations)).toEqual([]);
  });
}
