import type { Page } from '@playwright/test';
import { describeViolations, runAxe } from './axe';
import { expect, openDoc, test } from './fixtures';

/**
 * Image Preview en un navegador de verdad (G5.4): el visor con el fondo de Dialog (oscuro y con
 * desenfoque), el teclado (← → y Escape), el foco devuelto a quien lo abrió y axe con el visor
 * abierto, en claro y oscuro. La unitaria cubre la lógica; aquí, lo que solo se ve con CSS.
 */
const PATH = '/docs/components/image-preview';

/** Las miniaturas de la demo: la primera galería de la página. */
const demoThumbs = (page: Page) =>
  page.locator('main mimi-image-preview').first().locator('[data-slot="thumbnail"]');

const viewer = (page: Page) => page.locator('.cdk-dialog-container [data-slot="viewer"]');

async function openViewer(page: Page, scheme: 'light' | 'dark' = 'light') {
  await openDoc(page, PATH, scheme);
  const thumb = demoThumbs(page).nth(1);
  await thumb.scrollIntoViewIfNeeded();
  await thumb.click();
  await expect(viewer(page)).toBeVisible();
  // La animación de entrada de Dialog: se mide al terminar.
  await expect
    .poll(() =>
      page.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running').length),
    )
    .toBe(0);
  return thumb;
}

test.beforeEach(async ({}, testInfo) => {
  test.skip(testInfo.project.name !== 'chromium', 'el visor se comprueba en Chromium');
});

