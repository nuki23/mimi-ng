import type { Locator, Page } from '@playwright/test';
import { expect, openDoc, test } from './fixtures';

/**
 * Variables de movimiento para temas (1.0-23, D13): `--mimi-input-focus-line`,
 * `--mimi-input-focus-line-color`, `--mimi-input-focus-lift`, `--mimi-input-focus-shadow` y
 * `--mimi-button-hover-lift`. Sin definirlas, Mimi se ve exactamente igual: las clases que las
 * leen no pintan nada (se comparan los estilos calculados y la imagen, con y sin esas clases).
 * Un tema que las define obtiene el efecto, y con movimiento reducido no se mueve nada.
 *
 * La línea es una sombra interior (`inset-shadow`): sin la variable, `--tw-inset-shadow` vuelve a
 * su inicial registrado con `@property` (`0 0 #0000`) y `box-shadow` no cambia. Como depende de
 * `@property`, corre en los tres motores de escritorio (los teléfonos emulados no aportan nada:
 * son los mismos motores).
 */
test.beforeEach(({}, testInfo) => {
  test.skip(
    !['chromium', 'firefox', 'webkit'].includes(testInfo.project.name),
    'estilos calculados, en los motores de escritorio',
  );
});

/** Las clases nuevas: las que leen una de las variables. */
const NEW_CLASS = /focus-line|focus-lift|focus-shadow|hover-lift/;
/**
 * Solo se deja fuera la variable interna con la sombra de la línea (sin el tema, vacía: no pinta
 * nada por sí misma). Todo lo demás se compara, también `box-shadow` y `--tw-inset-shadow`.
 */
const IGNORED = new Set(['--mimi-field-line']);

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

/**
 * Espera a que terminen las transiciones, no un tiempo fijo: en la CI de la 0.10.0, WebKit leyó el
 * fondo del botón a mitad de camino a los 400 ms (la transición es más corta, pero con el equipo
 * cargado aún no había terminado).
 */
const settled = (el: Locator) =>
  expect
    .poll(() =>
      el.evaluate((node) => node.getAnimations().filter((a) => a instanceof CSSTransition).length),
    )
    .toBe(0);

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
    await settled(el);
    const withNew = await computed(el);
    const shotWith = await el.screenshot({ animations: 'disabled', caret: 'hide' });
    await stripNew(el);
    await page.waitForTimeout(400);
    await settled(el);
    const withoutNew = await computed(el);
    const shotWithout = await el.screenshot({ animations: 'disabled', caret: 'hide' });
    expect(withNew).toEqual(withoutNew);
    expect(shotWith.equals(shotWithout), 'la misma imagen, píxel a píxel').toBe(true);
  });
}

// Revisión de la tanda de calidad (10/12/2026, decisión 3 del usuario): un campo con fondo propio
// (imagen y no-repeat, sin tamaño; por ejemplo, una lupa) se ve como en la 0.9.2, en reposo y
// con el foco. En la 0.9.2 los campos no ponían nada de fondo salvo el color, así que el tamaño y
// la posición calculados son los del navegador: `auto` y `0% 0%`. El fondo propio va en `style`
// (en la prueba no se pueden generar clases nuevas de Tailwind); solo fija imagen y repetición.
const OWN_BACKGROUND =
  "background-image: url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16'/%3E\"); background-repeat: no-repeat;";

for (const [path, selector, how] of CASES.filter(([, , how]) => how !== 'hover')) {
  test(`${path}: un fondo propio conserva su tamaño y su posición, en reposo y con el foco`, async ({
    page,
  }) => {
    await openDoc(page, path);
    const el = await target(page, selector, how);
    await el.evaluate((node, css) => node.setAttribute('style', css), OWN_BACKGROUND);
    const background = () =>
      el.evaluate((n) => {
        const cs = getComputedStyle(n);
        return {
          size: cs.backgroundSize,
          position: cs.backgroundPosition,
          image: cs.backgroundImage,
        };
      });
    const rest = await background();
    expect(rest.image).toContain('data:image/svg+xml');
    expect({ size: rest.size, position: rest.position }).toEqual({
      size: 'auto',
      position: '0% 0%',
    });
    await enter(page, selector, how);
    const focused = await background();
    expect(focused.image).toContain('data:image/svg+xml');
    expect({ size: focused.size, position: focused.position }).toEqual({
      size: 'auto',
      position: '0% 0%',
    });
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
  // Hasta el valor final, no un tiempo fijo: en la CI de la 0.9.3, WebKit leyó -1.949895px a los
  // 400 ms (la transición dura 0.15 s, pero con el equipo cargado aún no había terminado).
  const style = (prop: 'translate' | 'boxShadow' | 'backgroundImage') =>
    input.evaluate((n, p) => getComputedStyle(n)[p], prop);
  await expect.poll(() => style('translate')).toBe('0px -2px');
  // La línea: una sombra interior de 2 px abajo (y la de foco del tema, con su -6px).
  await expect
    .poll(() => style('boxShadow'))
    .toMatch(/inset 0px -2px 0px 0px|0px -2px 0px 0px inset/);
  await expect.poll(() => style('boxShadow')).toContain('-6px');
  // Sin nada de fondo: la línea no es una imagen.
  expect(await style('backgroundImage')).toBe('none');

  await openDoc(page, '/docs/components/button');
  await page.addStyleTag({ content: THEME });
  const button = page.locator(CASES[5][1]).first();
  await button.hover();
  await expect.poll(() => button.evaluate((n) => getComputedStyle(n).translate)).toBe('0px -3px');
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
      shadow: cs.boxShadow,
    };
  });
  expect(s.translate).toBe('none');
  expect(s.shadow).toMatch(/inset 0px -2px 0px 0px|0px -2px 0px 0px inset/);

  await openDoc(page, '/docs/components/button');
  await page.addStyleTag({ content: THEME });
  const button = page.locator(CASES[5][1]).first();
  await button.hover();
  await page.waitForTimeout(400);
  expect(await button.evaluate((n) => getComputedStyle(n).translate)).toBe('none');
});
