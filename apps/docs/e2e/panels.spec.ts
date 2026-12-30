import { describeViolations, runAxe } from './axe';
import { expect, isPhone, openDoc, test } from './fixtures';

/**
 * Los paneles flotantes abiertos (M.15 con los paneles abiertos; antes, `pw-scen.mjs` y
 * `sheet-buttons.mjs`, fuera del repo): se abren desde la demo de cada página, en escritorio como
 * popover y en el teléfono (menos de 640 px) como hoja inferior o pantalla completa (R.34); axe
 * sin violaciones con el panel abierto; Escape lo cierra y el foco vuelve al disparador.
 */
interface Case {
  page: string;
  /** El disparador, dentro de la página. */
  trigger: string;
  /** Lo que se abre (dentro de `.cdk-overlay-pane`). */
  panel: string;
  /** Cómo se presenta en el teléfono: hoja inferior, pantalla completa o igual que en escritorio. */
  phone: 'bottom' | 'full' | 'same';
}

const CASES: Case[] = [
  { page: 'select', trigger: '[role="combobox"]', panel: '[role="listbox"]', phone: 'bottom' },
  { page: 'combobox', trigger: 'input[role="combobox"]', panel: '[role="listbox"]', phone: 'full' },
  {
    page: 'date-picker',
    trigger: 'mimi-date-picker button',
    panel: 'mimi-calendar',
    phone: 'bottom',
  },
  {
    page: 'date-range',
    trigger: 'mimi-date-range-picker button',
    panel: 'mimi-calendar',
    phone: 'bottom',
  },
  {
    page: 'color-picker',
    trigger: 'mimi-color-input button',
    panel: 'mimi-color-picker',
    phone: 'bottom',
  },
  {
    page: 'dropdown-menu',
    // Dentro de la página: la cabecera también tiene menús (Idioma, Tema; 08/12/2026).
    trigger: '[data-slot="doc-page"] [data-slot="example"] button[aria-haspopup="menu"]',
    panel: '[role="menu"]',
    phone: 'bottom',
  },
  {
    page: 'popover',
    // En los ejemplos: el desplegable del teléfono también abre una hoja (dialog).
    trigger: '[data-slot="doc-page"] [data-slot="example"] button[aria-haspopup="dialog"]',
    panel: '[role="dialog"]',
    phone: 'same',
  },
  {
    page: 'dialog',
    trigger: '[data-slot="example"] button',
    panel: '.cdk-overlay-container [role="dialog"]',
    phone: 'same',
  },
  {
    page: 'sheet',
    trigger: '[data-slot="example"] button',
    panel: '.cdk-overlay-container mimi-sheet-frame',
    phone: 'same',
  },
];

for (const name of ['popover', 'date-picker', 'color-picker']) {
  const c = CASES.find((item) => item.page === name)!;
  const title = `${name}: al salir con Tab, el panel se cierra y no tapa el foco`;
  test(title, { tag: '@aparte' }, async ({ page }, info) => {
    test.skip(isPhone(info.project.name), 'en el teléfono es una hoja: el foco no sale');
    await openDoc(page, `/docs/components/${name}`);
    const trigger = page.locator(c.trigger).first();
    await trigger.focus();
    await page.keyboard.press('Enter');
    const panel = page.locator('.cdk-overlay-pane').locator(c.panel).first();
    await expect(panel).toBeVisible();
    // Hacia atrás: el trigger va justo antes del panel, y lo anterior a él ya es la página.
    await trigger.focus();
    await expect(panel).toBeVisible();
    await page.keyboard.press('Shift+Tab');
    await expect(panel).toHaveCount(0);
    await expect(trigger).not.toBeFocused();
  });
}

