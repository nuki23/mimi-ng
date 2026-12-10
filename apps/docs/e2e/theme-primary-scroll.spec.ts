import { expect, openDoc, test } from './fixtures';

/**
 * Página Tema, «Color principal» a 390 px (09/12/2026): los colores se desplazan de lado porque no
 * caben. Una sombra en el borde avisa que hay más de ese lado; al llegar al final, se va.
 */
test.use({ viewport: { width: 390, height: 844 } });

test.beforeEach(({}, testInfo) => {
  test.skip(testInfo.project.name !== 'chromium', 'medidas de una vista de 390 px, en Chromium');
});

test('a 390 px, la sombra del borde marca de qué lado hay más colores', async ({ page }) => {
  await openDoc(page, '/docs/theme');
  const scroller = page.locator('[data-slot="primary-scroll"]');
  await scroller.scrollIntoViewIfNeeded();
  const left = page.locator('[data-slot="primary-more-start"]');
  const right = page.locator('[data-slot="primary-more-end"]');

  // Al empezar: hay más a la derecha.
  expect(await scroller.evaluate((n) => n.scrollWidth > n.clientWidth)).toBe(true);
  await expect(right).toBeVisible();
  await expect(left).toBeHidden();

  // Al final: hay más a la izquierda.
  await scroller.evaluate((n) => n.scrollTo({ left: n.scrollWidth }));
  await expect(left).toBeVisible();
  await expect(right).toBeHidden();

  // La sombra no tapa los clics ni se anuncia.
  for (const edge of [left, right]) {
    expect(await edge.getAttribute('aria-hidden')).toBe('true');
    expect(await edge.evaluate((n) => getComputedStyle(n).pointerEvents)).toBe('none');
  }
});

// Revisión del usuario (10/12/2026, decisión 6): en oscuro la sombra se veía poco (el color del
// texto, claro, al 18 % sobre un fondo oscuro); en oscuro va más opaca, en claro no cambia.
/** La opacidad del color del borde de la sombra (el primer color del degradado). */
async function edgeAlpha(page: import('@playwright/test').Page): Promise<number> {
  const image = await page
    .locator('[data-slot="primary-more-end"]')
    .evaluate((n) => getComputedStyle(n).backgroundImage);
  const match = /\/\s*([\d.]+)\s*\)|rgba\([^)]*,\s*([\d.]+)\s*\)/.exec(image);
  expect(match, `un color con alfa en «${image}»`).not.toBeNull();
  return Number(match![1] ?? match![2]);
}

test('la sombra del borde: 18 % en claro y más opaca en oscuro', async ({ page }) => {
  await openDoc(page, '/docs/theme', 'light');
  expect(await edgeAlpha(page)).toBeCloseTo(0.18, 2);
  await openDoc(page, '/docs/theme', 'dark');
  expect(await edgeAlpha(page)).toBeCloseTo(0.3, 2);
});

test('a 1440 px caben todos: sin sombras', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await openDoc(page, '/docs/theme');
  await expect(page.locator('[data-slot="primary-scroll"]')).toBeVisible();
  await expect(page.locator('[data-slot="primary-more-start"]')).toBeHidden();
  await expect(page.locator('[data-slot="primary-more-end"]')).toBeHidden();
});
