import { example, expect, isPhone, openDoc, test } from './fixtures';

/**
 * Comprobaciones de maquetación que vivían fuera del repo (M.18): `stepper-lines.mjs`,
 * `sheet-scroll.mjs` y `block-states.mjs` de la puerta de la 0.8.0.
 */

test('Stepper: cada línea va de un círculo al siguiente, con el mismo hueco a los dos lados', async ({
  page,
}) => {
  await openDoc(page, '/docs/components/stepper');
  const steppers = page.locator('mimi-stepper');
  const count = await steppers.count();
  expect(count).toBeGreaterThan(0);
  let measured = 0;
  for (let s = 0; s < count; s++) {
    const stepper = steppers.nth(s);
    await stepper.scrollIntoViewIfNeeded();
    const gaps = await stepper.evaluate((el) => {
      const dots = [...el.querySelectorAll<HTMLElement>('[data-slot="indicator"]')];
      const lines = [...el.querySelectorAll<HTMLElement>('[data-slot="step-line"]')];
      return lines.map((line, i) => {
        const a = dots[i].getBoundingClientRect();
        const b = dots[i + 1].getBoundingClientRect();
        const l = line.getBoundingClientRect();
        const horizontal = Math.abs(b.top - a.top) < 2;
        return horizontal
          ? { start: l.left - a.right, end: b.left - l.right }
          : { start: l.top - a.bottom, end: b.top - l.bottom };
      });
    });
    for (const gap of gaps) {
      expect(
        gap.start,
        `stepper ${s}: la línea empieza después del círculo`,
      ).toBeGreaterThanOrEqual(-0.5);
      expect(gap.end, `stepper ${s}: la línea acaba antes del círculo`).toBeGreaterThanOrEqual(
        -0.5,
      );
      expect(Math.abs(gap.start - gap.end), `stepper ${s}: el mismo hueco`).toBeLessThanOrEqual(2);
      expect(gap.start, `stepper ${s}: la línea llega cerca del círculo`).toBeLessThanOrEqual(12);
      measured++;
    }
  }
  expect(measured).toBeGreaterThan(4);
});

for (const side of ['right', 'left', 'bottom'] as const) {
  test(`Sheet (${side}): abierta, la página no se mueve; el margen es igual; al cerrar, nada salta`, async ({
    page,
  }) => {
    await openDoc(page, '/docs/components/sheet');
    const sides = example(page, 'sides');
    await sides.scrollIntoViewIfNeeded();
    const scrollBefore = await page.evaluate(() => window.scrollY);
    const h1Before = (await page.locator('h1').first().boundingBox())!;
    const labels = { right: /derecha/i, left: /izquierda/i, bottom: /abajo/i };
    const trigger = sides.getByRole('button', { name: labels[side] });
    await trigger.focus();
    await page.keyboard.press('Enter');
    const frame = page.locator(`mimi-sheet-frame[data-side="${side}"]`);
    await expect(frame).toHaveAttribute('data-state', 'open');
    // La página no se desplaza ni se mueve de lado mientras está abierta.
    expect(await page.evaluate(() => window.scrollY)).toBe(scrollBefore);
    const h1Open = (await page.locator('h1').first().boundingBox())!;
    expect(Math.abs(h1Open.x - h1Before.x)).toBeLessThanOrEqual(0.5);
    // La rueda sobre el fondo no mueve la página (bloqueo de scroll del Sheet).
    if (!isPhone(test.info().project.name)) {
      await page.mouse.move(5, 300);
      await page.mouse.wheel(0, 400);
      expect(await page.evaluate(() => window.scrollY)).toBe(scrollBefore);
    }
    // El mismo margen en los lados que toca.
    const box = (await frame.boundingBox())!;
    const vw = await page.evaluate(() => document.documentElement.clientWidth);
    const vh = await page.evaluate(() => window.innerHeight);
    const margins = { left: box.x, right: vw - box.x - box.width, bottom: vh - box.y - box.height };
    const touches = side === 'bottom' ? ['left', 'right', 'bottom'] : [side, 'bottom'];
    const values = touches.map((t) => margins[t as keyof typeof margins]);
    expect(Math.max(...values) - Math.min(...values), JSON.stringify(margins)).toBeLessThanOrEqual(
      1,
    );
    await page.keyboard.press('Escape');
    await expect(frame).toHaveCount(0);
    expect(await page.evaluate(() => window.scrollY)).toBe(scrollBefore);
    await expect(trigger).toBeFocused();
  });
}

