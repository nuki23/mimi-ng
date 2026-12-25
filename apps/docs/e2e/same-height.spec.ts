import type { Page } from '@playwright/test';
import { expect, test } from './fixtures';
import { HEIGHTS, openRows, SIZES } from './size-rows';

/**
 * Lo que se pone uno al lado del otro mide lo mismo (0.11.0): 34, 44 y 50 px por fuera, con el
 * borde. Con el `size` de cada uno, con el de un contenedor y con el del sitio.
 */

/** Qué se mide cuando la caja que se ve no es el elemento del componente. */
const BOXES: Readonly<Record<string, string>> = {
  'input-otp': '[data-slot="box"]',
  'dropdown-menu': 'button',
  'tabs-underline': '[data-slot="list"]',
};

interface Measure {
  readonly name: string;
  readonly height: number;
  readonly top: number;
  /** Distancia del centro del texto al centro de la caja; `null` si no tiene texto. */
  readonly text: number | null;
}

/** La caja de cada pieza de una fila y dónde queda su texto. */
const measure = (page: Page, row: string): Promise<Measure[]> =>
  page.locator(`[data-row="${row}"]`).evaluate((el, boxes) => {
    const visible = (rect: DOMRect) => rect.width > 1 && rect.height > 1;
    return [...el.querySelectorAll<HTMLElement>('[data-piece-name]')].map((host) => {
      const name = host.dataset['pieceName']!;
      const self =
        ['button', 'button-icon', 'button-group', 'toolbar'].includes(name) ||
        host.matches('.mimi-shape');
      const box = self
        ? host
        : (host.querySelector<HTMLElement>(boxes[name] ?? '.mimi-shape') ?? host);
      const rect = box.getBoundingClientRect();
      let text: number | null = null;
      const walker = document.createTreeWalker(box, NodeFilter.SHOW_TEXT);
      while (text === null && walker.nextNode()) {
        const node = walker.currentNode;
        if (!node.textContent?.trim()) continue;
        const range = document.createRange();
        range.selectNodeContents(node);
        const line = range.getBoundingClientRect();
        // Solo lo que se ve dentro de la caja (un aviso para el lector de pantalla no cuenta).
        if (!visible(line) || line.top < rect.top - 1 || line.bottom > rect.bottom + 1) continue;
        text = (line.top + line.bottom) / 2 - (rect.top + rect.bottom) / 2;
      }
      return { name, height: rect.height, top: rect.top, text };
    });
  }, BOXES);

for (const mode of ['own', 'inherit', 'global'] as const) {
  for (const size of SIZES) {
    test(`${size}: todo mide ${HEIGHTS[size]} px (${mode})`, async ({ page }) => {
      if (mode === 'global')
        await page.addInitScript((s) => localStorage.setItem('mimi-docs-size', s), size);
      await openRows(page, mode);
      const pieces = await measure(page, mode === 'global' ? 'global' : size);
      expect(pieces.length).toBeGreaterThan(20);
      if (process.env['MIMI_E2E_TABLES'])
        console.log(size, mode, pieces.map((p) => `${p.name} ${p.height}`).join(' · '));

      const lines: number[] = [];
      for (const { name, height, top, text } of pieces) {
        expect.soft(Math.abs(height - HEIGHTS[size]), `${name}: ${height} px`).toBeLessThan(0.51);
        if (text !== null)
          expect
            .soft(Math.abs(text), `${name}: el texto, a ${text} px del centro`)
            .toBeLessThan(1.01);
        // Las piezas de una misma línea de la fila empiezan y terminan a la misma altura.
        let first = lines.find((line) => Math.abs(line - top) < 20);
        if (first === undefined) lines.push((first = top));
        expect.soft(Math.abs(top - first), `${name}: empieza en ${top}`).toBeLessThan(0.51);
      }
    });
  }
}
