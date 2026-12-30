import type { Locator, Page } from '@playwright/test';
import { expect, isPhone, openDoc, test } from './fixtures';

/**
 * Accesibilidad que solo se ve en un navegador (0.13.0, tanda 2): lo que se desplaza, el anillo de
 * lo que recibe el foco sin nada enfocable dentro y la letra del navegador al doble. Los roles y los
 * anuncios, en `components/accessibility.spec.ts` de ui-core.
 */

/** Un contorno de 2 px o más. */
const ringed = (target: Locator) =>
  target.evaluate((el) => {
    const { outlineStyle, outlineWidth } = getComputedStyle(el);
    return outlineStyle === 'solid' && parseFloat(outlineWidth) >= 2;
  });

test('Dialog: un contenido largo de solo texto se desplaza con el teclado (F 6a.1)', async ({
  page,
}) => {
  await openDoc(page, '/docs/components/dialog');
  const trigger = page.getByRole('button', { name: 'Ver novedades' });
  await trigger.focus();
  await page.keyboard.press('Enter');
  const body = page.locator('mimi-dialog-body');
  await expect(body).toBeVisible();
  await expect(body).toHaveAttribute('tabindex', '0');
  await expect(body).toHaveAttribute('role', 'region');
  // Entre el pie, la X y el cuerpo, Tab da la vuelta: el cuerpo es una de sus paradas.
  const focused = () => body.evaluate((el) => el === document.activeElement);
  for (let i = 0; i < 4 && !(await focused()); i++) await page.keyboard.press('Tab');
  expect(await focused()).toBe(true);
  expect(await ringed(body)).toBe(true);
  await page.keyboard.press('End');
  await expect.poll(() => body.evaluate((el) => el.scrollTop)).toBeGreaterThan(100);
});

test('Popover y Dialog: si el foco va al panel, el panel lleva el anillo (N 106)', async ({
  page,
}) => {
  await openDoc(page, '/docs/components/popover');
  const trigger = page
    .locator('[data-slot="example-preview"] button[aria-haspopup="dialog"]')
    .first();
  await trigger.focus();
  await page.keyboard.press('Enter');
  const panel = page.locator('[role="dialog"]:visible');
  await expect(panel).toBeVisible();
  // El panel de este ejemplo puede tener botones: se le da el foco a él, como hace el cdk sin ellos.
  await panel.evaluate((el) => {
    el.tabIndex = -1;
    el.focus();
  });
  expect(await ringed(panel)).toBe(true);
  await page.keyboard.press('Escape');

  await openDoc(page, '/docs/components/dialog');
  await page.getByRole('button', { name: 'Ver novedades' }).focus();
  await page.keyboard.press('Enter');
  const container = page.locator('.cdk-dialog-container');
  await expect(container).toBeVisible();
  await container.evaluate((el: HTMLElement) => el.focus());
  // El contenedor no tiene forma propia: el anillo lo pinta el panel de dentro.
  const drawn = () =>
    container.evaluate((el) =>
      [el, ...el.querySelectorAll('*')].some((node) => {
        const { outlineStyle, outlineWidth } = getComputedStyle(node);
        return outlineStyle === 'solid' && parseFloat(outlineWidth) >= 2;
      }),
    );
  await expect.poll(drawn).toBe(true);
});

/** Lo que lleva texto y no lo contiene: el texto sale de su caja más de 2 px. */
function escaped(page: Page, scope: string): Promise<string[]> {
  return page.evaluate((selector) => {
    const found: string[] = [];
    for (const box of document.querySelectorAll<HTMLElement>(selector)) {
      const outer = box.getBoundingClientRect();
      if (!outer.width || !outer.height) continue;
      const walker = document.createTreeWalker(box, NodeFilter.SHOW_TEXT);
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        if (!node.textContent?.trim() || node.parentElement?.closest('.sr-only, svg')) continue;
        const range = document.createRange();
        range.selectNodeContents(node);
        for (const text of range.getClientRects()) {
          const by = Math.max(text.bottom - outer.bottom, outer.top - text.top);
          if (text.width > 1 && by > 2) found.push(`${node.textContent.trim()} (${by}px)`);
        }
      }
    }
    return found;
  }, scope);
}

