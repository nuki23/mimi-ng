import { expect, openDoc, test } from './fixtures';

/** Lo que encontró la revisión de la 0.13.0 y solo se ve en un navegador; cada prueba fallaba antes. */

/*
 * Lo que se pinta está en `::before`, no en el elemento: WebKit puede tener las coordenadas al día en
 * uno y no en el otro, y una captura de Playwright sale bien aunque en la pantalla no se mueva.
 */
test('la luz pintada sigue al puntero, y lo de dentro no recibe sus coordenadas', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'con el dedo no se enciende');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await openDoc(page, '/docs/components/card');
  const card = page.locator('main [data-slot="example"] .mimi-light:visible').first();
  await card.scrollIntoViewIfNeeded();
  const box = (await card.boundingBox())!;
  await page.mouse.move(box.x - 6, box.y - 6);
  for (const x of [40, 120, 200]) {
    await page.mouse.move(box.x + x, box.y + 12);
    await expect(card).toHaveAttribute('data-light');
    const painted = await card.evaluate((el: HTMLElement) => ({
      x: el.style.getPropertyValue('--mimi-mx'),
      before: getComputedStyle(el, '::before').backgroundImage,
      child: getComputedStyle(el.firstElementChild!).getPropertyValue('--mimi-mx'),
    }));
    expect(Math.abs(parseFloat(painted.x) - x)).toBeLessThanOrEqual(1);
    expect(painted.before).toContain(`at ${painted.x} `);
    expect(painted.child).toBe('');
  }
});

/*
 * El corte de las clases `max-sm:` son 40rem, y en una media query el rem es la letra del navegador:
 * con 20 px, 800 px. A 700 px la tabla ya son tarjetas.
 */
test('Table, stack: con la letra del navegador agrandada, cada tarjeta lleva sus etiquetas', async ({
  playwright,
  baseURL,
}, testInfo) => {
  test.skip(testInfo.project.name !== 'chromium', 'la letra del navegador se cambia en Chromium');
  // Abre su propio navegador: con la máquina cargada, tarda.
  test.slow();
  const browser = await playwright.chromium.launch({
    args: ['--blink-settings=defaultFontSize=20'],
  });
  try {
    const page = await browser.newPage({ baseURL, viewport: { width: 700, height: 900 } });
    await page.route(
      (url) => url.origin !== new URL(baseURL!).origin,
      (route) => route.abort('blockedbyclient'),
    );
    await page.goto('/docs/components/table', { waitUntil: 'domcontentloaded' });
    const table = page.locator('table[data-mobile="stack"]').first();
    await expect(table).toHaveCSS('display', 'block');
    const cell = table.locator('tbody td').nth(1);
    await expect(cell).toHaveAttribute('data-label', 'Cliente');
  } finally {
    await browser.close();
  }
});
