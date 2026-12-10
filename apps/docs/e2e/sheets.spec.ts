import type { Locator, Page } from '@playwright/test';
import { describeViolations, runAxe } from './axe';
import { expect, test } from './fixtures';

/**
 * Select y Dropdown Menu en la hoja del teléfono (08/12/2026, informe del usuario: «el menú
 * flotante no ocupa toda la vista y no es como las opciones del Select»). Los criterios son las
 * medidas del informe `docs/auto/diseno-3a-2026-12-08.md` («Segunda pasada», punto 2): la hoja de
 * borde a borde, los ítems del menú como las opciones (44 px, 14 px, a la izquierda, la marca a la
 * derecha) y la lista larga que se desplaza sola, con la cabecera fija.
 */
const PHONE = { width: 390, height: 844 };

test.beforeEach(async ({ page }, testInfo) => {
  test.skip(
    !['chromium', 'android'].includes(testInfo.project.name),
    'la hoja se mide en Chromium (390 px) y en Android',
  );
  if (testInfo.project.name === 'chromium') await page.setViewportSize(PHONE);
});

const sheet = (page: Page) => page.locator('mimi-sheet-frame');

async function open(page: Page, path: string, trigger: (page: Page) => Locator, scheme = 'light') {
  await page.addInitScript((s) => localStorage.setItem('mimi-docs-theme', s), scheme);
  await page.goto(path);
  await expect(page.locator('h1').first()).toBeVisible({ timeout: 20_000 });
  const button = trigger(page);
  await button.scrollIntoViewIfNeeded();
  await button.click();
  await expect(sheet(page)).toHaveAttribute('data-state', 'open');
  // La animación de entrada (0,42 s) mueve la hoja: se mide al terminar.
  await expect
    .poll(() => sheet(page).evaluate((el) => el.getAnimations().length), { timeout: 3_000 })
    .toBe(0);
  return button;
}

const menuTrigger = (page: Page) =>
  page.locator('main button[aria-haspopup="menu"]', { hasText: 'Vista' }).first();
const longSelect = (page: Page) => page.locator('#select-long');
const longSearchSelect = (page: Page) => page.locator('#select-long-search');

/** Lo que mide el informe, en la hoja abierta. */
async function metrics(page: Page, item: string) {
  return page.evaluate((selector) => {
    const frame = document.querySelector('mimi-sheet-frame')!.getBoundingClientRect();
    const el = document.querySelector<HTMLElement>(`mimi-sheet-frame ${selector}`)!;
    const style = getComputedStyle(el);
    return {
      viewport: document.documentElement.clientWidth,
      innerHeight: window.innerHeight,
      left: frame.left,
      width: frame.width,
      bottom: frame.bottom,
      itemHeight: el.getBoundingClientRect().height,
      fontSize: style.fontSize,
      textAlign: style.textAlign,
      padding: `${style.paddingLeft} ${style.paddingRight}`,
    };
  }, item);
}

test('Dropdown Menu en la hoja: de borde a borde y con los ítems como las opciones de Select', async ({
  page,
}) => {
  await open(page, '/docs/components/select', longSelect);
  const option = await metrics(page, '[role="option"]');
  await page.keyboard.press('Escape');
  await expect(sheet(page)).toHaveCount(0);

  await open(page, '/docs/components/dropdown-menu', menuTrigger);
  const item = await metrics(page, '[role="menuitemcheckbox"]');
  for (const m of [option, item]) {
    expect(m.left).toBe(0);
    expect(m.width).toBe(m.viewport);
    expect(Math.round(m.bottom)).toBe(m.innerHeight);
    expect(['left', 'start']).toContain(m.textAlign);
  }
  expect(item.itemHeight).toBe(44);
  expect(item.itemHeight).toBe(option.itemHeight);
  expect(item.fontSize).toBe(option.fontSize);
  expect(item.padding).toBe(option.padding);
  // La marca de la casilla, a la derecha del texto (donde Select pone la suya).
  const checked = sheet(page).locator('[role="menuitemcheckbox"][aria-checked="true"]').first();
  const markX = await checked
    .locator('[data-slot="menu-mark"]')
    .evaluate((e) => e.getBoundingClientRect().left);
  const labelX = await checked
    .locator('span')
    .nth(1)
    .evaluate((e) => e.getBoundingClientRect().left);
  expect(markX).toBeGreaterThan(labelX);
});

test('Select con 60 opciones en la hoja: la lista se desplaza sola y abre en la opción 50', async ({
  page,
}) => {
  await open(page, '/docs/components/select', longSelect);
  const list = sheet(page).getByRole('listbox');
  await expect(sheet(page).getByRole('option', { name: 'Puerto Rico' })).toBeInViewport();
  const scroll = await list.evaluate((el) => ({
    scrolls: el.scrollHeight > el.clientHeight,
    hint: getComputedStyle(el).backgroundImage,
  }));
  expect(scroll.scrolls).toBe(true);
  expect(scroll.hint).toContain('gradient');
  // El cuerpo de la hoja no se desplaza: solo la lista.
  const body = sheet(page).locator('[data-slot="body"]');
  expect(await body.evaluate((el) => el.scrollHeight <= el.clientHeight + 1)).toBe(true);
  const title = sheet(page).locator('[data-slot="title"]');
  const titleTop = await title.evaluate((el) => el.getBoundingClientRect().top);
  // Teclado: Fin y Inicio llevan la lista hasta la opción activa.
  await page.keyboard.press('End');
  await expect(sheet(page).getByRole('option', { name: 'Venezuela' })).toBeInViewport();
  expect(await title.evaluate((el) => el.getBoundingClientRect().top)).toBe(titleTop);
  await page.keyboard.press('Home');
  await expect(sheet(page).getByRole('option', { name: 'Alemania' })).toBeInViewport();
  // La página de atrás no se desplaza.
  const before = await page.evaluate(() => window.scrollY);
  await page.mouse.wheel(0, 600);
  expect(await page.evaluate(() => window.scrollY)).toBe(before);
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).overflow)).toBe(
    'hidden',
  );
});

