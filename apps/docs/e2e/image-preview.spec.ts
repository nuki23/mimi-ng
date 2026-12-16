import type { Page } from '@playwright/test';
import { describeViolations, runAxe } from './axe';
import { expect, openDoc, test } from './fixtures';

/**
 * Image Preview en un navegador de verdad (G5.4): el visor con el fondo de Dialog (oscuro y con
 * desenfoque), el teclado (← → y Escape), el foco devuelto a la miniatura y axe con el visor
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
  // Los botones del visor miden 36 px, como el diseño.
  const tool = await viewer(page).locator('[data-slot="zoom-in"]').boundingBox();
  expect(Math.round(tool!.width)).toBe(36);
});

test('← y → pasan de imagen, Tab no sale del visor y Escape devuelve el foco a la miniatura actual', async ({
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
  const current = demoThumbs(page).nth(3);
  await expect(current).toBeFocused();
});

/** El rectángulo de la imagen (con el zoom) y el de su marco, ya quietos. */
async function boxes(page: Page) {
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
