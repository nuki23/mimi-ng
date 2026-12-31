import type { Page } from '@playwright/test';
import { describeViolations, runAxe } from './axe';
import { expect, isPhone, openDoc, test } from './fixtures';

/**
 * El editor de temas (1.0-30): lo que se elige cambia el lienzo y lo que se abre desde él; el sitio
 * (la cabecera y el panel) sigue con su tema, su modo y su tamaño.
 */
const EDITOR = '/docs/theme/editor';

/** Las pruebas largas que no dependen de la pantalla: Chromium ya casi llena su tiempo en la CI. */
const IN_ANDROID = 'la corre android, con el mismo motor';

// La página pinta más de cien componentes, y cada ajuste los cambia todos.
test.describe.configure({ timeout: 90_000 });

async function openEditor(page: Page, scheme: 'light' | 'dark' = 'light', theme = 'mimi') {
  await page.addInitScript(
    ([id, mode]) => {
      localStorage.setItem('mimi-docs-preset', id);
      localStorage.setItem('mimi-docs-theme', mode);
    },
    [theme, scheme],
  );
  await openDoc(page, EDITOR, scheme);
  await expect(page.locator('app-components-4 app-sample').last()).toBeAttached({
    timeout: 20_000,
  });
}

const canvas = (page: Page) => page.locator('[data-slot="canvas"]');

/** Elige una opción de un Toggle Group del panel, por su nombre. */
async function choose(page: Page, group: string, option: string) {
  await page
    .getByRole('radiogroup', { name: group })
    .getByRole('radio', { name: option, exact: true })
    .click();
}

async function startFrom(page: Page, theme: string) {
  await page.locator('#editor-base').click();
  await page.getByRole('option', { name: new RegExp(`^${theme}`) }).click();
  await expect(page.locator('#editor-base')).toContainText(theme);
}

/** El fondo, el texto y la letra con que se pinta algo. */
const look = (page: Page, selector: string) =>
  page
    .locator(selector)
    .first()
    .evaluate((el) => {
      const { backgroundColor, color, fontFamily, borderRadius } = getComputedStyle(el);
      return { backgroundColor, color, fontFamily, borderRadius };
    });

/** Un color del tema en un elemento, calculado por el navegador. */
const token = (page: Page, selector: string, name: string) =>
  page
    .locator(selector)
    .first()
    .evaluate((el, variable) => {
      const probe = document.createElement('i');
      probe.style.color = `var(${variable})`;
      el.append(probe);
      const { color } = getComputedStyle(probe);
      probe.remove();
      return color;
    }, name);

test('el sitio en Pop y el lienzo en Tinta oscuro: cada uno con lo suyo', async ({ page }) => {
  await openEditor(page, 'light', 'pop');
  await expect(page.locator('style#mimi-docs-preset[data-theme="pop"]')).toBeAttached();
  const site = [await look(page, 'app-site-header header'), await look(page, 'app-editor-panel')];
  await startFrom(page, 'Tinta');
  await choose(page, 'Modo', 'Oscuro');
  await choose(page, 'Tamaño', 'lg');

  expect([
    await look(page, 'app-site-header header'),
    await look(page, 'app-editor-panel'),
  ]).toEqual(site);
  await expect(page.locator('html')).not.toHaveClass(/\bdark\b/);
  await expect(page.locator('html')).toHaveAttribute('data-size', 'md');

  await expect(canvas(page)).toHaveAttribute('data-size', 'lg');
  const button = page.locator('app-components-1 button[mimiBtn]').first();
  await expect(button).toHaveCSS('border-top-left-radius', '0px');
  // Ninguna sombra de Pop en el lienzo.
  await expect(button).toHaveCSS('box-shadow', /^none$|^(rgba\(0, 0, 0, 0\) [^,]+(, )?)+$/);
  const [paper, ink] = [
    await token(page, '[data-slot="canvas"]', '--mimi-background'),
    await token(page, '[data-slot="canvas"]', '--mimi-foreground'),
  ];
  await expect(canvas(page)).toHaveCSS('background-color', paper);
  await expect(canvas(page)).toHaveCSS('color', ink);
  expect(paper).not.toBe(await token(page, 'app-editor-panel', '--mimi-background'));
});