const PREVIEW = '[data-slot="example-preview"]';
/** Página y lo que en ella lleva texto dentro de una caja de alto fijo. */
const DOUBLED = [
  ['badge', `${PREVIEW} span[class*="mimi-badge-h"]`],
  ['tags-input', `${PREVIEW} mimi-chip`],
  ['input-mask', `${PREVIEW} [data-slot="prefix"]`],
  ['tabs', `${PREVIEW} [role="tab"]`],
  ['toggle-group', `${PREVIEW} button`],
  ['stepper', `${PREVIEW} [data-slot="indicator"]`],
  ['tree', `${PREVIEW} [role="treeitem"]`],
  ['sidebar', `${PREVIEW} [data-slot="badge"]`],
  ['command', `${PREVIEW} :is(kbd, [role="option"])`],
] as const;

test.describe('Con la letra del navegador al doble, el texto cabe en su caja (F 6b.8)', () => {
  test.beforeEach(async ({ page }, testInfo) => {
    test.skip(isPhone(testInfo.project.name), 'se mide en escritorio');
    await page.addInitScript(() => {
      const double = () => document.documentElement?.style.setProperty('font-size', '200%');
      double();
      document.addEventListener('DOMContentLoaded', double);
    });
  });

  for (const [name, boxes] of DOUBLED) {
    test(name, async ({ page }) => {
      await openDoc(page, `/docs/components/${name}`);
      await expect(page.locator(boxes).first()).toBeAttached();
      expect(await escaped(page, boxes)).toEqual([]);
    });
  }

  test('Number Input: ceden los botones, no el valor', async ({ page }) => {
    await openDoc(page, '/docs/components/number-input');
    const fields = await page.locator(`${PREVIEW} mimi-number-input`).evaluateAll((hosts) =>
      hosts.map((host) => {
        const input = host.querySelector('input')!;
        const buttons = [...host.querySelectorAll('button')].map((b) => b.offsetWidth);
        const cut = input.scrollWidth > input.clientWidth + 1;
        const last = host.lastElementChild!.getBoundingClientRect();
        const outside = last.right > host.getBoundingClientRect().right + 0.5;
        return { value: input.value, cut, buttons, outside };
      }),
    );
    expect(fields.length).toBeGreaterThan(5);
    for (const { value, cut, buttons, outside } of fields) {
      expect(outside, value).toBe(false);
      // Si aun así no cabe (tres campos en fila en una página estrecha), los botones ya están en 24.
      if (cut) expect(Math.max(...buttons), value).toBeLessThanOrEqual(24);
    }
  });

  test('Date Range: los atajos no se pisan', async ({ page }) => {
    await openDoc(page, '/docs/components/date-range');
    await page.locator(`${PREVIEW} mimi-date-range-picker button`).first().click();
    const presets = page.locator('[data-slot="presets"] button');
    await expect(presets.first()).toBeVisible();
    const boxes = await presets.evaluateAll((buttons) =>
      buttons.map((button) => {
        const { top, bottom } = button.getBoundingClientRect();
        return { top, bottom };
      }),
    );
    for (const [i, box] of boxes.entries()) {
      if (i) expect(box.top, `atajo ${i}`).toBeGreaterThanOrEqual(boxes[i - 1].bottom - 0.5);
    }
    expect(await escaped(page, '[data-slot="presets"] button')).toEqual([]);
  });
});

test('A 320 px, el título de la hoja se lee entero (F 6b.12)', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name === 'firefox', 'la hoja es la misma en los tres motores');
  await page.setViewportSize({ width: 320, height: 640 });
  for (const [name, control] of [
    ['date-picker', 'mimi-date-picker'],
    ['date-range', 'mimi-date-range-picker'],
    ['time-picker', 'mimi-time-picker'],
  ]) {
    await openDoc(page, `/docs/components/${name}`);
    await page.locator(`${PREVIEW} ${control} button`).first().click();
    const title = page.locator('.cdk-overlay-container h2').first();
    await expect(title).toBeVisible();
    const cut = await title.evaluate(
      (el) => el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1,
    );
    expect(cut, name).toBe(false);
  }
});