// Una prueba por Block: tres páginas con su vista previa no caben en los 30 s de una prueba.
for (const name of ['dashboard-01', 'kanban-01', 'table-01']) {
  test(`Blocks: a 360 px, cada estado del selector cabe en su botón (${name})`, async ({
    page,
  }, info) => {
    test.skip(!isPhone(info.project.name), 'solo en los teléfonos');
    await openDoc(page, `/docs/blocks/${name}`);
    const buttons = page.locator('[data-slot="states"] button');
    expect(await buttons.count()).toBeGreaterThan(1);
    const overflow = await buttons.evaluateAll((els) =>
      els.filter((b) => b.scrollWidth > b.clientWidth + 1).map((b) => b.textContent!.trim()),
    );
    expect(overflow, name).toEqual([]);
  });
}

test('Tema, en el teléfono: los colores de «Color principal» no se pisan', async ({
  page,
}, info) => {
  test.skip(!isPhone(info.project.name), 'solo en los teléfonos');
  await openDoc(page, '/docs/theme');
  const items = page.locator('[aria-labelledby="theme-primary"] button');
  await expect(items.first()).toBeVisible();
  const cut = await items.evaluateAll((els) =>
    els.filter((b) => b.scrollWidth > b.clientWidth + 1).map((b) => b.textContent!.trim()),
  );
  expect(cut).toEqual([]);
  // La página no se desplaza a lo ancho: lo hace solo la fila de colores.
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
    page.viewportSize()!.width,
  );
});

test('Reflujo a 320 px (WCAG 1.4.10): la cabecera del sitio no desborda en las guías', async ({
  page,
}, info) => {
  test.skip(info.project.name !== 'chromium', 'una vez basta: es la cabecera común');
  await page.setViewportSize({ width: 320, height: 700 });
  for (const path of ['/docs/introduction', '/docs/accessibility', '/docs/migration']) {
    await openDoc(page, path);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow, path).toBeLessThanOrEqual(0);
  }
});

test('Data Table, P1: size fija la base y density solo suma o resta relleno (seis combinaciones)', async ({
  page,
}, info) => {
  test.skip(isPhone(info.project.name), 'en el teléfono las filas son tarjetas');
  await openDoc(page, '/docs/components/data-table');
  const tables = example(page, 'sizes').locator('mimi-data-table');
  await expect(tables).toHaveCount(6);
  const measured = await tables.evaluateAll((all) =>
    all.map((table) => {
      const td = table.querySelector('tbody td')!;
      const th = table.querySelector('thead th')!;
      return {
        combo: `${table.getAttribute('data-size')}/${table.getAttribute('data-density')}`,
        row: Math.round(td.getBoundingClientRect().height),
        head: Math.round(th.getBoundingClientRect().height),
        text: getComputedStyle(td).fontSize,
      };
    }),
  );
  // Base (compacta −4 / cómoda +8 en la fila; la mitad en la cabecera): sm 34/32, md 42/38, lg 50/44.
  expect(measured).toEqual([
    { combo: 'sm/compact', row: 30, head: 30, text: '12px' },
    { combo: 'sm/comfortable', row: 42, head: 36, text: '12px' },
    { combo: 'md/compact', row: 38, head: 36, text: '13px' },
    { combo: 'md/comfortable', row: 50, head: 42, text: '13px' },
    { combo: 'lg/compact', row: 46, head: 42, text: '14px' },
    { combo: 'lg/comfortable', row: 58, head: 48, text: '14px' },
  ]);
});

test('Data Table en RTL: la barra y el pie con el relleno del inicio a la derecha (M.24)', async ({
  page,
}, info) => {
  test.skip(isPhone(info.project.name), 'la barra y el pie de escritorio');
  // Con «Simple», donde el pie es una barra: en «Mimi» flota centrado, con el mismo relleno a los
  // dos lados.
  await page.addInitScript(() => localStorage.setItem('mimi-docs-preset', 'simple'));
  await openDoc(page, '/docs/components/data-table');
  const pad = () =>
    page
      .locator('mimi-data-table')
      .first()
      .evaluate((table) =>
        ['toolbar', 'footer'].map((slot) => {
          const style = getComputedStyle(table.querySelector(`[data-slot="${slot}"]`)!);
          return { slot, left: style.paddingLeft, right: style.paddingRight };
        }),
      );
  await expect.poll(pad).toEqual([
    { slot: 'toolbar', left: '16px', right: '12px' },
    { slot: 'footer', left: '16px', right: '12px' },
  ]);
  await page.evaluate(() => document.documentElement.setAttribute('dir', 'rtl'));
  await expect.poll(pad).toEqual([
    { slot: 'toolbar', left: '12px', right: '16px' },
    { slot: 'footer', left: '12px', right: '16px' },
  ]);
});