test('el visor: fondo de Dialog con desenfoque, la imagen a la vista y el foco en Cerrar', async ({
  page,
}) => {
  await openViewer(page);
  const backdrop = page.locator('.cdk-overlay-backdrop').last();
  const filter = await backdrop.evaluate(
    (el) =>
      getComputedStyle(el).backdropFilter ||
      getComputedStyle(el).getPropertyValue('-webkit-backdrop-filter'),
  );
  expect(filter).toMatch(/blur\(/);
  const image = viewer(page).locator('[data-slot="image"]');
  await expect(image).toHaveAttribute('alt', 'Montañas grises con nieve en la cima');
  const box = await image.boundingBox();
  expect(box!.width).toBeGreaterThan(200);
  await expect(viewer(page).locator('[data-slot="close"]')).toBeFocused();
  await expect(viewer(page).locator('[data-slot="counter"]')).toHaveText('2 / 6');
  // Los botones del visor miden 34 px, 10 menos que su barra (0.11.1).
  const tool = await viewer(page).locator('[data-slot="zoom-in"]').boundingBox();
  expect(Math.round(tool!.width)).toBe(34);
});

test('las barras de vidrio miden lo que un campo, y la tira va en paralelo a sus miniaturas', async ({
  page,
}) => {
  await openViewer(page);
  const measure = (slot: string) =>
    viewer(page)
      .locator(slot)
      .first()
      .evaluate((el) => {
        const { height, borderTopLeftRadius, backdropFilter } = getComputedStyle(el);
        return { height, radius: borderTopLeftRadius, glass: backdropFilter.includes('blur') };
      });
  for (const [size, height] of [
    ['sm', '34px'],
    ['md', '44px'],
    ['lg', '50px'],
  ] as const) {
    await viewer(page).evaluate((el, s) => el.setAttribute('data-size', s), size);
    for (const bar of ['[data-slot="title"]', '[role="group"]', 'span:has(> [data-slot="next"])']) {
      expect(await measure(bar), `${bar} en ${size}`).toMatchObject({ height, glass: true });
    }
  }
  expect(await measure('[data-slot="strip"]')).toMatchObject({ radius: '25px', glass: true });
  expect(await measure('[data-slot="strip"] button')).toMatchObject({ radius: '16px' });
  expect(await measure('[data-slot="image"]')).toMatchObject({ radius: '22px' });
});

test('las miniaturas de la galería tienen las esquinas redondas (`--mimi-radius-md` no existía)', async ({
  page,
}) => {
  await openDoc(page, PATH);
  await expect(demoThumbs(page).first()).toHaveCSS('border-top-left-radius', '16px');
});

test('el visor sigue el tamaño del contenedor de la galería', async ({ page }) => {
  await openDoc(page, PATH);
  await page
    .locator('main mimi-image-preview')
    .first()
    .evaluate((el) => el.parentElement!.setAttribute('data-size', 'lg'));
  await demoThumbs(page).first().click();
  await expect(viewer(page)).toHaveAttribute('data-size', 'lg');
  await expect(viewer(page).locator('[role="group"]')).toHaveCSS('height', '50px');
});

test('alto contraste: la miniatura actual se distingue de las demás', async ({ page }) => {
  await page.emulateMedia({ forcedColors: 'active' });
  await openViewer(page);
  const strip = viewer(page).locator('[data-slot="strip"] button');
  const ring = (index: number) => strip.nth(index).evaluate((el) => getComputedStyle(el).boxShadow);
  await expect.poll(() => ring(1)).toContain('0px 0px 0px 4px');
  expect(await ring(0)).not.toContain('0px 0px 0px 4px');
});

/** El contraste de dos colores de CSS (WCAG), pasados por un canvas para leerlos en sRGB. */
const contrast = (page: Page, a: string, b: string) =>
  page.evaluate(
    ([first, second]) => {
      const context = document.createElement('canvas').getContext('2d')!;
      const luminance = (color: string) => {
        context.clearRect(0, 0, 1, 1);
        context.fillStyle = color;
        context.fillRect(0, 0, 1, 1);
        const [r, g, b] = Array.from(context.getImageData(0, 0, 1, 1).data, (v) => {
          const c = v / 255;
          return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
        });
        return 0.2126 * r + 0.7152 * g + 0.0722 * b;
      };
      const [x, y] = [luminance(first), luminance(second)];
      return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
    },
    [a, b],
  );

for (const scheme of ['light', 'dark'] as const) {
  test(`el foco y la miniatura actual se distinguen, 3:1 o más (M.49, ${scheme})`, async ({
    page,
  }) => {
    await openViewer(page, scheme);
    // Los botones: el anillo va dentro, sobre el fondo de su barra, no sobre el de la página.
    await page.keyboard.press('Shift+Tab');
    await page.keyboard.press('Tab');
    const close = viewer(page).locator('[data-slot="close"]');
    await expect(close).toBeFocused();
    const ring = await close.evaluate((el) => {
      const { outlineColor, outlineOffset, outlineWidth } = getComputedStyle(el);
      const { backgroundColor } = getComputedStyle(el.closest('[role="group"]')!);
      return { outlineColor, backgroundColor, inside: outlineOffset, width: outlineWidth };
    });
    expect(parseFloat(ring.inside)).toBeLessThanOrEqual(-parseFloat(ring.width));
    expect(await contrast(page, ring.outlineColor, ring.backgroundColor)).toBeGreaterThan(3);

    // La tira: la actual lleva un anillo violeta separado 2 px por una banda de la superficie. El
    // foco, un contorno sobre la caja de la tira.
    const colors = (index: number) =>
      viewer(page)
        .locator('[data-slot="strip"] button')
        .nth(index)
        .evaluate((el) => {
          const { boxShadow, outlineColor, outlineOffset, opacity } = getComputedStyle(el);
          const [band, ring] = boxShadow
            .split(/,(?![^(]*\))/)
            .map((s) => s.trim())
            .filter((s) => /0px 0px 0px [1-9]/.test(s))
            .map((s) => s.replace(/ 0px 0px 0px .*/, ''));
          const box = getComputedStyle(el.closest('[data-slot="strip"]')!).backgroundColor;
          return { band, ring, box, outlineColor, outlineOffset, opacity };
        });
    const current = await colors(1);
    expect(current.ring).toBeTruthy();
    expect(await contrast(page, current.ring, current.band)).toBeGreaterThan(3);
    for (let i = 0; i < 3; i++) await page.keyboard.press('Tab');
    const thumbs = viewer(page).locator('[data-slot="strip"] button');
    await expect(thumbs.nth(0)).toBeFocused();
    await expect.poll(async () => (await colors(0)).opacity).toBe('1');
    const focused = await colors(0);
    expect(focused.outlineOffset).toBe('5px');
    expect(await contrast(page, focused.outlineColor, focused.box)).toBeGreaterThan(3);
  });
}

// La barra pasa a dos filas antes de cortar el nombre (M.56, decisión del usuario: a 390 px se
// leía «Mont…» al lado de los botones). El nombre solo se corta si no cabe ni en su propia fila.
for (const { name, width, scale, rows } of [
  { name: 'a 1280 px, en una fila', width: 1280, scale: 1, rows: 1 },
  { name: 'a 390 px, en dos filas', width: 390, scale: 1, rows: 2 },
  { name: 'a 320 px, en dos filas', width: 320, scale: 1, rows: 2 },
  { name: 'a 390 px con el texto al 200 %, en dos filas', width: 390, scale: 2, rows: 2 },
]) {
  test(`la barra ${name}: el nombre entero, y el contador y los botones a la vista (M.56)`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 800 });
    await openDoc(page, PATH);
    await page.evaluate((s) => (document.documentElement.style.fontSize = `${16 * s}px`), scale);
    await demoThumbs(page).nth(1).click();
    await expect(viewer(page)).toBeVisible();
    const box = async (slot: string) =>
      (await viewer(page).locator(`[data-slot="${slot}"]`).boundingBox())!;
    const title = await box('title');
    const zoomOut = await box('zoom-out');
    const counter = await box('counter');
    expect(zoomOut.y >= title.y + title.height).toBe(rows === 2);
    // El nombre («Montañas»), entero; el contador, dentro de la píldora; en una fila, la píldora
    // no llega a los botones; y nada se sale del visor.
    const text = await viewer(page)
      .locator('[data-slot="title"] > span')
      .first()
      .evaluate((el) => ({ shown: el.clientWidth, full: el.scrollWidth }));
    expect(text.shown).toBe(text.full);
    expect(counter.x + counter.width).toBeLessThanOrEqual(title.x + title.width);
    if (rows === 1) expect(title.x + title.width).toBeLessThanOrEqual(zoomOut.x);
    const close = await box('close');
    expect(close.x + close.width).toBeLessThanOrEqual(width - 16);
    expect(title.x).toBeGreaterThanOrEqual(16);
  });
}