test('lo que se abre desde el lienzo sale con su tema, y al salir el sitio queda como estaba', async ({
  page,
}, info) => {
  test.slow();
  await openEditor(page, 'light', 'pop');
  await startFrom(page, 'Tinta');
  await choose(page, 'Modo', 'Oscuro');
  const ink = await token(page, '[data-slot="canvas"]', '--mimi-foreground');
  const button = (name: string) => canvas(page).getByRole('button', { name, exact: true });
  const opened = async (trigger: string, selector: string) => {
    await button(trigger).click();
    const panel = page.locator(selector).last();
    await expect(panel).toBeVisible();
    await expect(panel, trigger).toHaveCSS('color', ink);
    await page.keyboard.press('Escape');
    await expect(page.locator(selector)).toHaveCount(0);
  };
  await opened('Editar proyecto', '[role="dialog"]');
  await opened('Eliminar proyecto', '[role="alertdialog"]');
  await opened('Abrir filtros', '[role="dialog"]');
  await opened('Archivo', '[role="menu"]');
  await opened('Dimensiones', '[role="dialog"]');
  if (!isPhone(info.project.name)) {
    await button('Compartir').last().hover();
    await expect(page.locator('[role="tooltip"]')).toHaveCSS('color', ink);
  }
  await button('Probar la carga').click();
  await expect(page.locator('mimi-loading-overlay')).toHaveCSS('color', ink);
  await expect(page.locator('mimi-loading-overlay')).toHaveCount(0);
  await button('No se envió el correo').click();
  await expect(page.locator('mimi-toaster')).toHaveCSS('color', ink);
  await expect(page.locator('mimi-toaster li')).toBeVisible();

  await page.getByRole('link', { name: /^Temas, volver/ }).click();
  await expect(page).toHaveURL(/\/docs\/theme$/);
  await expect(page.locator('mimi-toaster li')).toHaveCount(0);
  await expect(page.locator('[data-theme-canvas]')).toHaveCount(0);
});

test('el zoom acerca, aleja, vuelve a 100 % y ajusta las cuatro columnas a lo ancho', async ({
  page,
}) => {
  await openEditor(page);
  const zoom = page.getByRole('group', { name: 'Zoom' });
  const level = zoom.getByRole('button', { name: /volver a 100/ });
  const overflow = () => canvas(page).evaluate((el) => el.scrollWidth - el.clientWidth);
  expect(await overflow()).toBeGreaterThan(0);
  await zoom.getByRole('button', { name: 'Acercar' }).click();
  await expect(level).toHaveText('110 %');
  await level.click();
  await expect(level).toHaveText('100 %');
  await zoom.getByRole('button', { name: 'Alejar' }).click();
  await expect(level).toHaveText('90 %');
  await zoom.getByRole('button', { name: 'Ajustar' }).click();
  await expect.poll(overflow).toBeLessThanOrEqual(0);
});

test('la página no se corre hacia los lados', async ({ page }) => {
  await openEditor(page);
  const extra = () =>
    page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
  expect(await extra()).toBe(0);
});

const easy = (page: Page) => page.locator('app-editor-easy');

