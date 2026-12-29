import type { Locator, Page } from '@playwright/test';
import { example, expect, isPhone, openDoc, test } from './fixtures';

/**
 * Los paneles caben en la ventana (0.13.0, tanda 2): se abren hacia donde hay sitio y, si no lo hay
 * a ningún lado, se achican y se desplazan por dentro. Con la página desplazada, con la ventana baja
 * y al cambiar el tamaño con el panel abierto. En el teléfono son hojas (`sheets.spec.ts`).
 */
const PANELS = [
  { page: 'select', trigger: 'button[role="combobox"]' },
  { page: 'combobox', trigger: 'input[role="combobox"]' },
  { page: 'date-picker', trigger: 'mimi-date-picker button' },
  { page: 'date-range', trigger: 'mimi-date-range-picker button' },
  { page: 'time-picker', trigger: 'mimi-time-picker button' },
  { page: 'color-picker', trigger: 'mimi-color-input button' },
  { page: 'popover', trigger: 'button[aria-haspopup="dialog"]' },
  { page: 'dropdown-menu', trigger: 'button[aria-haspopup="menu"]' },
] as const;

const LOW = { width: 1280, height: 500 };

/** Deja el borde de arriba del disparador a `top` px del de la ventana. */
async function placeAt(trigger: Locator, top: number): Promise<void> {
  await trigger.evaluate((element, y) => {
    // Sitio de sobra: el primer ejemplo de una página y el último también llegan a `top`.
    // En píxeles: con `vh`, cambiar el alto de la ventana movería la página.
    document.body.style.paddingBlock = '900px';
    window.scrollBy({ top: element.getBoundingClientRect().top - y, behavior: 'instant' });
  }, top);
  await expect
    .poll(() => trigger.evaluate((element) => Math.round(element.getBoundingClientRect().top)))
    .toBeCloseTo(top, -1);
}

/** El panel abierto: su caja, y si lo que no cabe se puede alcanzar con scroll. */
function measure(page: Page) {
  return page.evaluate(() => {
    const pane = [...document.querySelectorAll<HTMLElement>('.cdk-overlay-pane')].find(
      (element) => element.offsetHeight > 0,
    );
    if (!pane) return null;
    const box = pane.getBoundingClientRect();
    // Lo de dentro que se sale de la caja sin que nadie lo desplace.
    const lost = [...pane.querySelectorAll<HTMLElement>('*')].some((element) => {
      const style = getComputedStyle(element);
      if (style.overflowY !== 'hidden' || element.closest('.sr-only, mark, svg')) return false;
      return element.clientHeight > 40 && element.scrollHeight > element.clientHeight + 1;
    });
    return { top: box.top, bottom: box.bottom, height: box.height, lost };
  });
}

async function expectInside(page: Page): Promise<void> {
  const height = page.viewportSize()!.height;
  await expect
    .poll(async () => {
      const box = await measure(page);
      if (!box) return 'cerrado';
      if (box.top < -0.5) return `sale por arriba: ${box.top}`;
      if (box.bottom > height + 0.5) return `sale por abajo: ${box.bottom} de ${height}`;
      if (box.height < 60) return `muy bajo: ${box.height}`;
      return box.lost ? 'contenido cortado sin scroll' : 'dentro';
    })
    .toBe('dentro');
}

test.beforeEach(({ page: _page }, info) => {
  test.skip(isPhone(info.project.name), 'en el teléfono los paneles son hojas');
});

for (const panel of PANELS) {
  const triggerOf = (page: Page) =>
    page.locator(`[data-slot="doc-page"] [data-slot="example"] ${panel.trigger}`).first();

  test(`${panel.page}: cerca del borde de abajo, el panel queda dentro de la ventana`, async ({
    page,
  }) => {
    await openDoc(page, `/docs/components/${panel.page}`);
    const trigger = triggerOf(page);
    await placeAt(trigger, 734);
    await trigger.click();
    await expectInside(page);
  });

  test(`${panel.page}: con la ventana baja, el panel cabe o se desplaza`, async ({ page }) => {
    await page.setViewportSize(LOW);
    await openDoc(page, `/docs/components/${panel.page}`);
    const trigger = triggerOf(page);
    await placeAt(trigger, 230);
    await trigger.click();
    await expectInside(page);
  });

  test(`${panel.page}: si la ventana se achica con el panel abierto, se vuelve a ajustar`, async ({
    page,
  }) => {
    await openDoc(page, `/docs/components/${panel.page}`);
    const trigger = triggerOf(page);
    await placeAt(trigger, 230);
    await trigger.click();
    await expectInside(page);
    await page.setViewportSize(LOW);
    await expectInside(page);
    // Y al volver a crecer, recupera su alto.
    const low = (await measure(page))!.height;
    await page.setViewportSize({ width: 1280, height: 900 });
    await expectInside(page);
    await expect.poll(async () => (await measure(page))!.height).toBeGreaterThanOrEqual(low);
  });
}