test('un nombre que no cabe ni en su fila se corta, y el contador sigue a la vista (M.56)', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await openDoc(page, PATH);
  await demoThumbs(page).nth(1).click();
  await expect(viewer(page)).toBeVisible();
  const title = viewer(page).locator('[data-slot="title"]');
  await title
    .locator('span')
    .first()
    .evaluate((el) => (el.textContent = 'Montañas nevadas al amanecer, vistas desde el refugio'));
  const [pill, bar, counter, zoomOut] = await Promise.all(
    ['title', 'toolbar', 'counter', 'zoom-out'].map(
      async (slot) => (await viewer(page).locator(`[data-slot="${slot}"]`).boundingBox())!,
    ),
  );
  const text = await title
    .locator('span')
    .first()
    .evaluate((el) => ({ shown: el.clientWidth, full: el.scrollWidth }));
  expect(text.shown).toBeLessThan(text.full);
  // Sola en su fila y del ancho de la barra; los botones, debajo; el contador, dentro.
  expect(zoomOut.y).toBeGreaterThanOrEqual(pill.y + pill.height);
  expect(pill.width).toBeCloseTo(bar.width, 0);
  expect(counter.x + counter.width).toBeLessThanOrEqual(pill.x + pill.width);
});

test('abierto con un botón propio, al cerrar el foco vuelve a ese botón (M.49)', async ({
  page,
}) => {
  await openDoc(page, PATH);
  const button = page.getByRole('button', { name: 'Ver las 3 fotos' });
  await button.scrollIntoViewIfNeeded();
  await button.click();
  await expect(viewer(page)).toBeVisible();
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('Escape');
  await expect(viewer(page)).toHaveCount(0);
  await expect(button).toBeFocused();
});