test('Fácil: cada ajuste cambia el lienzo, y vaciar una medida vuelve a la del tema', async ({
  page,
}) => {
  await openEditor(page);
  const button = page.locator('app-components-1 button[mimiBtn]').first();
  const field = page.locator('app-components-2 input[mimiInput]').first();

  // El radio está encima de su muestra, sin verse.
  await easy(page).getByRole('radio', { name: 'Azul' }).check();
  await expect
    .poll(() => token(page, '[data-slot="canvas"]', '--mimi-primary'))
    .toBe('rgb(25, 91, 255)');
  await choose(page, 'Modo', 'Oscuro');
  await expect
    .poll(() => token(page, '[data-slot="canvas"]', '--mimi-primary'))
    .toBe('rgb(112, 153, 255)');

  const corners = easy(page).getByRole('slider', { name: 'Esquinas' });
  await expect(corners).toHaveAttribute('aria-valuetext', 'Píldora');
  await corners.focus();
  await page.keyboard.press('Home');
  await expect(corners).toHaveAttribute('aria-valuetext', 'Recto');
  await expect(button).toHaveCSS('border-top-left-radius', '0px');
  await expect(field).toHaveCSS('border-top-left-radius', '0px');
  await page.keyboard.press('End');
  await expect(button).not.toHaveCSS('border-top-left-radius', '0px');

  const height = async () => (await field.boundingBox())!.height;
  const normal = await height();
  await choose(page, 'Espacio', 'Amplio');
  await expect.poll(height).toBeGreaterThan(normal);
  await choose(page, 'Espacio', 'Normal');
  await expect.poll(height).toBe(normal);

  await choose(page, 'Tamaño de letra', 'Grande');
  await expect(button).toHaveCSS('font-size', /^15\.5/);
  await choose(page, 'Bordes', '2 px');
  await expect(field).toHaveCSS('border-top-width', '2px');
  await choose(page, 'Sombras', 'Duras');
  await expect(button).toHaveCSS('box-shadow', /3px 3px 0px/);
  await easy(page).getByRole('radio', { name: 'JetBrains Mono' }).check();
  // Firefox y WebKit la devuelven sin comillas.
  await expect(canvas(page)).toHaveCSS('font-family', /^"?JetBrains Mono/);

  const typed = easy(page).getByRole('textbox', { name: 'Alto' });
  await expect(typed).toHaveValue('');
  await expect(typed).toHaveAttribute('placeholder', '44');
  await typed.fill('60');
  await expect.poll(height).toBe(60);
  await easy(page)
    .getByRole('button', { name: /^px: Alto/ })
    .click();
  await expect(typed).toHaveValue('3,75');
  await expect.poll(height).toBe(60);
  await typed.fill('');
  await expect.poll(height).toBe(normal);
});

test('Efectos: «Pocos» deja solo el hundido, y «Ninguno» no deja nada', async ({ page }) => {
  // Con el movimiento reducido, el tema apaga el hundido.
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await openEditor(page);
  const read = (name: string) =>
    canvas(page).evaluate((el, n) => getComputedStyle(el).getPropertyValue(n).trim(), name);
  await choose(page, 'Efectos', 'Pocos');
  await expect.poll(() => read('--mimi-glow-strength')).toBe('0');
  expect(await read('--mimi-glow-rest')).toBe('0');
  expect(await read('--mimi-motion-scale')).toBe('0');
  expect(parseFloat(await read('--mimi-press-scale'))).toBeLessThan(1);
  await choose(page, 'Efectos', 'Ninguno');
  await expect.poll(() => read('--mimi-press-scale')).toBe('1');
  await choose(page, 'Efectos', 'Todos');
  await expect.poll(() => read('--mimi-glow-rest')).toBe('1');
});

const advanced = (page: Page) => page.locator('app-editor-advanced');

/** Pasa a Avanzado y abre un grupo (el primero viene abierto). */
async function openGroup(page: Page, name: string) {
  await choose(page, 'Nivel', 'Avanzado');
  const trigger = advanced(page).getByRole('button', { name });
  if ((await trigger.getAttribute('aria-expanded')) === 'false') await trigger.click();
  await expect(trigger).toHaveAttribute('aria-expanded', 'true');
}

test('Avanzado: un color se elige en el Color Picker, dice su contraste y vuelve al del tema', async ({
  page,
}) => {
  await openEditor(page);
  await openGroup(page, 'Colores');
  const text = page.locator('#color-foreground');
  await expect(page.locator('#ratio-foreground')).toContainText('✓');
  await text.click();
  const value = page.getByRole('textbox', { name: 'Valor del color' });
  await value.fill('#c8c8d0');
  await value.press('Enter');
  await expect(canvas(page)).toHaveCSS('color', 'rgb(200, 200, 208)');
  await expect(page.locator('#ratio-foreground')).toHaveText(/^✗ 1,\d:1, necesita 4,5:1$/);
  await expect(page.locator('app-editor-contrast')).toContainText('Texto (claro): 1,');
  await page.keyboard.press('Escape');
  await expect(text).toContainText('#c8c8d0');

  // Solo cambió el claro.
  await choose(page, 'Modo', 'Oscuro');
  await expect(page.locator('#ratio-foreground')).toContainText('✓');
  await choose(page, 'Modo', 'Claro');
  await advanced(page)
    .getByRole('button', { name: 'Texto: volver al valor del tema', exact: true })
    .click();
  await expect(page.locator('#ratio-foreground')).toContainText('✓');
  await expect(canvas(page)).not.toHaveCSS('color', 'rgb(200, 200, 208)');
});

test('Avanzado: esquinas, efectos y medidas, cada una con lo suyo, y Fácil no pierde nada', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await openEditor(page);
  const button = page.locator('app-components-1 button[mimiBtn]').first();
  const field = page.locator('app-components-2 input[mimiInput]').first();
  const read = (name: string) =>
    canvas(page).evaluate((el, n) => getComputedStyle(el).getPropertyValue(n).trim(), name);
  await easy(page).getByRole('radio', { name: 'Verde' }).check();

  await openGroup(page, 'Esquinas por componente');
  await choose(page, 'Botones', 'Recto');
  await expect(button).toHaveCSS('border-top-left-radius', '0px');
  await expect(field).not.toHaveCSS('border-top-left-radius', '0px');

  await openGroup(page, 'Efectos');
  const effect = (name: string) => advanced(page).getByRole('switch', { name });
  await effect('Luz que sigue al mouse').click();
  await expect.poll(() => read('--mimi-glow-strength')).toBe('0');
  expect(await read('--mimi-glow-rest')).toBe('0');
  expect(parseFloat(await read('--mimi-highlight-motion'))).toBeGreaterThan(0);
  await effect('Píldora que se desliza en las listas').click();
  await expect.poll(async () => parseFloat(await read('--mimi-highlight-motion'))).toBe(0);
  await effect('Se hunde al presionar').click();
  await expect.poll(() => read('--mimi-press-scale')).toBe('1');
  await effect('Movimiento').click();
  await expect.poll(() => read('--mimi-motion-scale')).toBe('0');

  await openGroup(page, 'Medidas exactas');
  const measure = (name: string) => advanced(page).getByRole('textbox', { name });
  await measure('Esquinas de los campos').fill('3');
  await expect(field).toHaveCSS('border-top-left-radius', '3px');
  await measure('Alto de botones y campos (md)').fill('52');
  await expect.poll(async () => (await field.boundingBox())!.height).toBe(52);
  await advanced(page)
    .getByRole('button', { name: 'Alto de botones y campos (md): volver al valor del tema' })
    .click();
  await expect(measure('Alto de botones y campos (md)')).toHaveValue('');
  await expect.poll(async () => (await field.boundingBox())!.height).toBe(44);

  const before = await page.evaluate(() =>
    [...document.querySelectorAll('style[data-mimi-scoped]')].map((s) => s.textContent),
  );
  await choose(page, 'Nivel', 'Fácil');
  await expect(easy(page).getByRole('radio', { name: 'Verde' })).toBeChecked();
  await choose(page, 'Nivel', 'Avanzado');
  await openGroup(page, 'Medidas exactas');
  await expect(measure('Esquinas de los campos')).toHaveValue('3');
  expect(
    await page.evaluate(() =>
      [...document.querySelectorAll('style[data-mimi-scoped]')].map((s) => s.textContent),
    ),
  ).toEqual(before);
});