test('select: con sitio arriba se abre hacia arriba, aunque la lista llegue después', async ({
  page,
}) => {
  await openDoc(page, '/docs/components/select');
  const trigger = page.locator('[data-slot="example"] button[role="combobox"]').first();
  await placeAt(trigger, 734);
  await trigger.click();
  await expect(page.locator('[data-mimi-overlay-panel]')).toHaveAttribute('data-side', 'top');
  const field = (await trigger.boundingBox())!;
  await expect.poll(async () => (await measure(page))!.bottom).toBeLessThan(field.y);
});

test('select: el panel sigue dentro al desplazar la página', async ({ page }) => {
  await openDoc(page, '/docs/components/select');
  const trigger = page.locator('[data-slot="example"] button[role="combobox"]').first();
  await placeAt(trigger, 300);
  await trigger.click();
  await expectInside(page);
  for (const delta of [-250, -150, 200]) {
    await page.evaluate((y) => window.scrollBy({ top: y, behavior: 'instant' }), delta);
    await expectInside(page);
  }
});

test('select: la opción elegida se ve al abrir, también con la lista encogida', async ({
  page,
}) => {
  await page.setViewportSize(LOW);
  await openDoc(page, '/docs/components/select');
  const trigger = example(page, 'long-list').locator('button[role="combobox"]').first();
  await placeAt(trigger, 230);
  await trigger.click();
  // La última opción: se elige y se vuelve a abrir.
  await page.keyboard.press('End');
  await page.keyboard.press('Enter');
  await expect(page.locator('[data-mimi-overlay-panel]')).toHaveCount(0);
  await trigger.click();
  await expectInside(page);
  const visible = () =>
    page.evaluate(() => {
      const option = document.querySelector('[role="option"][aria-selected="true"]');
      const list = option?.closest('[role="listbox"]');
      if (!option || !list) return false;
      const item = option.getBoundingClientRect();
      const box = list.getBoundingClientRect();
      return item.top >= box.top - 1 && item.bottom <= box.bottom + 1;
    });
  await expect.poll(visible).toBe(true);
});

for (const height of [900, 500]) {
  test(`menús: el submenú queda dentro de la ventana (${height} px de alto)`, async ({ page }) => {
    await page.setViewportSize({ width: 1280, height });
    await openDoc(page, '/docs/components/dropdown-menu');
    const trigger = example(page, 'submenu').locator('button[aria-haspopup="menu"]').first();
    await placeAt(trigger, height - 100);
    await trigger.click();
    await expectInside(page);
    const sub = page.locator('mimi-menu-sub [role="menuitem"][aria-haspopup]').first();
    await sub.focus();
    await page.keyboard.press('ArrowRight');
    const menu = page.locator('mimi-menu-sub [role="menu"]').first();
    await expect(menu).toBeVisible();
    await expect
      .poll(() =>
        menu.evaluate((element) => {
          const box = element.getBoundingClientRect();
          return box.top >= 0 && box.bottom <= innerHeight && box.left >= 0;
        }),
      )
      .toBe(true);
    // Se ve de verdad: nada lo recorta (el menú de afuera puede llevar scroll).
    const hit = await menu.evaluate((element) => {
      const box = element.getBoundingClientRect();
      const at = document.elementFromPoint(box.left + box.width / 2, box.top + 12);
      return !!at && element.contains(at);
    });
    expect(hit).toBe(true);
  });
}

test('menús: en una ventana muy baja, el menú se desplaza y el submenú no se recorta', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 260 });
  await openDoc(page, '/docs/components/dropdown-menu');
  const trigger = example(page, 'submenu').locator('button[aria-haspopup="menu"]').first();
  await placeAt(trigger, 110);
  await trigger.click();
  await expectInside(page);
  const sub = page.locator('mimi-menu-sub [role="menuitem"][aria-haspopup]').first();
  await sub.focus();
  await page.keyboard.press('ArrowRight');
  const menu = page.locator('mimi-menu-sub [role="menu"]').first();
  await expect(menu).toBeVisible();
  await expect
    .poll(() =>
      menu.evaluate((element) => {
        const box = element.getBoundingClientRect();
        const at = document.elementFromPoint(box.left + box.width / 2, box.top + 12);
        return box.top >= 0 && box.bottom <= innerHeight && !!at && element.contains(at);
      }),
    )
    .toBe(true);
});

test('context menu: abierto cerca de una esquina, queda dentro', async ({ page }) => {
  await page.setViewportSize(LOW);
  await openDoc(page, '/docs/components/context-menu');
  const zone = example(page, 'submenu').locator('[data-state][tabindex="0"]').first();
  await placeAt(zone, 200);
  const box = (await zone.boundingBox())!;
  await page.mouse.click(box.x + box.width / 2, Math.min(box.y + box.height - 8, 470), {
    button: 'right',
  });
  await expectInside(page);
});
