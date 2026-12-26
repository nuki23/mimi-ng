import type { Page } from '@playwright/test';
import { expect, openDoc, test } from './fixtures';
import { openRows, piece } from './size-rows';

/** Lo pendiente de la 1.0-28 que no es de «los 8» (0.11.1). */

/** Los nombres de una fila de pestañas y el indicador, medidos en la pantalla. */
const measureTabs = (page: Page) =>
  page
    .locator('mimi-tabs [data-slot="list"]')
    .first()
    .evaluate((host) => {
      const labels = [...host.querySelectorAll<HTMLElement>('[role="tab"] [data-slot="label"]')];
      const rects = labels.map((el) => el.getBoundingClientRect());
      const active = host.querySelector('[role="tab"][aria-selected="true"]')!;
      const indicator = host.querySelector('[data-slot="indicator"]')!.getBoundingClientRect();
      const box = active.getBoundingClientRect();
      return {
        cut: labels.filter((el) => el.scrollWidth > el.clientWidth + 1).map((el) => el.textContent),
        gaps: rects.slice(1).map((rect, i) => rect.left - rects[i].right),
        off: Math.max(Math.abs(indicator.left - box.left), Math.abs(indicator.width - box.width)),
        page: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      };
    });

test('Tabs a 360 px: los nombres no se tocan ni se cortan, y el indicador los sigue', async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 780 });
  await page.goto('/');
  const tabs = page.locator('mimi-tabs [data-slot="list"]').first();
  await tabs.scrollIntoViewIfNeeded();
  await expect(tabs.getByRole('tab')).toHaveCount(5);
  await page.evaluate(() => document.fonts.ready);
  // Los cinco caben sin desplazar la fila.
  await expect
    .poll(() => tabs.evaluate((el) => el.scrollWidth - el.clientWidth))
    .toBeLessThanOrEqual(0);
  for (const name of ['Calendario', 'Ajustes', 'Panel']) {
    const tab = tabs.getByRole('tab', { name });
    await tab.click();
    await expect(tab).toHaveAttribute('aria-selected', 'true');
    await expect.poll(async () => (await measureTabs(page)).off, { message: name }).toBeLessThan(2);
    const { cut, gaps, page: overflow } = await measureTabs(page);
    expect(cut, name).toEqual([]);
    expect(Math.min(...gaps), name).toBeGreaterThanOrEqual(7);
    expect(overflow, name).toBeLessThanOrEqual(0);
    // La elegida queda entera a la vista, aunque la fila se desplace.
    await expect(tab).toBeInViewport({ ratio: 0.99 });
  }
});

test('Tabs: si los nombres caben, una fila que se ajusta mide lo de siempre', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await openDoc(page, '/docs/components/tabs');
  // En una fila que se ajusta a su contenido, la pestaña más larga mide lo que su contenido.
  const slack = () =>
    page.locator('main mimi-tabs [data-slot="list"]').evaluateAll((lists) =>
      Math.min(
        ...lists.map((list) =>
          Math.min(
            ...[...list.querySelectorAll('[role="tab"]')].map((tab) => {
              const range = document.createRange();
              range.selectNodeContents(tab);
              return tab.getBoundingClientRect().width - range.getBoundingClientRect().width;
            }),
          ),
        ),
      ),
    );
  await expect.poll(slack).toBeLessThan(1);
});

test('Tabs: si la dirección cambia en vivo, el indicador sigue a su pestaña', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 780 });
  await page.goto('/');
  const tabs = page.locator('mimi-tabs [data-slot="list"]').first();
  await tabs.scrollIntoViewIfNeeded();
  await tabs.getByRole('tab', { name: 'Ajustes' }).click();
  await expect.poll(async () => (await measureTabs(page)).off).toBeLessThan(2);
  await tabs.evaluate((el) => (el.closest('mimi-tabs') as HTMLElement).setAttribute('dir', 'rtl'));
  await expect.poll(async () => (await measureTabs(page)).off).toBeLessThan(2);
});

test('Tabs: una fila que se desplaza conserva los 44 px para el dedo', async ({
  page,
  isMobile,
}) => {
  test.skip(!isMobile, 'el dedo');
  await page.setViewportSize({ width: 280, height: 780 });
  await page.addInitScript(() => localStorage.setItem('mimi-docs-size', 'sm'));
  await page.goto('/');
  const tabs = page.locator('mimi-tabs [data-slot="list"]').first();
  await tabs.scrollIntoViewIfNeeded();
  await expect
    .poll(() => tabs.evaluate((el) => el.scrollWidth - el.clientWidth))
    .toBeGreaterThan(0);
  // El alto que de verdad responde, en el centro de la primera pestaña.
  const height = () =>
    tabs
      .getByRole('tab')
      .first()
      .evaluate((tab) => {
        const box = tab.getBoundingClientRect();
        const x = box.left + box.width / 2;
        let count = 0;
        for (let y = box.top - 30; y < box.bottom + 30; y++)
          if (tab.contains(document.elementFromPoint(x, y))) count++;
        return count;
      });
  await expect.poll(height).toBeGreaterThanOrEqual(43);
});

test('Dropdown Menu: el anillo del foco de una opción deshabilitada se ve entero', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'el anillo es del teclado');
  await openDoc(page, '/docs/components/dropdown-menu');
  const triggers = page.locator('main [data-slot="example"] button[aria-haspopup="menu"]');
  const count = await triggers.count();
  for (let i = 0; i < count; i++) {
    await triggers.nth(i).focus();
    await page.keyboard.press('Enter');
    const item = page.locator('[role="menuitem"][aria-disabled="true"]').first();
    await expect(page.locator('[role="menuitem"]:focus')).toBeVisible();
    if (!(await item.count())) {
      await page.keyboard.press('Escape');
      await expect(page.locator('[role="menu"]')).toHaveCount(0);
      continue;
    }
    const isFocused = () => item.evaluate((el) => el === document.activeElement);
    for (let n = 0; n < 12 && !(await isFocused()); n++) await page.keyboard.press('ArrowDown');
    expect(await isFocused()).toBe(true);
    const style = await item.evaluate((el) => ({
      item: getComputedStyle(el).opacity,
      text: getComputedStyle(el.querySelector('span:not([aria-hidden])')!).opacity,
      ring: getComputedStyle(el).boxShadow,
    }));
    expect(style.item).toBe('1');
    expect(parseFloat(style.text)).toBeLessThan(1);
    expect(style.ring).toContain('2px');
    return;
  }
  throw new Error('Ningún ejemplo tiene una opción deshabilitada');
});

test('Pagination sm: con el dedo, el campo de la página se toca en 44 px de alto', async ({
  page,
  isMobile,
}) => {
  test.skip(!isMobile, 'solo en los teléfonos');
  await openRows(page, 'own');
  const field = piece(page, 'sm', 'pagination').locator('input').first();
  await field.scrollIntoViewIfNeeded();
  // Lo que recibe el toque a 21 px del centro, arriba y abajo: el campo o su etiqueta.
  const hits = await field.evaluate((el: HTMLInputElement) => {
    const { left, top, width, height } = el.getBoundingClientRect();
    return [-21, 0, 21].map((y) => {
      const hit = document.elementFromPoint(left + width / 2, top + height / 2 + y);
      return hit === el || hit?.closest('label')?.control === el;
    });
  });
  expect(hits).toEqual([true, true, true]);
  const box = (await field.boundingBox())!;
  await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2 - 20);
  await expect(field).toBeFocused();
});
