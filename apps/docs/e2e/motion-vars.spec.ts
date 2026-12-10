import type { Locator, Page } from '@playwright/test';
import { expect, openDoc, test } from './fixtures';

/**
 * Variables de movimiento para temas (1.0-23, D13): `--mimi-input-focus-line`,
 * `--mimi-input-focus-line-color`, `--mimi-input-focus-lift`, `--mimi-input-focus-shadow` y
 * `--mimi-button-hover-lift`. Sin definirlas, Mimi se ve exactamente igual: las clases que las
 * leen no pintan nada (se comparan los estilos calculados y la imagen, con y sin esas clases).
 * Un tema que las define obtiene el efecto, y con movimiento reducido no se mueve nada.
 */
test.beforeEach(({}, testInfo) => {
  test.skip(testInfo.project.name !== 'chromium', 'estilos calculados, en Chromium');
});

/** Las clases nuevas: las que leen una de las variables, y las del fondo de la línea. */
const NEW_CLASS =
  /focus-line|focus-lift|focus-shadow|hover-lift|^(\S+:)?bg-no-repeat$|^(\S+:)?bg-bottom$|background-size/;
/** Con la línea, el fondo lleva tamaño, posición y repetición fijos: sin imagen no pintan nada. */
const IGNORED = new Set([
  'background-size',
  'background-position',
  'background-position-x',
  'background-position-y',
  'background-repeat',
]);

const CASES = [
  // [página, elemento, cómo se pone en el estado]
  ['/docs/components/input', 'main [data-slot="example-preview"] input[mimiInput]', 'focus'],
  ['/docs/components/textarea', 'main [data-slot="example-preview"] textarea', 'focus'],
  [
    '/docs/components/combobox',
    'main [data-slot="example-preview"] mimi-combobox [data-slot="box"]',
    'focus-inner',
  ],
  [
    '/docs/components/select',
    'main [data-slot="example-preview"] mimi-select [role="combobox"]',
    'focus-box',
  ],
  [
    '/docs/components/date-picker',
    'main [data-slot="example-preview"] mimi-date-picker button',
    'focus',
  ],
  ['/docs/components/button', 'main [data-slot="example-preview"] button[mimiBtn]', 'hover'],
] as const;

/** El elemento que lleva las clases (en Select, la caja; en Combobox, la caja del campo). */
async function target(page: Page, selector: string, how: string): Promise<Locator> {
  const el = page.locator(selector).first();
  await el.waitFor();
  if (how === 'focus-box')
    return el.locator('xpath=ancestor::*[contains(@class,"group/select")][1]');
  return el;
}

async function enter(page: Page, selector: string, how: string) {
  const el = page.locator(selector).first();
  if (how === 'hover') await el.hover();
  else if (how === 'focus-inner') await el.locator('input').first().focus();
  else await el.focus();
  await page.waitForTimeout(400);
}

/** Todos los estilos calculados del elemento (menos los del fondo sin imagen). */
const computed = (el: Locator) =>
  el.evaluate(
    (node, ignored) => {
      const cs = getComputedStyle(node);
      const out: Record<string, string> = {};
      for (const name of Array.from(cs))
        if (!ignored.includes(name)) out[name] = cs.getPropertyValue(name);
      return out;
    },
    [...IGNORED],
  );

const stripNew = (el: Locator) =>
  el.evaluate((node, source) => {
    const re = new RegExp(source);
    for (const c of Array.from(node.classList)) if (re.test(c)) node.classList.remove(c);
  }, NEW_CLASS.source);

for (const [path, selector, how] of CASES) {
  test(`${path}: sin las variables, se ve igual con las clases nuevas y sin ellas`, async ({
    page,
  }) => {
    // El proyecto emula movimiento reducido (playwright.config.ts): aquí, sin él, para que las
    // clases de subir apliquen y se compruebe que, sin las variables, tampoco hacen nada.
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await openDoc(page, path);
    const el = await target(page, selector, how);
    const classes = await el.getAttribute('class');
    expect(classes, 'el componente lleva las clases nuevas').toMatch(/focus-lift|hover-lift/);
    await enter(page, selector, how);
    const withNew = await computed(el);
    const shotWith = await el.screenshot({ animations: 'disabled', caret: 'hide' });
    await stripNew(el);
    await page.waitForTimeout(400);
    const withoutNew = await computed(el);
    const shotWithout = await el.screenshot({ animations: 'disabled', caret: 'hide' });
    expect(withNew).toEqual(withoutNew);
    expect(shotWith.equals(shotWithout), 'la misma imagen, píxel a píxel').toBe(true);
  });
}

const THEME = `:root {
  --mimi-input-focus-line: 2px;
  --mimi-input-focus-lift: 2px;
  --mimi-input-focus-shadow: 0 6px 16px -6px rgb(0 0 0 / 0.4);
  --mimi-button-hover-lift: 3px;
}`;

test('un tema que las define: el campo sube, tiene línea y sombra; el botón sube', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await openDoc(page, '/docs/components/input');
  await page.addStyleTag({ content: THEME });
  const input = page.locator(CASES[0][1]).first();
  await input.focus();
  await page.waitForTimeout(400);
  const s = await input.evaluate((n) => {
    const cs = getComputedStyle(n);
    return {
      translate: cs.translate,
      image: cs.backgroundImage,
      size: cs.backgroundSize,
      shadow: cs.boxShadow,
    };
  });
  expect(s.translate).toBe('0px -2px');
  expect(s.image).toContain('linear-gradient');
  expect(s.size).toBe('100% 100%');
  expect(s.shadow).toContain('-6px');

  await openDoc(page, '/docs/components/button');
  await page.addStyleTag({ content: THEME });
  const button = page.locator(CASES[5][1]).first();
  await button.hover();
  await page.waitForTimeout(400);
  expect(await button.evaluate((n) => getComputedStyle(n).translate)).toBe('0px -3px');
});

test('con movimiento reducido no sube nada (la línea y la sombra, sí: no se mueven)', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openDoc(page, '/docs/components/input');
  await page.addStyleTag({ content: THEME });
  const input = page.locator(CASES[0][1]).first();
  await input.focus();
  await page.waitForTimeout(400);
  const s = await input.evaluate((n) => {
    const cs = getComputedStyle(n);
    return {
      translate: cs.translate,
      image: cs.backgroundImage,
      transition: cs.transitionProperty,
    };
  });
  expect(s.translate).toBe('none');
  expect(s.image).toContain('linear-gradient');
  expect(s.transition).not.toContain('background-size');

  await openDoc(page, '/docs/components/button');
  await page.addStyleTag({ content: THEME });
  const button = page.locator(CASES[5][1]).first();
  await button.hover();
  await page.waitForTimeout(400);
  expect(await button.evaluate((n) => getComputedStyle(n).translate)).toBe('none');
});
