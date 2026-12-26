import type { Locator, Page } from '@playwright/test';
import { describeViolations, runAxe } from './axe';
import { expect, test } from './fixtures';

/**
 * El buscador y el menú del sitio en el teléfono (M.50, pedido del usuario): se ven como las hojas
 * de Mimi (separadas de los bordes, redondeadas y con el fondo desenfocado), no como paneles
 * pegados a los bordes. El buscador llena el alto, también con el teclado abierto.
 */
test.use({ siteDefaults: true });

const PHONE = { width: 390, height: 844 };
/** `--mimi-sheet-inset`: lo que la hoja se separa de los bordes. */
const INSET = 8;

test.beforeEach(async ({ page }, info) => {
  if (['chromium', 'firefox', 'webkit'].includes(info.project.name)) {
    await page.setViewportSize(PHONE);
  }
});

const frame = (page: Page) => page.locator('mimi-sheet-frame');

/** Espera a que termine la entrada (mueve la hoja) antes de medir. */
async function settled(locator: Locator) {
  await expect(locator).toHaveAttribute('data-state', 'open');
  await expect
    .poll(() => locator.evaluate((el) => el.getAnimations().length), { timeout: 10_000 })
    .toBe(0);
}

async function visit(page: Page, path = '/docs/introduction') {
  await page.goto(path);
  await expect(page.locator('h1').first()).toBeVisible({ timeout: 20_000 });
}

async function openSearch(page: Page) {
  await visit(page);
  await page.locator('app-site-search').waitFor({ state: 'attached', timeout: 15_000 });
  const button = page.getByRole('button', { name: 'Buscar componentes' });
  await button.click();
  await settled(frame(page));
  return button;
}

/** Lo que separa el pie del borde de la hoja: el relleno de Command (8) y el borde (0.11.1). */
const PANEL_EDGE = 9;
const PANEL_GAP = 6;

/** Los bordes de la hoja, de su lista y de su pie, y lo que se ve del fondo. */
const measure = (page: Page) =>
  page.evaluate(() => {
    const sheet = document.querySelector('mimi-sheet-frame')!;
    const box = (el: Element) => {
      const { left, top, right, bottom, height } = el.getBoundingClientRect();
      return { left, top, right, bottom, height };
    };
    const list = sheet.querySelector('[role="listbox"]');
    const footer = sheet.querySelector('[data-slot="footer"]');
    const search = sheet.querySelector('[data-slot="search"]');
    return {
      width: document.documentElement.clientWidth,
      height: window.innerHeight,
      radius: parseFloat(getComputedStyle(sheet).borderTopLeftRadius),
      sheet: box(sheet),
      list: list && box(list),
      footer: footer && box(footer),
      search: search && box(search),
      scrolls: !!list && list.scrollHeight > list.clientHeight,
    };
  });

/** El teclado del teléfono: deja a la vista solo `height` px (lo que informa `visualViewport`). */
async function showKeyboard(page: Page, height: number) {
  await page.evaluate((visible) => {
    const viewport = window.visualViewport!;
    Object.defineProperty(viewport, 'height', { configurable: true, get: () => visible });
    viewport.dispatchEvent(new Event('resize'));
  }, height);
}

test('buscador: una hoja separada de los bordes, alta, con la lista hasta el pie', async ({
  page,
}) => {
  await openSearch(page);
  const dialog = page.getByRole('dialog', { name: 'Buscar en la documentación' });
  await expect(frame(page)).toHaveAttribute('data-side', 'bottom');
  await expect(frame(page).locator('[data-slot="handle"]')).toBeVisible();
  await expect(dialog.locator('input')).toBeFocused();
  const m = await measure(page);
  expect(m.sheet.left).toBeCloseTo(INSET, 0);
  expect(m.width - m.sheet.right).toBeCloseTo(INSET, 0);
  expect(m.height - m.sheet.bottom).toBeCloseTo(INSET, 0);
  expect(m.radius).toBeGreaterThanOrEqual(12);
  expect(m.sheet.height).toBeGreaterThan(m.height * 0.85);
  expect(m.sheet.height).toBeLessThanOrEqual(m.height * 0.9);
  // La lista llena todo entre el campo y el pie, y el pie va abajo.
  expect(m.scrolls).toBe(true);
  // (con los 6 px que separan el buscador de Command de su lista).
  expect(m.list!.top - m.search!.bottom).toBeCloseTo(PANEL_GAP, 0);
  expect(Math.abs(m.footer!.top - m.list!.bottom)).toBeLessThanOrEqual(2);
  expect(m.sheet.bottom - m.footer!.bottom).toBeCloseTo(PANEL_EDGE, 0);
  expect(m.list!.height).toBeGreaterThan(m.height * 0.6);
});