for (const scheme of ['light', 'dark'] as const) {
  test(`axe sin violaciones: Avanzado con todo abierto, ${scheme}`, async ({
    page,
    browserName,
  }) => {
    test.skip(browserName !== 'chromium', 'axe corre en chromium y android');
    test.slow();
    await openEditor(page, scheme);
    await choose(page, 'Nivel', 'Avanzado');
    const triggers = advanced(page).locator('[data-slot="accordion-trigger"][aria-expanded=false]');
    while ((await triggers.count()) > 0) await triggers.first().click();
    const violations = await runAxe(page);
    expect(violations, describeViolations(violations)).toEqual([]);
  });
}

/** El CSS que pinta los cambios en el lienzo, con las variables de cada bloque en orden. */
const canvasCss = (page: Page) =>
  page.evaluate(() =>
    [...document.querySelectorAll('style[data-mimi-scoped]')]
      .map((style) => style.textContent)
      .filter((css) => css.includes(':not([data-theme-probe])'))
      .flatMap((css) => css.split('}'))
      .map((block) => block.trim().split('\n'))
      .map(([selector, ...lines]) => [selector, ...lines.sort()].join('\n'))
      .join('\n'),
  );

test('copiar y pegar da el mismo tema, en los dos formatos; Restablecer se deshace', async ({
  page,
}) => {
  await openEditor(page);
  await startFrom(page, 'Nube');
  await easy(page).getByRole('radio', { name: 'Petróleo' }).check();
  await choose(page, 'Espacio', 'Compacto');
  await choose(page, 'Sombras', 'Duras');
  await expect(page.locator('app-editor-contrast')).toContainText('se ven bien');
  const css = await canvasCss(page);
  expect(css).toContain('--mimi-primary: #0e7490');

  const button = (name: string | RegExp) => page.getByRole('button', { name, exact: true });
  const copied: string[] = [];
  const take = page.locator('app-editor-take');
  await take.getByRole('button', { name: 'Copiar' }).click();
  const dialog = page.getByRole('dialog', { name: 'Llévate tu tema' });
  await expect(dialog).toContainText('ng g mimi-theme nube');
  await expect(dialog).toContainText('@fontsource/poppins');
  for (const format of ['CSS', 'Preset tipado']) {
    await choose(page, 'Formato', format);
    const code = dialog.locator('app-code-block[data-format] pre');
    await expect(code).toHaveAttribute('aria-label', format);
    copied.push(await code.innerText());
  }
  expect(copied[0]).toContain(':root:root');
  expect(copied[1]).toContain('...MIMI_THEME_NUBE');
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);

  await take.getByRole('button', { name: /^Restablecer/ }).click();
  await expect(take).toContainText('Reemplazaste el tema que tenías.');
  await expect.poll(() => canvasCss(page)).not.toContain('--mimi-primary');
  await button('Deshacer').click();
  await expect(take.getByRole('button', { name: /^Restablecer/ })).toBeFocused();
  await expect.poll(() => canvasCss(page)).toBe(css);

  for (const text of copied) {
    await startFrom(page, 'Pop');
    await button('Pegar tema').click();
    await page.getByRole('textbox', { name: 'Tu tema' }).fill(text);
    await button('Aplicar').click();
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(page.locator('#editor-base')).toContainText('Nube');
    await expect.poll(() => canvasCss(page)).toBe(css);
  }
});

for (const width of [390, 320]) {
  test(`a ${width} px: el panel arriba, el lienzo debajo y nada se corre hacia los lados`, async ({
    page,
  }, info) => {
    test.skip(info.project.name === 'chromium', IN_ANDROID);
    await page.setViewportSize({ width, height: 844 });
    await openEditor(page);
    /** Cuánto se pasa la página del ancho de la pantalla. */
    const extra = () =>
      page.evaluate(() => {
        scrollTo(1000, scrollY);
        const moved = scrollX;
        scrollTo(0, scrollY);
        const { scrollWidth, clientWidth } = document.documentElement;
        return Math.max(moved, scrollWidth - clientWidth);
      });
    const box = async (selector: string) => (await page.locator(selector).boundingBox())!;
    expect(await extra()).toBe(0);
    const [panel, samples] = [await box('app-editor-panel'), await box('app-editor-canvas')];
    expect(samples.y).toBeGreaterThanOrEqual(panel.y + panel.height);

    await choose(page, 'Nivel', 'Avanzado');
    for (const group of ['Colores', 'Esquinas por componente', 'Medidas exactas (px o rem)']) {
      await openGroup(page, group);
      expect(await extra(), group).toBe(0);
    }
    const [zoom, pages] = [
      page.getByRole('group', { name: 'Zoom' }),
      page.getByRole('group', { name: 'Páginas de ejemplos' }),
    ];
    const [a, b] = [(await zoom.boundingBox())!, (await pages.boundingBox())!];
    expect(a.x + a.width <= b.x || a.y + a.height <= b.y || b.y + b.height <= a.y).toBe(true);
    for (const name of ['02, Pantallas', '03, Formularios y datos']) {
      await pages.getByRole('button', { name }).click();
      await expect(canvas(page).getByRole('heading', { level: 2 })).toHaveText(name.slice(4));
      expect(await extra(), name).toBe(0);
    }
    for (const name of ['Copiar', 'Pegar tema']) {
      await page.locator('app-editor-take').getByRole('button', { name }).click();
      const dialog = (await page.getByRole('dialog').boundingBox())!;
      expect(dialog.x).toBeGreaterThanOrEqual(0);
      expect(dialog.x + dialog.width).toBeLessThanOrEqual(width);
      expect(await extra(), name).toBe(0);
      await page.keyboard.press('Escape');
      await expect(page.getByRole('dialog')).toHaveCount(0);
    }
  });
}