/** Distancia entre el centro de la opción y el centro de la parte visible de la lista, en px. */
async function offCenter(list: Locator, option: Locator) {
  const [l, o] = await Promise.all([list.boundingBox(), option.boundingBox()]);
  const listBox = await list.evaluate((el) => {
    const r = el.getBoundingClientRect();
    return { top: r.top + el.clientTop, height: el.clientHeight };
  });
  expect(l && o).toBeTruthy();
  return Math.abs(o!.y + o!.height / 2 - (listBox.top + listBox.height / 2));
}

test('Select en la hoja: al abrir, la opción elegida (de las últimas) queda centrada', async ({
  page,
}) => {
  // «Puerto Rico» es la 50 de 60: con 10 opciones debajo, cabe en el centro.
  await open(page, '/docs/components/select', longSelect);
  const list = sheet(page).getByRole('listbox');
  const chosen = sheet(page).getByRole('option', { name: 'Puerto Rico' });
  await expect(chosen).toHaveAttribute('aria-selected', 'true');
  const height = (await chosen.boundingBox())!.height;
  expect(await offCenter(list, chosen)).toBeLessThanOrEqual(height / 2);
  // Otra de las últimas, elegida con el teclado: al volver a abrir, también en el centro.
  await page.keyboard.press('End');
  await page.keyboard.press('ArrowUp');
  await page.keyboard.press('ArrowUp');
  await page.keyboard.press('ArrowUp');
  await page.keyboard.press('Enter');
  await expect(sheet(page)).toHaveCount(0);
  await longSelect(page).click();
  await expect(sheet(page)).toHaveAttribute('data-state', 'open');
  await expect
    .poll(() => sheet(page).evaluate((el) => el.getAnimations().length), { timeout: 3_000 })
    .toBe(0);
  const other = sheet(page).getByRole('option', { name: 'Turquía' });
  await expect(other).toHaveAttribute('aria-selected', 'true');
  // La 57 de 60: con 3 debajo no puede subir al centro; la lista queda al final y la opción, a la vista.
  await expect(other).toBeInViewport();
  const scroll = await sheet(page)
    .getByRole('listbox')
    .evaluate((el) => el.scrollHeight - el.clientHeight - el.scrollTop);
  expect(scroll).toBeLessThanOrEqual(1);
});

test('Select con buscador en la hoja: el buscador queda fijo y la lista se desplaza', async ({
  page,
}) => {
  const trigger = await open(page, '/docs/components/select', longSearchSelect);
  const search = sheet(page).getByRole('combobox', { name: 'Buscar país…' });
  await expect(search).toBeFocused();
  const top = await search.evaluate((el) => el.getBoundingClientRect().top);
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('End');
  await expect(sheet(page).getByRole('option', { name: 'Venezuela' })).toBeInViewport();
  expect(await search.evaluate((el) => el.getBoundingClientRect().top)).toBe(top);
  await page.keyboard.press('Escape');
  await expect(sheet(page)).toHaveCount(0);
  await expect(trigger).toBeFocused();
});

test('foco: entra en la hoja del menú y Escape la cierra y lo devuelve al disparador', async ({
  page,
}) => {
  const trigger = await open(page, '/docs/components/dropdown-menu', menuTrigger);
  await expect
    .poll(() => page.evaluate(() => !!document.activeElement?.closest('mimi-sheet-frame')))
    .toBe(true);
  await page.keyboard.press('Escape');
  await expect(sheet(page)).toHaveCount(0);
  await expect(trigger).toBeFocused();
});

// Una prueba por hoja y modo: tres páginas grandes no caben en los 30 s de una sola prueba.
for (const scheme of ['light', 'dark'] as const) {
  for (const [name, path, trigger] of [
    ['el menú', '/docs/components/dropdown-menu', menuTrigger],
    ['Select con 60 opciones', '/docs/components/select', longSelect],
    ['Select con búsqueda', '/docs/components/select', longSearchSelect],
  ] as const) {
    test(`axe sin violaciones con la hoja abierta: ${name} (${scheme})`, async ({ page }) => {
      await open(page, path, trigger, scheme);
      const violations = await runAxe(page, 'mimi-sheet-frame');
      expect(violations, `${path}: ${describeViolations(violations)}`).toEqual([]);
      await page.keyboard.press('Escape');
      await expect(sheet(page)).toHaveCount(0);
    });
  }
}

test('escritorio: el panel de Select con 60 opciones mide 280 px y abre en la opción 50', async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== 'chromium', 'el panel de escritorio');
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/docs/components/select');
  const trigger = longSelect(page);
  await trigger.scrollIntoViewIfNeeded();
  await trigger.click();
  const list = page.locator('[data-mimi-overlay-panel] [role="listbox"]');
  await expect(list).toBeVisible();
  expect(await list.evaluate((el) => getComputedStyle(el).maxHeight)).toBe('280px');
  await expect(list.getByRole('option', { name: 'Puerto Rico' })).toBeInViewport();
  await page.keyboard.press('End');
  await expect(list.getByRole('option', { name: 'Venezuela' })).toBeInViewport();
});