test('buscador: con pocos resultados no cambia de alto y el pie sigue abajo', async ({ page }) => {
  await openSearch(page);
  const before = await measure(page);
  await page.keyboard.type('date picker');
  await expect(frame(page).getByRole('option')).toHaveCount(1);
  const after = await measure(page);
  expect(after.sheet.height).toBeCloseTo(before.sheet.height, 0);
  expect(after.sheet.bottom - after.footer!.bottom).toBeCloseTo(PANEL_EDGE, 0);
});

test('buscador: con el teclado abierto, la hoja cabe en lo que queda a la vista', async ({
  page,
}) => {
  await openSearch(page);
  const visible = 420;
  await showKeyboard(page, visible);
  await expect
    .poll(async () => (await measure(page)).sheet.bottom, { timeout: 3_000 })
    .toBeLessThanOrEqual(visible - INSET + 1);
  const m = await measure(page);
  expect(m.sheet.top).toBeGreaterThanOrEqual(INSET - 1);
  expect(m.sheet.height).toBeCloseTo(visible - INSET * 2, 0);
  expect(Math.abs(m.footer!.top - m.list!.bottom)).toBeLessThanOrEqual(2);
  expect(m.list!.height).toBeGreaterThan(200);
  // El último resultado se alcanza con el teclado y queda a la vista.
  await page.keyboard.press('End');
  await page.keyboard.press('ArrowUp');
  const active = frame(page).locator('[role="option"][data-active="true"]');
  await expect(active).toBeInViewport();
  expect((await active.boundingBox())!.y).toBeLessThan(visible);
});

test('buscador: Escape y arrastrar hacia abajo la cierran, y el foco vuelve al botón', async ({
  page,
}) => {
  const button = await openSearch(page);
  await page.keyboard.type('but');
  await page.keyboard.press('Escape');
  await expect(frame(page)).toHaveCount(0);
  await expect(button).toBeFocused();

  await button.click();
  await settled(frame(page));
  const handle = (await frame(page).locator('[data-slot="handle"]').boundingBox())!;
  const x = handle.x + handle.width / 2;
  const y = handle.y + handle.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x, y + 150, { steps: 5 });
  await page.mouse.move(x, y + 400, { steps: 5 });
  await page.mouse.up();
  await expect(frame(page)).toHaveCount(0);
  await expect(button).toBeFocused();
});

test('buscador: elegir un resultado navega y cierra la hoja', async ({ page }) => {
  await openSearch(page);
  await page.keyboard.type('date picker');
  await frame(page).getByRole('option', { name: 'Date Picker' }).click();
  await expect(page).toHaveURL(/\/docs\/components\/date-picker$/);
  await expect(frame(page)).toHaveCount(0);
});

test('menú: el Sheet de Mimi desde la izquierda, separado de los bordes', async ({ page }) => {
  await visit(page, '/docs/components/button');
  const button = page.getByRole('button', { name: 'Abrir menú' });
  await expect(button).toHaveAttribute('aria-expanded', 'false');
  await button.click();
  await settled(frame(page));
  // Con el menú abierto, la página queda oculta a los lectores: se busca por su clase.
  await expect(page.locator('app-site-header button[aria-label="Abrir menú"]')).toHaveAttribute(
    'aria-expanded',
    'true',
  );
  const dialog = page.getByRole('dialog', { name: 'Navegación' });
  await expect(frame(page)).toHaveAttribute('data-side', 'left');
  await expect(dialog).toHaveAttribute('aria-modal', 'true');
  const m = await measure(page);
  expect(m.sheet.left).toBeCloseTo(INSET, 0);
  expect(m.sheet.top).toBeCloseTo(INSET, 0);
  expect(m.height - m.sheet.bottom).toBeCloseTo(INSET, 0);
  expect(m.width - m.sheet.right).toBeGreaterThan(40);
  expect(m.radius).toBeGreaterThanOrEqual(12);
  // Lo que ya tenía: la sección actual, el idioma y las páginas.
  await expect(
    dialog.getByRole('navigation', { name: 'Principal' }).locator('[aria-current="true"]'),
  ).toHaveText('Componentes');
  // Lo elegido (la sección y el idioma), con el mismo alto y el mismo violeta suave.
  const section = dialog.getByRole('navigation', { name: 'Principal' }).getByRole('link');
  for (const link of await section.all())
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  const paint = (el: Element) => {
    const style = getComputedStyle(el);
    return [style.backgroundColor, style.color];
  };
  const chosen = await dialog.locator('[aria-current="true"]').evaluate(paint);
  expect(chosen[0]).not.toBe('rgba(0, 0, 0, 0)');
  expect(await dialog.getByRole('group', { name: 'Idioma' }).locator('p').evaluate(paint)).toEqual(
    chosen,
  );
  await expect(dialog.getByRole('group', { name: 'Idioma' })).toContainText('Español');
  await expect(
    dialog.getByRole('navigation', { name: 'Documentación' }).locator('[aria-current="page"]'),
  ).toContainText('Button');
});