const primary = (page: Page) => token(page, '[data-slot="canvas"]', '--mimi-primary');
const PETROL = 'rgb(14, 116, 144)';

test('el tema se guarda solo: al recargar, al volver y en la dirección, para compartirlo', async ({
  page,
  browser,
}) => {
  await openEditor(page);
  expect(new URL(page.url()).hash).toBe('');
  await startFrom(page, 'Tinta');
  await easy(page).getByRole('radio', { name: 'Petróleo' }).check();
  await expect.poll(() => primary(page)).toBe(PETROL);
  const css = await canvasCss(page);
  await expect.poll(() => new URL(page.url()).hash.length).toBeGreaterThan(200);
  const link = page.url();

  await page.reload();
  await expect.poll(() => canvasCss(page)).toBe(css);
  await expect(page.locator('#editor-base')).toContainText('Tinta');

  // A otra página del sitio y de vuelta, sin la dirección.
  await page.locator('app-editor-panel').getByRole('link').click();
  await expect(page).toHaveURL(/\/docs\/theme$/);
  await openDoc(page, EDITOR, 'light');
  await expect.poll(() => canvasCss(page)).toBe(css);
  await expect.poll(() => page.url()).toBe(link);

  // En otro navegador, que ya tenía su propio tema: manda la dirección, y el suyo se recupera.
  const other = await browser.newContext({ locale: 'es' });
  const guest = await other.newPage();
  await openEditor(guest);
  await easy(guest).getByRole('radio', { name: 'Rojo' }).check();
  await expect.poll(() => new URL(guest.url()).hash.length).toBeGreaterThan(200);
  const own = await canvasCss(guest);
  await guest.goto('about:blank');
  await guest.goto(link);
  await expect.poll(() => canvasCss(guest)).toBe(css);
  // Mirarlo no pisa el suyo: también se recupera después de recargar. El editor guarda a los 300 ms
  // del último cambio y aquí no debe guardar nada: no hay condición que esperar, solo el tiempo. Si
  // la máquina va lenta, la prueba no falla por eso.
  await guest.waitForTimeout(600);
  await guest.reload();
  await expect.poll(() => canvasCss(guest)).toBe(css);
  await guest.getByRole('button', { name: 'Deshacer' }).click();
  await expect.poll(() => canvasCss(guest)).toBe(own);
  // Y con el editor abierto, una dirección pegada encima (cuando la suya ya es otra).
  await expect.poll(() => guest.url()).not.toBe(link);
  await guest.evaluate((hash) => (location.hash = hash), new URL(link).hash);
  await expect.poll(() => canvasCss(guest)).toBe(css);
  await other.close();
});

test('una dirección maliciosa: solo quedan variables conocidas con un valor permitido', async ({
  page,
}, info) => {
  test.skip(info.project.name === 'chromium', IN_ANDROID);
  const bad = [
    'url(https://malo.test/x.png)',
    '#fff}</style><img src=x onerror="window.pwned=1">',
    '#fff;} body{display:none} a{color:red',
    '#fff}@import "https://malo.test/a.css";{',
    'var(--otra,url(https://malo.test/y.png))',
  ];
  const requests: string[] = [];
  page.on('request', (request) => requests.push(request.url()));
  for (const value of bad) {
    const values = {
      card: value,
      'font-sans': value,
      'brand-gradient': value,
      'x}body{display:none}a{color': value,
      primary: '#0e7490',
    };
    const text = Buffer.from(
      JSON.stringify({ b: 'nube', l: values, d: values, o: [value] }),
    ).toString('base64url');
    await page.goto('about:blank');
    await page.goto(`${EDITOR}#t=${text}`);
    await expect(page.locator('#editor-base')).toContainText('Nube');
    await expect.poll(() => primary(page)).toBe(PETROL);
    const names = (await canvasCss(page)).match(/--mimi-[\w-]+(?=:)/g);
    expect([...new Set(names)]).toEqual(['--mimi-primary']);
    await expect(page.locator('app-editor-panel')).toBeVisible();
    // Lo que se vuelve a guardar ya está limpio.
    await expect.poll(() => page.url()).not.toContain(text);
  }
  for (const hash of ['#t=', '#t=<b>', '#t=AAAA', `#t=${'A'.repeat(70_000)}`]) {
    await page.goto('about:blank');
    await page.goto(EDITOR + hash);
    await expect(page.locator('#editor-base')).toContainText('Nube');
  }
  expect(await page.evaluate(() => 'pwned' in window)).toBe(false);
  expect(requests.filter((url) => url.includes('malo.test'))).toEqual([]);
});

