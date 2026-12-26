import type { Page } from '@playwright/test';
import { expect, test } from './fixtures';
import { openRows, piece, SIZES } from './size-rows';

/**
 * Las listas siguen el tamaño del campo que las abre (0.11.0): opciones, buscador y atajos de 34, 40
 * y 46 px, con el texto del campo. En la hoja del teléfono, 44 px como mínimo en los tres tamaños.
 */

const ROWS = { sm: 34, md: 40, lg: 46 } as const;
const TEXT = { sm: 13.5, md: 14.5, lg: 16 } as const;
const TOUCH = 44;

/** Cada lista: su pieza en la página, qué se pulsa para abrirla y qué se mide dentro. */
const LISTS = [
  ['Select', 'select', 'button', '[role="option"]'],
  ['El buscador de Select', 'select', 'button', 'div:has(> input)'],
  ['Combobox', 'combobox', 'input', '[role="option"]'],
  ['Dropdown Menu', 'dropdown-menu', 'button', '[role="menuitem"]'],
  ['Time Picker', 'time-picker', 'button', '[role="option"]'],
  ['Los atajos de Date Range', 'date-range', 'button', '[data-slot="presets"] button'],
  [
    'El tamaño de página de Pagination',
    'pagination',
    'mimi-pagination-page-size button',
    '[role="option"]',
  ],
] as const;

/** Las que no abre un campo (0.11.1), con lo que baja su letra: Sidebar y Tree, medio píxel. */
const ALONE = [
  ['Command', 'command', '[role="option"]', 0],
  ['Sidebar', 'sidebar', '[mimiSidebarItem]', 0.5],
  ['Tree', 'tree', '[role="treeitem"]', 0.5],
] as const;

for (const [name, host, row, less] of ALONE) {
  test(`${name}: sus filas miden lo que las de una lista, en píldora`, async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile && host === 'sidebar', 'en el teléfono, Sidebar es una hoja cerrada');
    await openRows(page, 'lists');
    for (const size of SIZES) {
      const rows = await piece(page, size, host)
        .locator(row)
        .evaluateAll((all) =>
          all.map((el) => ({
            height: (el as HTMLElement).offsetHeight,
            radius: parseFloat(getComputedStyle(el).borderTopLeftRadius),
            text: parseFloat(getComputedStyle(el).fontSize),
          })),
        );
      expect(rows, `${name} ${size}`).toHaveLength(2);
      const height = isMobile ? Math.max(TOUCH, ROWS[size]) : ROWS[size];
      for (const found of rows) {
        expect.soft(found.height, `${name} ${size}`).toBe(height);
        expect.soft(found.radius, `${name} ${size}: radio`).toBeGreaterThanOrEqual(height / 2);
        expect.soft(found.text, `${name} ${size}: texto`).toBeCloseTo(TEXT[size] - less, 1);
      }
    }
  });
}

/** El panel abierto: flotante, o la hoja en el teléfono. */
const openPanel = (page: Page) =>
  page.locator('[data-mimi-overlay-panel]:visible, mimi-sheet-frame').last();

for (const [name, host, trigger, row] of LISTS) {
  test(`${name}: mide lo que pide su tamaño`, async ({ page, isMobile }) => {
    test.skip(isMobile && host === 'pagination', 'en el teléfono, Pagination no lo muestra');
    await openRows(page, 'own');
    for (const size of SIZES) {
      await piece(page, size, host).locator(trigger).first().click();
      const panel = openPanel(page);
      if (host === 'combobox' && !(await panel.isVisible())) await page.keyboard.press('ArrowDown');
      const item = panel.locator(row).first();
      await expect(item).toBeVisible();
      await panel.evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
      const { height, text } = await item.evaluate((el) => {
        const label = el.querySelector('input') ?? el;
        return {
          height: (el as HTMLElement).offsetHeight,
          text: parseFloat(getComputedStyle(label).fontSize),
        };
      });
      if (isMobile) {
        expect.soft(height, `${name} ${size}`).toBeGreaterThanOrEqual(TOUCH);
      } else {
        expect.soft(height, `${name} ${size}`).toBe(ROWS[size]);
        expect.soft(text, `${name} ${size}: texto`).toBeCloseTo(TEXT[size], 1);
      }
      await page.keyboard.press('Escape');
      await expect(page.locator('[data-mimi-overlay-panel], mimi-sheet-frame')).toHaveCount(0);
    }
  });
}
