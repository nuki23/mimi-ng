import { expect, isPhone, openDoc, test } from './fixtures';
import type { Locator, Page } from '@playwright/test';

/**
 * Grosores y sombra de los campos por el tema (spec 6, «Grosores y sombra de los campos»), en el
 * navegador: con el tema por defecto, los estilos calculados son los de antes (borde de 1 px,
 * anillo de foco de 3 px, contorno de foco de 2 px, campos sin sombra); con otros valores de
 * `--mimi-border-width`, `--mimi-focus-ring-width` y `--mimi-shadow-field` en `:root`, cambian en
 * Button, Input, Card, Tabs, Badge y el panel abierto de Select.
 *
 * Solo en escritorio: en el teléfono, el panel de Select es una hoja inferior.
 */
const THEME = {
  '--mimi-border-width': '2px',
  '--mimi-focus-ring-width': '5px',
  '--mimi-shadow-field': '0 1px 2px rgb(0 0 0 / 0.2)',
};

async function setTheme(page: Page) {
  await page.evaluate((vars) => {
    for (const [name, value] of Object.entries(vars)) {
      document.documentElement.style.setProperty(name, value);
    }
  }, THEME);
}

const style = (el: Locator, prop: string) =>
  el.evaluate((node, p) => getComputedStyle(node).getPropertyValue(p), prop);

/** Foco con el teclado (focus-visible): enfoca, sale y vuelve con Tab. */
async function keyboardFocus(page: Page, el: Locator) {
  await el.focus();
  await page.keyboard.press('Shift+Tab');
  await page.keyboard.press('Tab');
  await expect(el).toBeFocused();
}

test.beforeEach(({}, testInfo) => {
  test.skip(isPhone(testInfo.project.name), 'el panel de Select es una hoja en el teléfono');
});

test('Button: borde y contorno de foco salen del tema', async ({ page }) => {
  await openDoc(page, '/docs/components/button');
  // Button tiene la plantilla nueva (1.0-20): sus ejemplos van en app-example-card.
  const btn = page
    .locator('main [data-slot="example-preview"] button[mimiBtn][data-variant="outline"]')
    .first();
  await keyboardFocus(page, btn);
  expect(await style(btn, 'border-top-width')).toBe('1px');
  expect(await style(btn, 'outline-width')).toBe('2px');
  await setTheme(page);
  await expect.poll(() => style(btn, 'border-top-width')).toBe('2px');
  expect(await style(btn, 'outline-width')).toBe('4px');
});

test('Input: borde, anillo de foco y sombra de los campos salen del tema', async ({ page }) => {
  await openDoc(page, '/docs/components/input');
  const input = page
    .locator('main :is(app-code-preview, [data-slot="example-preview"]) input[mimiInput]')
    .first();
  expect(await style(input, 'border-top-width')).toBe('1px');
  // Sin foco, ninguna sombra por fuera (la línea de luz de arriba va por dentro: `inset`).
  const outside = (await style(input, 'box-shadow'))
    .split(/,\s*(?=rgba?\(|oklch\(|oklab\(|color\()/)
    .filter((shadow) => !shadow.endsWith('inset'))
    .join();
  expect(outside).not.toMatch(/\d+px \d+px \d+px [1-9]|0px [1-9]px/);
  await input.focus();
  await expect.poll(() => style(input, 'box-shadow')).toContain('0px 0px 0px 3px');
  await setTheme(page);
  await expect.poll(() => style(input, 'border-top-width')).toBe('2px');
  // El box-shadow tiene transición: se espera a que termine.
  await expect.poll(() => style(input, 'box-shadow')).toContain('0px 0px 0px 5px');
  await expect.poll(() => style(input, 'box-shadow')).toContain('0px 1px 2px 0px');
});

test('Card, Badge y Tabs: el borde sale del tema', async ({ page }) => {
  const cases: [path: string, selector: string, prop: string][] = [
    [
      '/docs/components/card',
      'main :is(app-code-preview, [data-slot="example-preview"]) [mimiCard]',
      'border-top-width',
    ],
    [
      '/docs/components/badge',
      'main :is(app-code-preview, [data-slot="example-preview"]) span[mimiBadge]',
      'border-top-width',
    ],
    [
      '/docs/components/tabs',
      'main :is(app-code-preview, [data-slot="example-preview"]) mimi-tabs [class*="border-b-[length:"]',
      'border-bottom-width',
    ],
  ];
  for (const [path, selector, prop] of cases) {
    await openDoc(page, path);
    const el = page.locator(selector).first();
    expect(await style(el, prop), path).toBe('1px');
    await setTheme(page);
    await expect.poll(() => style(el, prop), { message: path }).toBe('2px');
  }
});

test('Tabs: el contorno de foco de la pestaña sale del tema', async ({ page }) => {
  await openDoc(page, '/docs/components/tabs');
  const tab = page
    .locator(
      'main :is(app-code-preview, [data-slot="example-preview"]) [role="tab"][aria-selected="true"]',
    )
    .first();
  await keyboardFocus(page, tab);
  expect(await style(tab, 'outline-width')).toBe('2px');
  await setTheme(page);
  await expect.poll(() => style(tab, 'outline-width')).toBe('4px');
});

test('Select abierto: el borde del panel sale del tema', async ({ page }) => {
  await openDoc(page, '/docs/components/select');
  await page
    .locator('main :is(app-code-preview, [data-slot="example-preview"]) [role="combobox"]')
    .first()
    .click();
  const panel = page
    .locator('.cdk-overlay-pane [class*="border-[length:var(--mimi-border-width"]')
    .first();
  await expect(panel).toBeVisible();
  expect(await style(panel, 'border-top-width')).toBe('1px');
  await setTheme(page);
  await expect.poll(() => style(panel, 'border-top-width')).toBe('2px');
});