test('Pegar tema dice lo que no entendió, no lo ejecuta y aplica lo demás', async ({ page }) => {
  await openEditor(page);
  await page.getByRole('button', { name: 'Pegar tema' }).click();
  const dialog = page.getByRole('dialog', { name: 'Pegar tema' });
  const text = dialog.getByRole('textbox', { name: 'Tu tema' });
  await text.fill('hola');
  await dialog.getByRole('button', { name: 'Aplicar' }).click();
  await expect(dialog.getByRole('status')).toContainText('Tu tema sigue igual.');
  await text.fill(
    '--mimi-primary: #0e7490; --inventada: 3px; --mimi-card: url(x)}</style><img src=x onerror="window.pwned=1">',
  );
  await dialog.getByRole('button', { name: 'Aplicar' }).click();
  await expect(dialog.getByRole('status')).toContainText('--inventada: 3px');
  await expect(dialog.getByRole('status')).toContainText('--mimi-card: url(x)');
  await dialog.getByRole('button', { name: 'Cerrar' }).first().click();
  await expect
    .poll(() => token(page, '[data-slot="canvas"]', '--mimi-primary'))
    .toBe('rgb(14, 116, 144)');
  expect(await page.evaluate(() => 'pwned' in window)).toBe(false);
});

for (const scheme of ['light', 'dark'] as const) {
  test(`axe sin violaciones: Copiar y Pegar tema, ${scheme}`, async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium', 'axe corre en chromium y android');
    await openEditor(page, scheme);
    await startFrom(page, 'Tinta');
    await choose(page, 'Bordes', '2 px');
    for (const name of ['Copiar', 'Pegar tema']) {
      await page.locator('app-editor-take').getByRole('button', { name }).click();
      await expect(page.getByRole('dialog')).toBeVisible();
      const violations = await runAxe(page);
      expect(violations, describeViolations(violations)).toEqual([]);
      await page.keyboard.press('Escape');
      await expect(page.getByRole('dialog')).toHaveCount(0);
    }
  });
}

for (const [index, theme] of ['Mimi', 'Tinta', 'Pop'].entries()) {
  test(`«Sorpréndeme» siempre da un tema que se lee, en los dos modos: ${theme}`, async ({
    page,
    browserName,
  }) => {
    test.skip(browserName !== 'chromium', 'axe corre en chromium y android');
    test.setTimeout(120_000);
    await openEditor(page);
    // Al azar, pero siempre igual, y distinto en cada tema.
    await page.evaluate((seed) => {
      let state = seed;
      Math.random = () => (state = (state * 1103515245 + 12345) % 2147483648) / 2147483648;
    }, 20261227 + index);
    if (theme !== 'Mimi') await startFrom(page, theme);
    for (const mode of ['Claro', 'Oscuro']) {
      await choose(page, 'Modo', mode);
      const before = await token(page, '[data-slot="canvas"]', '--mimi-primary');
      await easy(page).getByRole('button', { name: 'Sorpréndeme' }).click();
      await expect
        .poll(() => token(page, '[data-slot="canvas"]', '--mimi-primary'), { message: theme })
        .not.toBe(before);
      await expect(page.locator('app-editor-contrast')).toContainText('se ven bien');
      // En el teléfono, la cabecera fija taparía a medias lo que quede debajo de ella.
      await page.evaluate(() => scrollTo(0, 0));
      const violations = await runAxe(page);
      expect(violations, `${theme}, ${mode}\n${describeViolations(violations)}`).toEqual([]);
    }
  });
}

// ── Hallazgos de las revisiones del 27/12/2026 ──

test('Peligro también es el color de los errores: el aviso lo nombra si no se lee', async ({
  page,
}) => {
  await openEditor(page);
  await page.getByRole('button', { name: 'Pegar tema' }).click();
  await page.getByRole('textbox', { name: 'Tu tema' }).fill('--mimi-destructive: #ffcc00');
  await page.getByRole('button', { name: 'Aplicar' }).click();
  const summary = page.locator('app-editor-contrast');
  await expect(summary.getByRole('listitem').first()).toHaveText(
    /^Mensajes de error \(color de peligro\) \(claro\): 1,\d:1/,
  );
  await expect(summary.getByRole('status')).not.toContainText('se ven bien');
});