test('menú: el foco no sale, Escape lo cierra y vuelve al botón', async ({ page }) => {
  await visit(page);
  const button = page.getByRole('button', { name: 'Abrir menú' });
  await button.click();
  await settled(frame(page));
  // El diálogo, y no solo el marco: en iPhone, Safari no enfoca los enlaces con Tab y el foco cae
  // en el propio role="dialog" (sigue dentro).
  const inside = () =>
    page.evaluate(() => !!document.activeElement?.closest('[role="dialog"][aria-modal="true"]'));
  await expect.poll(inside).toBe(true);
  for (const key of ['Shift+Tab', 'Shift+Tab', 'Shift+Tab', 'Tab', 'Tab', 'Tab', 'Tab']) {
    await page.keyboard.press(key);
    await expect.poll(inside, key).toBe(true);
  }
  await page.keyboard.press('Escape');
  await expect(frame(page)).toHaveCount(0);
  await expect(button).toBeFocused();
  await expect(button).toHaveAttribute('aria-expanded', 'false');
  // El botón de cerrar (44 px) y el fondo también.
  await button.click();
  await settled(frame(page));
  const close = page.getByRole('button', { name: 'Cerrar menú' });
  const box = (await close.boundingBox())!;
  expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(44);
  await close.click();
  await expect(frame(page)).toHaveCount(0);
  await button.click();
  await settled(frame(page));
  await page.mouse.click(page.viewportSize()!.width - 12, 400);
  await expect(frame(page)).toHaveCount(0);
});

test('menú: se cierra al elegir un enlace, también el de la página actual', async ({ page }) => {
  await visit(page);
  const button = page.getByRole('button', { name: 'Abrir menú' });
  await button.click();
  await settled(frame(page));
  await frame(page).getByRole('link', { name: 'Introducción' }).click();
  await expect(frame(page)).toHaveCount(0);
  await button.click();
  await settled(frame(page));
  await frame(page).getByRole('link', { name: 'Componentes' }).click();
  await expect(page).toHaveURL(/\/docs\/components$/);
  await expect(frame(page)).toHaveCount(0);
});

test('menú: al pasar a escritorio se cierra', async ({ page }, info) => {
  test.skip(info.project.name !== 'chromium', 'cambia el tamaño de la ventana');
  await visit(page);
  await page.getByRole('button', { name: 'Abrir menú' }).click();
  await settled(frame(page));
  await page.setViewportSize({ width: 1280, height: 800 });
  await expect(frame(page)).toHaveCount(0);
});

for (const scheme of ['dark', 'light'] as const) {
  test(`axe sin violaciones en el menú abierto (${scheme})`, async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium', 'axe corre en chromium y android');
    await page.addInitScript((s) => localStorage.setItem('mimi-docs-theme', s), scheme);
    await visit(page);
    await page.getByRole('button', { name: 'Abrir menú' }).click();
    await settled(frame(page));
    // El logo de cada modo, y solo ese.
    const logo = frame(page).locator('img:visible');
    await expect(logo).toHaveCount(1);
    await expect(logo).toHaveAttribute(
      'src',
      scheme === 'dark' ? /horizontal-dark\.svg$/ : /horizontal\.svg$/,
    );
    const violations = await runAxe(page);
    expect(violations, describeViolations(violations)).toEqual([]);
  });
}
