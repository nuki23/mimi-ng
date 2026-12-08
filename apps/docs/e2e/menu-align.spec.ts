import { expect, openDoc, test } from './fixtures';

/**
 * `align="end"` escrito como atributo en `<mimi-dropdown-menu>` (08/12/2026): Chrome lo aplicaba
 * como `text-align: end` y, como el panel se monta dentro del elemento, todo el menú salía
 * alineado a la derecha. Los dos ejemplos que lo usan: el menú destructivo de Dropdown Menu y el
 * de las acciones de archivo de Context Menu.
 */
test.beforeEach(({}, testInfo) => {
  test.skip(testInfo.project.name !== 'chromium', 'el panel de escritorio, en Chromium');
});

for (const [path, trigger] of [
  ['/docs/components/dropdown-menu', 'main button[aria-label="Acciones"][aria-haspopup="menu"]'],
  ['/docs/components/context-menu', 'main button[aria-haspopup="menu"]'],
] as const) {
  test(`${path}: el menú con align="end" tiene el texto a la izquierda`, async ({ page }) => {
    await openDoc(page, path);
    const button = page.locator(trigger).first();
    await button.scrollIntoViewIfNeeded();
    await button.click();
    const items = page.locator('[role="menu"] [role^="menuitem"]');
    await expect(items.first()).toBeVisible();
    for (const align of await items.evaluateAll((els) =>
      els.map((el) => getComputedStyle(el).textAlign),
    )) {
      expect(['left', 'start']).toContain(align);
    }
    // El panel sigue alineado al final del disparador.
    const [menuRight, triggerRight] = await Promise.all([
      page.locator('[role="menu"]').evaluate((el) => el.getBoundingClientRect().right),
      button.evaluate((el) => el.getBoundingClientRect().right),
    ]);
    expect(Math.abs(menuRight - triggerRight)).toBeLessThanOrEqual(1);
  });
}
