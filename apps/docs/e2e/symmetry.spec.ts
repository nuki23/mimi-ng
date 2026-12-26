import type { Locator } from '@playwright/test';
import { expect, openDoc, test } from './fixtures';
import { SIZES, openRows, piece } from './size-rows';

/**
 * En una caja con piezas dentro, las curvas van en paralelo (0.11.0): radio de fuera = radio de
 * dentro + relleno + borde, con 1 px de margen. Se mide en /preview/sizes.
 */

/** El radio que se ve (nunca pasa de la mitad del lado) y la caja de un elemento. */
const shape = (target: Locator) =>
  target.evaluate((el) => {
    const { x, y, width, height } = el.getBoundingClientRect();
    const radius = parseFloat(getComputedStyle(el).borderTopLeftRadius);
    return { x, y, width, height, radius: Math.min(radius, width / 2, height / 2) };
  });

async function expectParallel(outer: Locator, inner: Locator, name: string): Promise<void> {
  const [out, inside] = [await shape(outer), await shape(inner)];
  // Lo que hay entre los dos bordes: el lado más cercano (una pieza puede ir a la derecha).
  const gap = Math.min(
    inside.x - out.x,
    out.x + out.width - inside.x - inside.width,
    Math.abs(inside.y - out.y) || Infinity,
  );
  if (process.env['MIMI_E2E_TABLES'])
    console.log(`${name}: fuera ${out.radius}, dentro ${inside.radius}, separación ${gap}`);
  expect
    .soft(
      Math.abs(out.radius - inside.radius - gap),
      `${name}: fuera ${out.radius}, dentro ${inside.radius}, separación ${gap}`,
    )
    .toBeLessThanOrEqual(1);
}

for (const [name, inner] of [
  ['toggle-group', 'button'],
  ['tabs-pill', '[role="tab"]'],
  ['pagination', 'button'],
  ['input-group', 'button'],
  ['number-input', 'button'],
  ['password', 'button'],
]) {
  test(`${name}: el radio de la caja es el de su pieza más la separación y el borde`, async ({
    page,
  }) => {
    await openRows(page, 'own');
    for (const size of SIZES) {
      const host = piece(page, size, name);
      // La caja que se ve es el anfitrión o la primera de dentro.
      const outer = host
        .locator('.mimi-shape')
        .or(host.and(page.locator('.mimi-shape')))
        .first();
      await expectParallel(outer, outer.locator(inner).first(), `${name} ${size}`);
    }
  });
}

for (const [name, path, box, row] of [
  // En Command, la curva es la de su buscador (0.11.1).
  ['command', '/docs/components/command', 'mimi-command', '[data-slot="search"]'],
  ['tree', '/docs/components/tree', 'mimi-tree', '[role="treeitem"]'],
]) {
  test(`${name}: el radio de la caja es el de sus filas más el relleno y el borde`, async ({
    page,
  }) => {
    await openDoc(page, path);
    const outer = page.locator(`main ${box}:visible`).first();
    for (const size of SIZES) {
      await outer.evaluate((el, s) => el.setAttribute('data-size', s), size);
      await expectParallel(outer, outer.locator(row).first(), `${name} ${size}`);
    }
  });
}

for (const [name, trigger, row] of [
  ['select', 'button', '[role="option"]'],
  ['combobox', 'input', '[role="option"]'],
  ['dropdown-menu', 'button', '[role="menuitem"]'],
  ['time-picker', 'button', '[role="option"]'],
]) {
  test(`${name}: el radio del panel es el de sus filas más el relleno y el borde`, async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'en el teléfono, la lista abre en una hoja');
    await openRows(page, 'own');
    for (const size of SIZES) {
      await piece(page, size, name).locator(trigger).first().click();
      const panel = page.locator('[data-mimi-overlay-panel]:visible');
      if (name === 'combobox' && !(await panel.isVisible())) await page.keyboard.press('ArrowDown');
      await expect(panel).toBeVisible();
      await panel.evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
      await expectParallel(panel, panel.locator(row).first(), `${name} ${size}`);
      await page.keyboard.press('Escape');
      await expect(panel).toHaveCount(0);
    }
  });
}