// Trampa de foco (F 8.4): jsdom no sabe qué recorre Tab, así que ninguna prueba veía si el foco se
// escapaba al fondo. En el teléfono, Select y Dropdown Menu son una hoja, también modal.
const PREVIEW = '[data-slot="example-preview"]';
for (const { name, path, trigger, phone } of [
  { name: 'Dialog', path: 'dialog', trigger: 'button' },
  { name: 'Confirm', path: 'confirm', trigger: 'button' },
  { name: 'Command en un diálogo', path: 'command', trigger: 'button:has(kbd)' },
  { name: 'Sheet', path: 'sheet', trigger: 'button' },
  { name: 'Select en la hoja', path: 'select', trigger: '[role="combobox"]', phone: true },
  {
    name: 'Dropdown Menu en la hoja',
    path: 'dropdown-menu',
    trigger: 'button[aria-haspopup="menu"]',
    phone: true,
  },
]) {
  test(`${name}: Tab no sale, ni hacia atrás`, { tag: '@aparte' }, async ({ page }, info) => {
    test.skip(!!phone && !isPhone(info.project.name), 'en escritorio no es modal');
    await openDoc(page, `/docs/components/${path}`);
    await page.locator(`${PREVIEW} ${trigger}`).first().focus();
    await page.keyboard.press('Enter');
    // El de Command no tiene caja propia (`display: contents`): se mira que esté, no que se vea.
    const dialog = page
      .locator('.cdk-overlay-container :is([role="dialog"], [role="alertdialog"])')
      .last();
    await expect(dialog).toBeAttached();
    const inside = () => dialog.evaluate((el) => el.contains(document.activeElement));
    await expect.poll(inside).toBe(true);
    const stops = await dialog
      .locator('button, input, a[href], select, textarea, [tabindex]:not([tabindex="-1"])')
      .count();
    for (const key of ['Tab', 'Shift+Tab'])
      for (let i = 0; i < Math.min(stops, 12) + 2; i++) {
        await page.keyboard.press(key);
        expect(await inside(), `${key}, ${i + 1}.ª vez`).toBe(true);
      }
    // Y sigue abierto: Tab no lo cerró.
    await expect(dialog).toBeAttached();
  });
}

for (const c of CASES) {
  for (const scheme of ['light', 'dark'] as const) {
    test(`${c.page}: el panel abre, pasa axe y Escape lo cierra (${scheme})`, async ({
      page,
      errors,
    }, info) => {
      await openDoc(page, `/docs/components/${c.page}`, scheme);
      const trigger = page.locator(c.trigger).first();
      await trigger.scrollIntoViewIfNeeded();
      // Con el teclado (foco y Enter): Safari no enfoca un botón al hacer clic ni al tocarlo, y
      // el CDK devuelve el foco a lo que lo tenía al abrir; así la vuelta del foco se prueba
      // igual en los cinco proyectos. El campo de Combobox toma el foco con el clic.
      if (c.page === 'combobox') {
        await trigger.click();
      } else {
        await trigger.focus();
        await page.keyboard.press('Enter');
      }
      // El CDK pinta los paneles con el `popover` nativo (en la capa superior), donde esté el
      // componente; la hoja, en el contenedor del CDK.
      const overlay = page.locator('.cdk-overlay-pane');
      const phone = isPhone(info.project.name) && c.phone !== 'same';
      if (phone) {
        const sheet = page.locator(`mimi-sheet-frame[data-side="${c.phone}"]`);
        await expect(sheet).toBeVisible();
        await expect(sheet).toHaveAttribute('data-state', 'open');
        // La X de la hoja: un objetivo táctil de 40 px como mínimo (sheet-buttons.mjs).
        const close = sheet.locator('[data-slot="close"]').first();
        const box = (await close.boundingBox())!;
        expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(40);
      }
      const panel = c.panel.startsWith('.cdk-overlay-container')
        ? page.locator(c.panel)
        : overlay.locator(c.panel);
      await expect(panel.first()).toBeVisible();

      const violations = await runAxe(page);
      expect(violations, describeViolations(violations)).toEqual([]);

      await page.keyboard.press('Escape');
      await expect(panel).toHaveCount(0);
      await expect(trigger).toBeFocused();
      expect(errors).toEqual([]);
    });
  }
}
