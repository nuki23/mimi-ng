import { expect, openDoc, test } from './fixtures';

/** Rating: el tamaño de cada estrella para el puntero (WCAG 2.5.8, AA: 24 × 24 px). */
test.beforeEach(async ({}, testInfo) => {
  test.skip(testInfo.project.name !== 'chromium', 'las medidas se comprueban en Chromium');
});

for (const { size, star } of [
  { size: 'sm', star: 16 },
  { size: 'md', star: 20 },
]) {
  test(`cada estrella mide 24 × 24 px o más, también en ${size} (M.49)`, async ({ page }) => {
    await page.addInitScript((s) => localStorage.setItem('mimi-docs-size', s), size);
    await openDoc(page, '/docs/components/rating');
    const stars = page.locator('[data-slot="example"] mimi-rating [role="radio"]');
    const measures = await stars.evaluateAll((all) =>
      all.slice(0, 5).map((el) => {
        const { width, height } = el.getBoundingClientRect();
        return { width, height, star: el.querySelector('svg')!.getBoundingClientRect().width };
      }),
    );
    expect(measures).toHaveLength(5);
    for (const measure of measures) {
      expect(measure.width).toBeGreaterThanOrEqual(24);
      expect(measure.height).toBeGreaterThanOrEqual(24);
      // Crece el área, no el dibujo.
      expect(measure.star).toBeCloseTo(star, 0);
    }
  });
}
