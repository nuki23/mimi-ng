import type { Locator, Page } from '@playwright/test';
import { expect, openDoc, test } from './fixtures';

/**
 * Gestos que necesitan medidas de verdad (F 8.15 y 8.16): arrastrar en Sortable List, bajar la hoja
 * con el dedo y hundirse al presionar. Los demás, en `components/gestures.spec.ts` de ui-core.
 */
const PREVIEW = '[data-slot="example-preview"]';

const center = async (target: Locator) => {
  const box = (await target.boundingBox())!;
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
};

async function drag(page: Page, from: { x: number; y: number }, to: { x: number; y: number }) {
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await page.mouse.move(from.x, from.y + (to.y > from.y ? 8 : -8), { steps: 4 });
  await page.mouse.move(to.x, to.y, { steps: 10 });
}

test('Sortable List: arrastrar por el asa cambia el orden', async ({ page }) => {
  await openDoc(page, '/docs/components/sortable-list');
  const list = page.locator(`${PREVIEW} mimi-sortable-list`).first();
  const items = list.getByRole('listitem');
  await expect(items).toHaveCount(4);
  await list.scrollIntoViewIfNeeded();
  const names = async () => (await items.allInnerTexts()).map((text) => text.trim());
  expect(await names()).toEqual(['Diseñar', 'Construir', 'Probar', 'Publicar']);
  const last = await center(items.nth(2));
  await drag(page, await center(items.nth(0).locator('[data-slot="handle"]')), {
    ...last,
    y: last.y + 6,
  });
  await expect(page.locator('.cdk-drag-preview')).toHaveCount(1);
  await page.mouse.up();
  await expect.poll(names).toEqual(['Construir', 'Probar', 'Diseñar', 'Publicar']);
});

test('La hoja: un poco hacia abajo vuelve a su sitio; más de la cuenta, se cierra', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openDoc(page, '/docs/components/sheet');
  const trigger = page.locator(PREVIEW).getByRole('button', { name: 'Abajo', exact: true });
  await trigger.scrollIntoViewIfNeeded();
  // Con el teclado: Safari no enfoca un botón al hacer clic, y el foco vuelve a lo que lo tenía.
  await trigger.focus();
  await page.keyboard.press('Enter');
  const frame = page.locator('mimi-sheet-frame');
  await expect(frame).toHaveAttribute('data-state', 'open');
  const still = () => expect.poll(() => frame.evaluate((el) => el.getAnimations().length)).toBe(0);
  await still();
  const top = (await frame.boundingBox())!.y;
  const handle = await center(frame.locator('[data-slot="handle"]'));

  await drag(page, handle, { x: handle.x, y: handle.y + 24 });
  // Sigue al puntero mientras se arrastra.
  await expect.poll(async () => (await frame.boundingBox())!.y).toBeGreaterThan(top + 15);
  // Quieto antes de soltar: un gesto rápido la cierra aunque sea corto.
  await page.evaluate(() => new Promise((done) => setTimeout(done, 400)));
  await page.mouse.up();
  await expect.poll(async () => Math.abs((await frame.boundingBox())!.y - top)).toBeLessThan(1);
  await expect(frame).toHaveAttribute('data-state', 'open');

  await drag(page, handle, { x: handle.x, y: 840 });
  await page.mouse.up();
  await expect(frame).toHaveCount(0);
  await expect(trigger).toBeFocused();
});

// Las dos escalas del tema: `--mimi-press-scale` (Button) y `-sm` (Checkbox).
for (const [name, path, selector] of [
  ['Button', 'button', 'button[mimiBtn]'],
  ['Checkbox', 'checkbox', 'button[role="checkbox"]'],
])
  test(`${name} se hunde al presionar, y con movimiento reducido no`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await openDoc(page, `/docs/components/${path}`);
    const target = page.locator(`${PREVIEW} ${selector}`).first();
    await target.scrollIntoViewIfNeeded();
    const { x, y } = await center(target);
    const scale = () => target.evaluate((el) => parseFloat(getComputedStyle(el).scale) || 1);
    await page.mouse.move(x, y);
    expect(await scale()).toBe(1);
    await page.mouse.down();
    await expect.poll(scale).toBeLessThan(0.99);
    // Sin soltar: `:active` sigue, y ya no se hunde.
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await expect.poll(scale).toBe(1);
    expect(await target.evaluate((el) => el.matches(':active'))).toBe(true);
    await page.mouse.up();
  });
