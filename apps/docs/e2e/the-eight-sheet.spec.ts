import type { Page } from '@playwright/test';
import { expect, openDoc, test } from './fixtures';

/**
 * Sheet en el estilo «Mimi» (0.11.1): los radios, la X redonda, la línea de luz, los 8 px hasta el
 * borde de la pantalla y una entrada que frena sin pasarse de su sitio.
 */

const SIDES = [
  ['Izquierda', 'left', 26],
  ['Derecha', 'right', 26],
  ['Abajo', 'bottom', 31],
] as const;

const frame = (page: Page) => page.locator('mimi-sheet-frame');

async function openSide(page: Page, label: string): Promise<void> {
  await openDoc(page, '/docs/components/sheet');
  const trigger = page
    .locator('main app-sheet-sides-example')
    .getByRole('button', { name: label, exact: true });
  await trigger.scrollIntoViewIfNeeded();
  await trigger.click();
  await expect(frame(page)).toHaveAttribute('data-state', 'open');
}

for (const [label, side, radius] of SIDES) {
  test(`desde ${side}: a 8 px del borde, con su radio, su luz y la X redonda`, async ({ page }) => {
    await openSide(page, label);
    const look = await frame(page).evaluate((el) => {
      const style = getComputedStyle(el);
      const close = el.querySelector<HTMLElement>('[data-slot="close"]')!;
      const box = el.getBoundingClientRect();
      return {
        radius: parseFloat(style.borderTopLeftRadius),
        shadow: style.boxShadow,
        round: parseFloat(getComputedStyle(close).borderTopLeftRadius) >= close.offsetWidth / 2,
        gaps: [box.left, window.innerWidth - box.right, window.innerHeight - box.bottom].map(
          Math.round,
        ),
      };
    });
    expect(look.radius).toBe(radius);
    expect(look.shadow, 'la línea de luz de arriba').toContain('inset');
    expect(look.round, 'la X, redonda').toBe(true);
    expect(look.gaps[2]).toBe(8);
    if (side !== 'right') expect(look.gaps[0]).toBe(8);
    if (side !== 'left') expect(look.gaps[1]).toBe(8);
  });
}

test('entra frenando, sin rebote', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await openSide(page, 'Abajo');
  // La animación, parada en 20 puntos: siempre baja y nunca pasa de su sitio.
  const tops = await frame(page).evaluate((el) => {
    // Empieza de nuevo: con el equipo cargado, la de abrir ya terminó cuando se llega aquí.
    el.style.animation = 'none';
    el.getBoundingClientRect();
    el.style.animation = '';
    const animation = el.getAnimations()[0];
    if (!animation) return [];
    animation.pause();
    const length = Number(animation.effect!.getComputedTiming().duration);
    return Array.from({ length: 20 }, (_, i) => {
      animation.currentTime = (length * i) / 20;
      return el.getBoundingClientRect().top;
    }).concat((animation.finish(), el.getBoundingClientRect().top));
  });
  expect(tops.length).toBe(21);
  for (let i = 1; i < tops.length; i++) expect(tops[i]).toBeLessThanOrEqual(tops[i - 1]);
  expect(tops[0] - tops[20]).toBeGreaterThan(100);
});
