import { expect, openDoc, test } from './fixtures';

/**
 * La plantilla nueva (1.0-20, primera parte): Button, login-01, Instalación e Introducción. axe
 * las recorre con las demás (axe.spec.ts, claro y oscuro); aquí, lo que es nuevo: las flechas, el
 * código plegado con el teclado, «Copiar como Markdown», el índice con niveles y el ancho en móvil.
 */
const PAGES = [
  '/docs/components/button',
  '/docs/blocks/login-01',
  '/docs/installation',
  '/docs/introduction',
];

test('las flechas navegan dentro del sitio y se actualizan con la página', async ({ page }) => {
  await openDoc(page, '/docs/introduction');
  const head = page.locator('[data-slot="page-head"]');
  await head.getByRole('link', { name: 'Siguiente: Instalación' }).click();
  await expect(page).toHaveURL(/\/docs\/installation$/);
  await expect(page.locator('h1')).toHaveText('Instalación');
  await expect(head.getByRole('link', { name: 'Anterior: Introducción' })).toBeVisible();
  await expect(head.getByRole('link', { name: 'Siguiente: Tema' })).toBeVisible();
  // El pie repite las dos, con su nombre visible.
  const pager = page.getByRole('navigation', { name: 'Páginas anterior y siguiente' });
  await expect(pager.getByRole('link')).toHaveCount(2);
});

test('código plegado: el desvanecido del diseño y «Ver código» no tapa líneas legibles', async ({
  page,
}) => {
  await openDoc(page, '/docs/components/button');
  const folded = page.locator('[data-slot="folded-code"][data-state="closed"]').first();
  await folded.scrollIntoViewIfNeeded();
  const m = await folded.evaluate((el) => {
    const pre = getComputedStyle(el.querySelector('pre')!);
    const box = el.getBoundingClientRect();
    const fade = el.querySelector<HTMLElement>('[data-slot="fade"]')!;
    const button = fade.querySelector('button')!.getBoundingClientRect();
    return {
      padTop: parseFloat(pre.paddingTop),
      line: parseFloat(pre.lineHeight),
      fadeH: fade.getBoundingClientRect().height,
      fadeBg: getComputedStyle(fade).backgroundImage,
      buttonTop: button.top - box.top,
      buttonCenter: (button.left + button.right) / 2 - (box.left + box.right) / 2,
    };
  });
  // .fade del diseño: 64 px, degradado al fondo del bloque, sólido desde el 70 %.
  expect(m.fadeH).toBe(64);
  expect(m.fadeBg).toMatch(/^linear-gradient\(rgba\(0, 0, 0, 0\) 0%, .+ 70%\)$/);
  expect(Math.abs(m.buttonCenter)).toBeLessThanOrEqual(1);
  // Las dos primeras líneas quedan enteras por encima del botón.
  expect(m.buttonTop).toBeGreaterThanOrEqual(m.padTop + 2 * m.line - 0.5);
});

test('«Ver código» se abre y se cierra con el teclado', async ({ page }) => {
  await openDoc(page, '/docs/components/button');
  const show = page.getByRole('button', { name: 'Ver código' }).first();
  await show.focus();
  await expect(show).toBeFocused();
  await expect(show).toHaveAttribute('aria-expanded', 'false');
  await page.keyboard.press('Enter');
  const hide = page.getByRole('button', { name: 'Ocultar' }).first();
  await expect(hide).toHaveAttribute('aria-expanded', 'true');
  await hide.focus();
  await page.keyboard.press('Space');
  await expect(page.getByRole('button', { name: 'Ver código' }).first()).toBeVisible();
});

test('«Copiar como Markdown» copia y lo anuncia', async ({ page, context, browserName }) => {
  test.skip(browserName !== 'chromium', 'los permisos del portapapeles son de Chromium');
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await openDoc(page, '/docs/installation');
  await page.locator('[data-slot="copy-markdown"]').click();
  await expect(page.locator('[data-slot="page-head"] [role="status"]')).toHaveText(
    'Página copiada como Markdown',
  );
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  // Windows pasa los saltos del portapapeles a \r\n.
  expect(copied).toMatch(/^# Instalación\r?\n/);
  expect(copied).toContain('## 1. Requisitos');
});

test('«En esta página» tiene niveles y «Recursos»; el menú marca la página actual', async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== 'chromium', 'el índice lateral es de escritorio');
  await page.setViewportSize({ width: 1440, height: 900 });
  await openDoc(page, '/docs/components/button');
  const toc = page.getByRole('navigation', { name: 'En esta página' });
  await expect(toc.getByRole('link', { name: 'Tamaños' })).toBeVisible();
  await expect(toc.getByRole('link', { name: 'Código fuente' })).toHaveAttribute(
    'href',
    /packages\/ui-core\/src\/lib\/components\/button$/,
  );
  const menu = page.getByRole('navigation', { name: 'Documentación' });
  await expect(menu.locator('a[aria-current="page"]')).toHaveText('Button');
  // Lo que llega después («Pronto») no es un enlace.
  await expect(menu.getByText('llms.txt')).toBeVisible();
  await expect(menu.getByRole('link', { name: /llms\.txt/ })).toHaveCount(0);
});

for (const path of PAGES) {
  test(`${path}: a 390 px no se desborda a lo ancho`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await openDoc(page, path, 'dark');
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });
}
