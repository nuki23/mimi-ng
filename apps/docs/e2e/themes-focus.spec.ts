import type { Locator, Page } from '@playwright/test';
import { expect, openDoc, test } from './fixtures';

/**
 * El foco y el error de cada tema, medidos en lo que se pinta (revisión de accesibilidad de la
 * 0.12.0): cuántos píxeles cambian con 3:1 o más. axe no lo comprueba.
 */
const MODES = ['light', 'dark'] as const;

test.skip(
  ({ browserName, isMobile }) => browserName !== 'chromium' || isMobile,
  'una medida basta',
);

/** Abre «Estados» (o la página que se pida) con un tema puesto y sin nada que se mueva. */
async function open(page: Page, theme: string, scheme: 'light' | 'dark', path = '/docs/states') {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.addInitScript((id) => localStorage.setItem('mimi-docs-preset', id), theme);
  await openDoc(page, path, scheme);
  if (theme !== 'mimi')
    await expect(page.locator(`style#mimi-docs-preset[data-theme="${theme}"]`)).toBeAttached();
  await page.addStyleTag({
    content: '*,*::before,*::after{transition:none!important;caret-color:transparent!important}',
  });
}

/** La imagen de un elemento con lo que lleva alrededor (el anillo del foco va por fuera). */
async function shot(page: Page, target: Locator): Promise<string> {
  const box = (await target.boundingBox())!;
  const clip = { x: box.x - 8, y: box.y - 8, width: box.width + 16, height: box.height + 16 };
  return (await page.screenshot({ clip })).toString('base64');
}

/** Cuántos píxeles de una imagen contrastan 3:1 o más con el mismo píxel de la otra. */
const changed = (page: Page, a: string, b: string) =>
  page.evaluate(
    async (images) => {
      const [one, two] = await Promise.all(
        images.map(async (image) => {
          const bytes = Uint8Array.from(atob(image), (c) => c.charCodeAt(0));
          const bitmap = await createImageBitmap(new Blob([bytes], { type: 'image/png' }));
          const context = new OffscreenCanvas(bitmap.width, bitmap.height).getContext('2d')!;
          context.drawImage(bitmap, 0, 0);
          return context.getImageData(0, 0, bitmap.width, bitmap.height);
        }),
      );
      const linear = (v: number) =>
        v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4;
      const light = ({ data, width }: ImageData, x: number, y: number) => {
        const i = (y * width + x) * 4;
        return (
          0.2126 * linear(data[i]) + 0.7152 * linear(data[i + 1]) + 0.0722 * linear(data[i + 2])
        );
      };
      let count = 0;
      for (let y = 0; y < Math.min(one.height, two.height); y++)
        for (let x = 0; x < Math.min(one.width, two.width); x++) {
          const [p, q] = [light(one, x, y), light(two, x, y)];
          if ((Math.max(p, q) + 0.05) / (Math.min(p, q) + 0.05) >= 3) count++;
        }
      return count;
    },
    [a, b],
  );

/** Los píxeles que cambian al llegar con el teclado. */
async function focusChange(page: Page, target: Locator, painted = target): Promise<number> {
  await target.scrollIntoViewIfNeeded();
  await page.mouse.move(0, 0);
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
  const rest = await shot(page, painted);
  await page.keyboard.press('Shift');
  await target.focus();
  return changed(page, rest, await shot(page, painted));
}

const cell = (page: Page, row: string, state = 'normal') =>
  page.locator(`tr[data-row="${row}"] [data-cell="${state}"]`).first();

for (const scheme of MODES) {
  for (const theme of ['mimi', 'mono', 'simple', 'nube', 'tinta', 'pop']) {
    test(`${theme}: el foco de un botón sólido se ve (${scheme})`, async ({ page }) => {
      await open(page, theme, scheme, '/docs/components/button');
      const button = page
        .locator('article button[data-variant="solid"][data-tone="primary"]:enabled')
        .first();
      expect(await focusChange(page, button)).toBeGreaterThan(100);
    });
  }

  // En Mimi y en Simple, el borde del campo pasa de gris a violeta y le sale un halo.
  for (const theme of ['mono', 'nube', 'tinta', 'pop']) {
    test(`${theme}: el foco de los campos se ve (${scheme})`, async ({ page }) => {
      await open(page, theme, scheme);
      for (const [row, target] of [
        ['input', 'input'],
        ['select', '[role="combobox"]'],
        ['date', 'button'],
        ['otp', 'input'],
        ['upload', 'button'],
      ]) {
        const box = cell(page, row);
        const count = await focusChange(page, box.locator(target).first(), box);
        expect.soft(count, row).toBeGreaterThan(100);
      }
    });

    test(`${theme}: el foco sobre lo elegido se ve (${scheme})`, async ({ page }) => {
      await open(page, theme, scheme, '/docs/components/tree');
      const row = page.locator('article [role="treeitem"][aria-selected="true"]').first();
      expect(await focusChange(page, row)).toBeGreaterThan(100);
    });
  }

  test(`tinta: el error se ve sin el color (${scheme})`, async ({ page }) => {
    await open(page, 'tinta', scheme);
    for (const [row, target] of [
      ['input', 'input'],
      ['checkbox', '[role="checkbox"]'],
      ['switch', '[role="switch"]'],
      ['radio', '[role="radio"]'],
      ['slider', '[role="slider"]'],
      ['upload', 'button'],
    ]) {
      const [normal, error] = ['normal', 'error'].map((state) =>
        cell(page, row, state).locator(target).first(),
      );
      const images: string[] = [];
      for (const box of [normal, error]) {
        await box.scrollIntoViewIfNeeded();
        images.push(await shot(page, box));
      }
      const count = await changed(page, images[0], images[1]);
      expect.soft(count, row).toBeGreaterThan(30);
    }
  });
}

for (const scheme of MODES) {
  test(`Calendar: el foco de un día deshabilitado no se atenúa (${scheme})`, async ({ page }) => {
    await open(page, 'mimi', scheme, '/docs/components/date-range');
    await page.locator('article [data-slot="example-demo"] button[aria-haspopup]').first().click();
    const day = page.locator('[role="gridcell"][aria-disabled="true"]').first();
    await expect(day).toBeVisible();
    const opacity = () => day.evaluate((el) => getComputedStyle(el).opacity);
    expect(await opacity()).toBe('0.38');
    await page.keyboard.press('Shift');
    await day.focus();
    expect(await opacity()).toBe('1');
  });
}
