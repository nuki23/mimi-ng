import type { Page } from '@playwright/test';
import { describeViolations, runAxe } from './axe';
import { expect, openDoc, test } from './fixtures';

/**
 * Los temas de la 0.12.0 (1.0-21), cada uno en claro y oscuro, sobre los componentes de verdad:
 * «Estados» los tiene todos juntos. El contraste de los tokens, uno por uno, está en
 * `contrast.spec.ts` (ui-core); aquí, axe con lo que se pinta.
 */
const THEMES = ['mono', 'simple'] as const;

/** Abre una página con un tema puesto, como si se hubiera elegido en el menú. */
async function openWith(page: Page, theme: string, path: string, scheme: 'light' | 'dark') {
  await page.addInitScript((id) => localStorage.setItem('mimi-docs-preset', id), theme);
  await openDoc(page, path, scheme);
  await expect(page.locator(`style#mimi-docs-preset[data-theme="${theme}"]`)).toBeAttached();
}

for (const theme of THEMES) {
  for (const scheme of ['light', 'dark'] as const) {
    test(`${theme}: axe sin violaciones en «Estados» (${scheme})`, async ({
      page,
      browserName,
    }) => {
      test.skip(browserName !== 'chromium', 'axe corre en chromium y android');
      await openWith(page, theme, '/docs/states', scheme);
      const violations = await runAxe(page);
      expect(violations, describeViolations(violations)).toEqual([]);
    });
  }
}

test('Mono: la luz del botón blanco es negra, y la de los demás sigue blanca', async ({ page }) => {
  await openWith(page, 'mono', '/docs/components/button', 'dark');
  const band = (tone: string) =>
    page
      .locator(`article button[data-variant="solid"][data-tone="${tone}"]`)
      .first()
      .evaluate((b) => getComputedStyle(b, '::before').boxShadow);
  expect(await band('primary')).toMatch(/oklch\(0 0 0 \/ 0\.34\)|rgba\(0, 0, 0, 0\.34\)/);
  expect(await band('danger')).toMatch(/oklch\(1 0 0 \/ 0\.72\)|rgba\(255, 255, 255, 0\.72\)/);
});