test('la píldora de una lista sigue al tema y al modo del lienzo', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await openEditor(page);
  const pill = page.locator('app-components-1 [role="tree"] [data-slot="pill"]').first();
  const colors = () =>
    pill.evaluate((el) => {
      const probe = document.createElement('i');
      probe.style.backgroundColor = 'var(--mimi-selected-bg)';
      el.closest('[data-theme-canvas]')!.append(probe);
      const wanted = getComputedStyle(probe).backgroundColor;
      probe.remove();
      return [getComputedStyle(el).backgroundColor, wanted];
    });
  const same = async () => {
    const [painted, wanted] = await colors();
    return painted === wanted;
  };
  await expect.poll(same).toBe(true);
  const [violet] = await colors();
  await easy(page).getByRole('radio', { name: 'Verde' }).check();
  await expect.poll(same).toBe(true);
  expect((await colors())[0]).not.toBe(violet);
  await choose(page, 'Modo', 'Oscuro');
  await expect.poll(same).toBe(true);
});

test('las medidas aceptan la unidad escrita y dicen lo que no se pudo usar', async ({ page }) => {
  await openEditor(page);
  const field = easy(page).getByRole('textbox', { name: 'Alto' });
  const height = () => read('--mimi-control-height');
  const read = (name: string) =>
    canvas(page).evaluate((el, n) => getComputedStyle(el).getPropertyValue(n).trim(), name);
  await field.pressSequentially('3rem');
  await expect.poll(height).toBe('3rem');
  await field.blur();
  await expect(field).toHaveValue('3');
  await expect(easy(page).getByRole('button', { name: /^rem: Alto/ })).toBeVisible();
  await field.fill('500px');
  await expect(field).toHaveAccessibleDescription(/^El máximo es 120 px\./);
  await expect.poll(height).toBe('120px');
  await field.fill('abc');
  await field.blur();
  await expect(field).toHaveAccessibleDescription(/^«abc» no es una medida\./);
  await expect(field).toHaveValue('120');
  await field.fill('');
  await expect(field).toHaveAccessibleDescription(/^En px o rem\./);
});

test('lo que reemplaza el tema se anuncia, siempre y con la página a la vista', async ({
  page,
}) => {
  await openEditor(page);
  // Lo que oye un lector de pantalla: el texto nuevo, si nada lo tapa.
  await page.evaluate(() => {
    const status = document.querySelector('app-editor-take > [role="status"]')!;
    const heard: string[] = ((window as unknown as { heard: string[] }).heard = []);
    new MutationObserver(() => {
      const text = status.textContent!.trim();
      if (text) heard.push((status.closest('[aria-hidden="true"]') ? 'tapado: ' : '') + text);
    }).observe(status, { childList: true, characterData: true, subtree: true });
  });
  const heard = (count: number) =>
    expect
      .poll(() => page.evaluate(() => (window as unknown as { heard: string[] }).heard))
      .toHaveLength(count);
  const last = () =>
    page.evaluate(() => (window as unknown as { heard: string[] }).heard.at(-1) ?? '');
  const take = page.locator('app-editor-take');

  await easy(page).getByRole('radio', { name: 'Verde' }).check();
  await easy(page).getByRole('button', { name: 'Sorpréndeme' }).click();
  await heard(1);
  expect(await last()).toContain('Con «Deshacer» lo recuperas.');
  // Dos veces lo mismo: se oye las dos.
  for (const count of [2, 3]) {
    await easy(page).getByRole('radio', { name: 'Verde' }).check();
    await take.getByRole('button', { name: /^Restablecer/ }).click();
    await heard(count);
    expect(await last()).toBe('Tema restablecido: Mimi, sin cambios.');
  }
  await take.getByRole('button', { name: 'Pegar tema' }).click();
  await page.getByRole('textbox', { name: 'Tu tema' }).fill('hola');
  await page.getByRole('button', { name: 'Aplicar' }).click();
  const text = page.getByRole('textbox', { name: 'Tu tema' });
  await expect(text).toBeFocused();
  await expect(text).toHaveAttribute('aria-invalid', 'true');
  await expect(text).toHaveAccessibleDescription(/Tu tema sigue igual\./);
  await text.fill('--mimi-ring: #0e7490');
  await page.getByRole('button', { name: 'Aplicar' }).click();
  await heard(4);
  expect(await last()).toBe('Tema aplicado: parte de Mimi, con 1 valor.');
});

test('con Tab: del panel a los controles del lienzo, y nada con el foco queda tapado', async ({
  page,
  browserName,
}, info) => {
  test.skip(isPhone(info.project.name) || browserName === 'webkit', 'recorrido con teclado físico');
  await page.setViewportSize({ width: 1280, height: 720 });
  await openEditor(page);
  await page.locator('app-editor-take').getByRole('button', { name: 'Copiar' }).focus();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Alejar' })).toBeFocused();
  await expect(page.locator('app-editor-panel [role="region"][tabindex="0"]')).toHaveAttribute(
    'aria-label',
    /^Ajustes/,
  );
  await canvas(page).focus();
  const covered: string[] = [];
  for (let i = 0; i < 120; i++) {
    await page.keyboard.press('Tab');
    const state = await page.evaluate(() => {
      const el = document.activeElement!;
      if (!el.closest('[data-slot="canvas"]')) return null;
      const { left, top, width, height } = el.getBoundingClientRect();
      const bars = document.querySelectorAll('app-editor-canvas > div > [role="group"]');
      const hidden = [...bars].some((bar) => {
        const box = bar.getBoundingClientRect();
        return (
          left >= box.left &&
          left + width <= box.right &&
          top >= box.top &&
          height > 0 &&
          top + height <= box.bottom
        );
      });
      return hidden ? `${el.tagName} ${el.textContent!.trim().slice(0, 30)}` : '';
    });
    if (state === null) break;
    if (state) covered.push(state);
  }
  expect(covered).toEqual([]);
});

