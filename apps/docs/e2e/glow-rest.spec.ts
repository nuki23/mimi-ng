import type { Locator, Page } from '@playwright/test';
import { expect, openDoc, test } from './fixtures';

/**
 * El brillo de los botones sólidos (0.12.0): siempre encendido. En reposo, arriba a la izquierda;
 * con el puntero, donde esté; y al salir se queda donde lo dejó.
 */

const solid = (page: Page) =>
  page
    .locator('main [data-slot="example-preview"] button[mimiBtn][data-variant="solid"]:visible')
    .first();

/** Fijo en la pantalla, lejos de todo y del ancho de «Nuevo pedido» en el diseño. */
const isolate = (button: Locator) =>
  button.evaluate((el: HTMLElement) =>
    Object.assign(el.style, { position: 'fixed', top: '300px', left: '300px', width: '136px' }),
  );

/** Lo claro que es el borde a media altura: a la izquierda y a la derecha (0 a 255). */
async function edges(page: Page, button: Locator) {
  const clip = (await button.boundingBox())!;
  const shot = (await page.screenshot({ clip })).toString('base64');
  return page.evaluate(async (src) => {
    const image = new Image();
    image.src = `data:image/png;base64,${src}`;
    await image.decode();
    const context = new OffscreenCanvas(image.width, image.height).getContext('2d')!;
    context.drawImage(image, 0, 0);
    const y = Math.floor(image.height / 2);
    return [0, image.width - 1].map((x) => {
      const [r, g, b] = context.getImageData(x, y, 1, 1).data;
      return Math.round((r + g + b) / 3);
    });
  }, shot);
}

/** Cuánto se ven la banda de dentro y el borde de luz, y si el borde existe. */
const light = (target: Locator) =>
  target.evaluate((el) => {
    const [band, edge] = ['::before', '::after'].map((part) => getComputedStyle(el, part));
    return {
      band: band.content === 'none' ? 0 : Number(band.opacity),
      edge: edge.content === 'none' || edge.display === 'none' ? 0 : Number(edge.opacity),
      at: /at ([^,]+)/.exec(band.maskImage)?.[1],
    };
  });

test.describe('con movimiento', () => {
  test.beforeEach(({ page }) => page.emulateMedia({ reducedMotion: 'no-preference' }));

  for (const scheme of ['light', 'dark'] as const) {
    test(`en reposo, la luz está a la izquierda; sigue al puntero y se queda (${scheme})`, async ({
      page,
    }, info) => {
      test.skip(info.project.name !== 'chromium', 'píxeles, en Chromium');
      await openDoc(page, '/docs/components/button', scheme);
      const button = solid(page);
      await isolate(button);
      await page.mouse.move(2, 2);
      await expect
        .poll(async () => {
          const [left, right] = await edges(page, button);
          return left - right;
        })
        .toBeGreaterThan(30);
      const { x, y, width, height } = (await button.boundingBox())!;
      await page.mouse.move(x + width - 10, y + height / 2);
      const inverted = async () => {
        const [left, right] = await edges(page, button);
        return right - left;
      };
      await expect.poll(inverted).toBeGreaterThan(30);
      await page.mouse.move(2, 2);
      await expect(button).not.toHaveAttribute('data-light');
      // Pasado el tiempo de cualquier transición, sigue donde la dejó.
      await page.waitForTimeout(600);
      expect(await inverted()).toBeGreaterThan(30);
      expect(await light(button)).toMatchObject({ band: 1, edge: 1 });
    });
  }

  test('en una tarjeta con el puntero encima, el botón conserva su sitio', async ({
    page,
  }, info) => {
    test.skip(info.project.name !== 'chromium', 'el puntero, en Chromium');
    await openDoc(page, '/docs/components/card');
    const card = page
      .locator('main [mimiCard][data-variant="outline"]:visible')
      .filter({ has: page.locator('button[mimiBtn][data-variant="solid"]') })
      .first();
    await card.hover({ position: { x: 8, y: 8 } });
    await expect(card).toHaveAttribute('data-light', '');
    const button = card.locator('button[mimiBtn][data-variant="solid"]').first();
    expect((await light(button)).at).toBe('22% 20%');
  });
});

