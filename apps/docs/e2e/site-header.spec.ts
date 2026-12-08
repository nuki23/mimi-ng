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

test('sin elección: oscuro y sm en todo el sitio (un Button sin size mide 32 px)', async ({
  page,
}, info) => {
  test.skip(isPhone(info.project.name), 'con el dedo, el área táctil cambia la medida');
  await open(page, '/docs/components/button');
  const html = page.locator('html');
  await expect(html).toHaveClass(/\bdark\b/);
  await expect(html).toHaveAttribute('data-size', 'sm');
  const button = page.locator('[data-slot="doc-page"] [data-slot="example"] button').first();
  await expect.poll(async () => (await button.boundingBox())!.height).toBe(32);
});

test('navegación principal: la sección actual con aria-current', async ({ page }, info) => {
  test.skip(isPhone(info.project.name), 'en el teléfono va en el menú');
  await open(page, '/docs/installation');
  const nav = page.getByRole('navigation', { name: 'Principal' });
  await expect(nav.getByRole('link', { name: 'Docs' })).toHaveAttribute('aria-current', 'true');
  await nav.getByRole('link', { name: 'Componentes' }).click();
  await expect(page).toHaveURL(/\/docs\/components\/button$/);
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
  await expect.poll(async () => (await button.boundingBox())!.height).toBe(40);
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
  // Las tres franjas y la descripción en muted.
  await expect(mimi.locator('[data-slot="swatch"] > span')).toHaveCount(3);
  await expect(mimi).toContainText('El de siempre');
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

test('menú Idioma: Español marcado y English desactivado', async ({ page }, info) => {
  test.skip(isPhone(info.project.name), 'en el teléfono el idioma va en el menú');
  await open(page, '/docs/introduction');
  // El nombre empieza por lo visible («ES»); los navegadores ponen o no un espacio antes de la coma.
  await page.getByRole('button', { name: /^ES ?, idioma: Español$/ }).click();
  const menu = page.getByRole('menu');
  await expect(menu.getByRole('menuitemradio', { name: 'Español' })).toHaveAttribute(
    'aria-checked',
    'true',
  );
  await expect(menu.getByRole('menuitemradio', { name: /English/ })).toHaveAttribute(
    'aria-disabled',
    'true',
  );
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
  await expect(dialog.getByRole('group', { name: 'Idioma' })).toContainText('Pronto');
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