test('en alto contraste se distinguen los colores y lo elegido', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'solo Chromium lo emula');
  await page.emulateMedia({ forcedColors: 'active' });
  await openEditor(page);
  await easy(page).getByRole('radio', { name: 'Verde' }).check();
  const swatches = await easy(page)
    .locator('fieldset')
    .first()
    .locator('label')
    .evaluateAll((els) =>
      els.map((el) => [getComputedStyle(el).backgroundColor, getComputedStyle(el).boxShadow]),
    );
  expect(new Set(swatches.map(([color]) => color)).size).toBe(7);
  expect(swatches.filter(([, ring]) => ring !== 'none')).toHaveLength(1);
  const edges = (selector: string) =>
    page.locator(selector).evaluateAll((els) => els.map((el) => getComputedStyle(el).borderColor));
  for (const selector of [
    'app-editor-easy label:has([name="editor-font"])',
    'app-editor-canvas button[aria-pressed]',
  ]) {
    const all = await edges(selector);
    expect(new Set(all).size, selector).toBe(2);
  }
});

test('en el teléfono, con la letra al doble, los controles del lienzo caben', async ({
  page,
}, info) => {
  test.skip(info.project.name === 'chromium', IN_ANDROID);
  await page.setViewportSize({ width: 390, height: 844 });
  await openEditor(page);
  await page.addStyleTag({ content: 'html { font-size: 200%; }' });
  const box = (await page.getByRole('group', { name: 'Zoom' }).boundingBox())!;
  expect(box.x).toBeGreaterThanOrEqual(0);
  expect(box.x + box.width).toBeLessThanOrEqual(390);
});

/** Las páginas 02 y 03: su botón y su última columna. */
const SAMPLES = [
  { button: '02, Pantallas', last: 'app-screens-3' },
  { button: '03, Formularios y datos', last: 'app-forms-4' },
];

test('las páginas de ejemplos se descargan al abrirlas, y ninguna pieza se sale de su tarjeta', async ({
  page,
  errors,
}) => {
  test.slow();
  const files: string[] = [];
  page.on('response', (response) => files.push(response.url()));
  await openEditor(page);
  // Hasta que no llegue nada más (en Firefox, `networkidle` puede no llegar nunca).
  let seen = -1;
  const quiet = () => seen === (seen = files.length);
  await expect.poll(quiet, { intervals: [1000] }).toBe(true);
  const outside = () =>
    page.locator('app-sample').evaluateAll((cards) =>
      cards.flatMap((card) => {
        const box = card.getBoundingClientRect();
        return [...card.querySelectorAll('*')]
          .filter((el) => {
            const { left, right, width } = el.getBoundingClientRect();
            return width > 1 && (left < box.left - 1 || right > box.right + 1);
          })
          .map((el) => `${card.textContent!.trim().slice(0, 24)} > ${el.tagName}`);
      }),
    );
  expect(await outside()).toEqual([]);
  for (const { button, last } of SAMPLES) {
    files.length = 0;
    await page.getByRole('button', { name: button }).click();
    await expect(page.locator(`${last} app-sample`).last()).toBeAttached();
    expect(files.filter((url) => url.endsWith('.js')).length, button).toBeGreaterThan(0);
    await expect(page.getByRole('button', { name: button })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(await outside(), button).toEqual([]);
  }
  expect(errors).toEqual([]);
});

// Cada tema en un modo y Mimi en los dos: el contraste de cada tema, en los dos, lo miden
// `contrast.spec.ts` (ui-core) y «Estados» (`themes.spec.ts`). Los doce pasaron el 27/12/2026.
const AXE: Readonly<Record<string, readonly string[]>> = {
  Mimi: ['Claro', 'Oscuro'],
  Mono: ['Oscuro'],
  Simple: ['Claro'],
  Nube: ['Oscuro'],
  Tinta: ['Claro'],
  Pop: ['Oscuro'],
};
for (const [theme, modes] of Object.entries(AXE)) {
  for (const mode of modes) {
    test(`axe sin violaciones: editor, ${theme}, ${mode}`, async ({ page }, info) => {
      test.skip(info.project.name !== 'chromium', 'una vez basta: el lienzo mide siempre lo mismo');
      test.setTimeout(180_000);
      await openEditor(page, mode === 'Claro' ? 'dark' : 'light');
      if (theme !== 'Mimi') await startFrom(page, theme);
      await choose(page, 'Modo', mode);
      let violations = await runAxe(page);
      expect(violations, describeViolations(violations)).toEqual([]);
      for (const { button, last } of SAMPLES) {
        await page.getByRole('button', { name: button }).click();
        await expect(page.locator(`${last} app-sample`).last()).toBeAttached();
        violations = await runAxe(page);
        expect(violations, `${button}\n${describeViolations(violations)}`).toEqual([]);
      }
    });
  }
}