test('← y → pasan de imagen, Tab no sale del visor y Escape devuelve el foco a quien lo abrió', async ({
  page,
}) => {
  await openViewer(page);
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowRight');
  await expect(viewer(page).locator('[data-slot="counter"]')).toHaveText('4 / 6');
  await expect(viewer(page).locator('[role="status"]')).toHaveText('4 de 6, Ciudad');
  for (let i = 0; i < 20; i++) await page.keyboard.press('Tab');
  expect(
    await page.evaluate(() => !!document.activeElement?.closest('.cdk-dialog-container')),
  ).toBe(true);
  await page.keyboard.press('Escape');
  await expect(viewer(page)).toHaveCount(0);
  await expect(demoThumbs(page).nth(1)).toBeFocused();
});

/** El rectángulo de la imagen (con el zoom) y el de su marco, ya quietos. */
async function boxes(page: Page) {
  // Dos fotogramas: el cambio se pinta en el siguiente a la tecla y ahí empieza la animación. Sin
  // esperarlos, con la máquina cargada se medía la imagen todavía sin mover (CI del 16/12/2026).
  await page.evaluate(
    () =>
      new Promise<void>((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
      ),
  );
  await expect
    .poll(() =>
      page.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running').length),
    )
    .toBe(0);
  const image = (await viewer(page).locator('[data-slot="image"]').boundingBox())!;
  const frame = (await viewer(page).locator('[data-slot="frame"]').boundingBox())!;
  return { image, frame, center: { x: frame.x + frame.width / 2, y: frame.y + frame.height / 2 } };
}

test('con zoom se arrastra con límites, y las flechas siguen funcionando después del clic', async ({
  page,
}) => {
  await openViewer(page);
  const before = await boxes(page);
  await page.mouse.dblclick(before.center.x + 80, before.center.y);
  const zoomed = await boxes(page);
  expect(zoomed.image.width).toBeCloseTo(before.image.width * 2, 0);
  // El punto del doble clic no se mueve: el centro de la imagen se va 80 px a la izquierda.
  expect(zoomed.image.x + zoomed.image.width / 2).toBeCloseTo(before.center.x - 80, 0);

  await page.mouse.move(before.center.x, before.center.y);
  await page.mouse.down();
  await page.mouse.move(before.center.x + 3000, before.center.y, { steps: 5 });
  await page.mouse.up();
  const dragged = await boxes(page);
  // El borde izquierdo de la imagen llega al del marco y no lo pasa.
  expect(dragged.image.x).toBeGreaterThan(zoomed.image.x);
  const overflow = Math.max(0, (dragged.image.width - dragged.frame.width) / 2);
  expect(dragged.image.x + dragged.image.width / 2 - before.center.x).toBeCloseTo(overflow, 0);

  // El clic en la imagen no se lleva el foco: las flechas mueven la imagen, y «0» vuelve.
  await page.keyboard.press('ArrowRight');
  expect((await boxes(page)).image.x).toBeCloseTo(dragged.image.x - 60, 0);
  await expect(viewer(page).locator('[data-slot="counter"]')).toHaveText('2 / 6');
  await page.keyboard.press('0');
  expect((await boxes(page)).image.width).toBeCloseTo(before.image.width, 0);
  await page.keyboard.press('ArrowRight');
  await expect(viewer(page).locator('[data-slot="counter"]')).toHaveText('3 / 6');
});

test('un clic en un hueco de la barra no deja sin teclado (M.45)', async ({ page }) => {
  await openViewer(page);
  const title = (await viewer(page).locator('[data-slot="title"]').boundingBox())!;
  // Entre el nombre y los botones: la barra vacía.
  await page.mouse.click(title.x + title.width + 40, title.y + title.height / 2);
  await page.keyboard.press('ArrowRight');
  await expect(viewer(page).locator('[data-slot="counter"]')).toHaveText('3 / 6');
});

test('si la tira no cabe, la primera miniatura se alcanza y la actual queda a la vista (M.45)', async ({
  page,
}) => {
  await page.setViewportSize({ width: 260, height: 640 });
  await openDoc(page, PATH);
  await demoThumbs(page).first().click();
  await expect(viewer(page)).toBeVisible();
  const strip = viewer(page).locator('[data-slot="strip"]');
  const inside = (index: number) =>
    strip.evaluate((el, i) => {
      const box = el.getBoundingClientRect();
      const thumb = el.querySelectorAll('button')[i].getBoundingClientRect();
      return thumb.left >= box.left - 0.5 && thumb.right <= box.right + 0.5;
    }, index);
  expect(await strip.evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(true);
  await expect.poll(() => inside(0)).toBe(true);
  for (let i = 0; i < 5; i++) await page.keyboard.press('ArrowRight');
  await expect(viewer(page).locator('[data-slot="counter"]')).toHaveText('6 / 6');
  await expect.poll(() => inside(5)).toBe(true);
});

test.describe('en el teléfono', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  test('pellizcar acerca la imagen y no la página; un dedo la mueve; doble toque vuelve', async ({
    page,
  }) => {
    await openViewer(page);
    const before = await boxes(page);
    const { x, y } = before.center;
    const cdp = await page.context().newCDPSession(page);
    const touch = (type: 'touchStart' | 'touchMove' | 'touchEnd', points: [number, number][]) =>
      cdp.send('Input.dispatchTouchEvent', {
        type,
        touchPoints: points.map(([px, py], id) => ({ x: px, y: py, id })),
      });
    await touch('touchStart', [[x - 20, y]]);
    await touch('touchStart', [
      [x - 20, y],
      [x + 20, y],
    ]);
    for (const d of [30, 40, 50]) {
      await touch('touchMove', [
        [x - d, y],
        [x + d, y],
      ]);
    }
    await touch('touchEnd', []);
    const pinched = await boxes(page);
    expect(pinched.image.width / before.image.width).toBeCloseTo(2.5, 1);
    expect(await page.evaluate(() => window.visualViewport!.scale)).toBe(1);

    await touch('touchStart', [[x, y]]);
    for (const d of [20, 40, 60]) await touch('touchMove', [[x - d, y]]);
    await touch('touchEnd', []);
    const moved = await boxes(page);
    expect(moved.image.x).toBeCloseTo(pinched.image.x - 60, 0);

    await page.touchscreen.tap(x, y);
    await page.touchscreen.tap(x, y);
    const back = await boxes(page);
    expect(back.image.width).toBeCloseTo(before.image.width, 0);
    expect(back.image.x).toBeCloseTo(before.image.x, 0);
  });
});

test('con movimiento reducido, el zoom y volver al centro no se animan', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openViewer(page);
  const image = viewer(page).locator('[data-slot="image"]');
  expect(await image.evaluate((el) => getComputedStyle(el).transitionProperty)).toBe('none');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  expect(await image.evaluate((el) => getComputedStyle(el).transitionProperty)).toBe(
    'transform, translate',
  );
});

for (const scheme of ['light', 'dark'] as const) {
  test(`axe con el visor abierto (${scheme})`, async ({ page }) => {
    await openViewer(page, scheme);
    const violations = await runAxe(page, '.cdk-overlay-container');
    expect(violations, describeViolations(violations)).toEqual([]);
  });
}
