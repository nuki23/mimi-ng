import type { Locator, Page } from '@playwright/test';

/** Los altos de fuera de cada tamaño, iguales para todo lo que va en una fila (0.11.0). */
export const HEIGHTS = { sm: 34, md: 44, lg: 50 } as const;
export type Size = keyof typeof HEIGHTS;
export const SIZES = Object.keys(HEIGHTS) as Size[];

/**
 * Abre /preview/sizes, que tiene todos los controles juntos en los tres tamaños. `own`, cada uno con
 * su `size`; `inherit`, el del contenedor; `global`, una sola fila con el del sitio; `lists`, las
 * listas que no abre un campo.
 */
export async function openRows(
  page: Page,
  mode: 'own' | 'inherit' | 'global' | 'lists',
): Promise<void> {
  await page.goto(`/preview/sizes?mode=${mode}`);
  await page
    .locator(
      mode === 'lists' ? '[data-row] [role="treeitem"]' : '[data-row] mimi-pagination button',
    )
    .first()
    .waitFor();
  await page.evaluate(() => document.fonts.ready);
}

/** Una pieza de la fila de un tamaño. */
export const piece = (page: Page, row: string, name: string): Locator =>
  page.locator(`[data-row="${row}"] [data-piece-name="${name}"]`);