test('Command: en 220 px, el pie no se sale (F 6b.12)', async ({ page }) => {
  await openDoc(page, '/docs/components/command');
  const command = page.locator(`${PREVIEW} mimi-command`).first();
  await command.evaluate((el: HTMLElement) => (el.style.width = '220px'));
  const over = () => command.evaluate((el) => el.scrollWidth - el.clientWidth);
  await expect.poll(over).toBeLessThanOrEqual(0);
});

for (const name of ['combobox', 'tags-input', 'command'])
  test(`${name}: en una columna estrecha, el ancho natural del <input> no lo saca de ella`, async ({
    page,
  }) => {
    await openDoc(page, `/docs/components/${name}`);
    // Ese ancho depende de la letra: con Poppins en Linux, Combobox se salía 62 px a 390 px.
    const over = await page
      .locator(PREVIEW)
      .locator(`mimi-${name}`)
      .evaluateAll((fields) =>
        fields.map((field) => {
          const column = document.createElement('div');
          column.style.cssText = 'display: grid; width: 260px; font-size: 16px';
          field.replaceWith(column);
          // Como en una app: dentro del bloque que lleva la etiqueta.
          column.appendChild(document.createElement('div')).append(field);
          for (const input of field.querySelectorAll('input')) input.style.font = '24px monospace';
          return Math.round(field.getBoundingClientRect().width - 260);
        }),
      );
    expect(over.length).toBeGreaterThan(0);
    expect(Math.max(...over)).toBeLessThanOrEqual(0);
  });

test('Date Range: cada atajo va en una línea, también con una letra más ancha', async ({
  page,
}, testInfo) => {
  test.skip(isPhone(testInfo.project.name), 'en la hoja van en una fila que se desliza');
  await openDoc(page, '/docs/components/date-range');
  await page.addStyleTag({ content: '[data-slot=presets] button { letter-spacing: 2px }' });
  await page.locator(`${PREVIEW} mimi-date-range-picker button`).first().click();
  const presets = page.locator('[data-slot="presets"] button');
  await expect(presets.first()).toBeVisible();
  const lines = await presets.evaluateAll((buttons) =>
    buttons.map((button) => {
      const range = document.createRange();
      range.selectNodeContents(button);
      return new Set([...range.getClientRects()].map((r) => Math.round(r.top))).size;
    }),
  );
  expect(Math.max(...lines)).toBe(1);
});

test('Un campo con error se distingue también por su grosor (F 6b.10)', async ({ page }) => {
  await openDoc(page, '/docs/components/input');
  const edge = (selector: string) =>
    page
      .locator(`${PREVIEW} ${selector}`)
      .first()
      .evaluate((el) => {
        // El filo interior es la segunda sombra de Tailwind (`--tw-inset-ring-shadow`).
        const { borderTopWidth, boxShadow } = getComputedStyle(el);
        const inset = /0px 0px 0px (\d+)px inset/.exec(boxShadow)?.[1] ?? '0';
        return parseFloat(borderTopWidth) + Number(inset);
      });
  expect(await edge('input:not([aria-invalid]):not([type="checkbox"])')).toBe(1);
  expect(await edge('input[aria-invalid="true"]')).toBe(2);
});

for (const name of ['input-group', 'password'])
  test(`${name}: con error, el marco es de la caja y no también del campo de dentro`, async ({
    page,
  }) => {
    await openDoc(page, `/docs/components/${name}`);
    const input = page.locator(`${PREVIEW} input`).first();
    // Ninguna de sus sombras mide algo.
    const drawn = await input.evaluate((el) => {
      el.setAttribute('aria-invalid', 'true');
      return getComputedStyle(el).boxShadow.replace(/(rgba?|oklch|oklab)\([^)]*\)/g, '');
    });
    expect(drawn).not.toMatch(/[1-9]\d*px/);
  });