test('con movimiento reducido se ve, pero no sigue al puntero', async ({ page }, info) => {
  test.skip(info.project.name !== 'chromium', 'el puntero, en Chromium');
  await openDoc(page, '/docs/components/button');
  const button = solid(page);
  const still = { band: 1, edge: 1, at: '22% 20%' };
  expect(await light(button)).toEqual(still);
  await button.hover();
  expect(await light(button)).toEqual(still);
});

test('con el dedo, la banda se ve quieta; el borde no: es del área táctil', async ({
  page,
}, info) => {
  test.skip(!/android|iphone/.test(info.project.name), 'solo en los teléfonos');
  await openDoc(page, '/docs/components/button');
  const button = solid(page);
  expect(await light(button)).toMatchObject({ band: 1, at: '22% 20%' });
  const edge = () => button.evaluate((el) => getComputedStyle(el, '::after').backgroundImage);
  expect(await edge()).toBe('none');
  // Con `mimi-touch` (los botones pequeños de otros componentes), su `::after` sigue midiendo 44.
  await button.evaluate((el) => el.classList.add('mimi-touch'));
  expect(await edge()).toBe('none');
  const height = () =>
    button.evaluate((el) => parseFloat(getComputedStyle(el, '::after').height) || 0);
  expect(await height()).toBeGreaterThanOrEqual(42);
  await button.tap();
  expect((await light(button)).at).toBe('22% 20%');
});

test('sin luz: deshabilitado, cargando, enlace, los demás botones y los campos', async ({
  page,
}, info) => {
  test.skip(info.project.name !== 'chromium', 'estilos calculados, en Chromium');
  await openDoc(page, '/docs/components/button');
  // Los estados se apagan con una transición: aquí se mira el final.
  await page.addStyleTag({ content: '*, ::before, ::after { transition: none !important; }' });
  const button = solid(page);
  const off = { band: 0, edge: 0 };
  for (const [name, value] of [
    ['disabled', ''],
    ['aria-disabled', 'true'],
    ['aria-busy', 'true'],
  ]) {
    await button.evaluate((el, [n, v]) => el.setAttribute(n, v), [name, value]);
    expect(await light(button), name).toMatchObject(off);
    await button.evaluate((el, n) => el.removeAttribute(n), name);
    expect(await light(button), `sin ${name}`).toMatchObject({ band: 1, edge: 1 });
  }
  const all = page.locator('main [data-slot="example-preview"] button[mimiBtn]');
  for (const variant of ['soft', 'outline', 'ghost', 'link']) {
    const other = all.and(page.locator(`[data-variant="${variant}"]`)).first();
    expect(await light(other), variant).toMatchObject(off);
  }
  await openDoc(page, '/docs/components/number-input');
  expect(await light(page.locator('main .mimi-light:visible').first())).toMatchObject(off);
});

test('se apaga en reposo con --mimi-glow-rest, y «Simple» no la lleva', async ({ page }, info) => {
  test.skip(info.project.name !== 'chromium', 'estilos calculados, en Chromium');
  await openDoc(page, '/docs/components/button');
  await page.addStyleTag({ content: '*, ::before, ::after { transition: none !important; }' });
  const button = solid(page);
  const root = (name: string, value: string) =>
    page.evaluate(([n, v]) => document.documentElement.style.setProperty(n, v), [name, value]);
  await root('--mimi-glow-rest', '0');
  expect(await light(button)).toMatchObject({ band: 0, edge: 0 });
  await root('--mimi-glow-rest', '1');
  expect(await light(button)).toMatchObject({ band: 1, edge: 1 });
  await root('--mimi-glow-strength', '0');
  expect(await light(button)).toMatchObject({ band: 0, edge: 0 });
  await page.evaluate(() => {
    document.documentElement.removeAttribute('style');
    localStorage.setItem('mimi-docs-preset', 'simple');
  });
  await page.reload();
  await expect(page.locator('style#mimi-docs-preset')).toHaveCount(1);
  expect(await light(solid(page))).toMatchObject({ band: 0, edge: 0 });
});
