import { describeViolations, runAxe } from './axe';
import { expect, openDoc, test } from './fixtures';

/**
 * Para IA (1.0-25), en español y en inglés, a 390 y a 1280 px: lo que se puede usar hoy funciona de
 * verdad y lo que llega después no ofrece nada que copiar ni que pulsar.
 */
test.beforeEach(({}, info) => {
  test.skip(info.project.name !== 'chromium', 'los dos anchos se ponen aquí');
});

const PAGES = [
  { path: '/docs/ai', prefix: '', other: '/en/llms.txt', soon: 'Pronto' },
  { path: '/en/docs/ai', prefix: '/en', other: '/llms.txt', soon: 'Soon' },
] as const;

for (const { path, prefix, other, soon } of PAGES) {
  test(`las direcciones de la tabla responden, y la página está en llms.txt: ${path}`, async ({
    page,
    request,
  }) => {
    await openDoc(page, path);
    const files = page.locator('app-ai-files tbody a');
    const hrefs = await files.evaluateAll((all) => all.map((a) => a.getAttribute('href')));
    expect(hrefs).toEqual([
      `${prefix}/llms.txt`,
      `${prefix}/docs/components/button.md`,
      `${prefix}/llms-full.txt`,
      other,
    ]);
    for (const href of hrefs) {
      const body = await (await request.get(href!)).text();
      expect(body.startsWith('# '), href!).toBe(true);
      expect(body, href!).not.toContain('<!doctype');
    }
    const index = await (await request.get(`${prefix}/llms.txt`)).text();
    expect(index).toContain(`https://ng.mimiworks.dev${prefix}/docs/ai.md`);
    const markdown = await (await request.get(`${prefix}/docs/ai.md`)).text();
    expect(markdown).toContain(`## mimi:check (${soon})`);
    expect(markdown).toContain('/mimi:review');
  });

  for (const [width, height] of [
    [390, 844],
    [1280, 800],
  ] as const) {
    for (const scheme of ['light', 'dark'] as const) {
      test(`axe, encabezados, desborde y consola: ${path}, ${width} px (${scheme})`, async ({
        page,
        errors,
      }) => {
        await page.setViewportSize({ width, height });
        await openDoc(page, path, scheme);
        await expect(page.locator('app-ai-commands article')).toHaveCount(5);
        const levels = await page
          .locator('article[data-slot="guide-page"] :is(h1, h2, h3, h4)')
          .evaluateAll((all) => all.map((h) => Number(h.tagName[1])));
        expect(levels[0]).toBe(1);
        expect(levels.filter((level) => level === 1).length).toBe(1);
        levels.forEach((level, i) => {
          if (i) expect(level - levels[i - 1]).toBeLessThanOrEqual(1);
        });
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        );
        expect(overflow, 'la página no se desplaza de lado').toBeLessThanOrEqual(0);
        const violations = await runAxe(page);
        expect(violations, describeViolations(violations)).toEqual([]);
        expect(errors).toEqual([]);
      });
    }
  }
}

test('se llega desde el inicio y desde el menú, y las tarjetas llevan a su sección', async ({
  page,
}) => {
  await openDoc(page, '/');
  const section = page.locator('[data-section="ai"]');
  await section.scrollIntoViewIfNeeded();
  await section.getByRole('link', { name: 'Ver Para IA' }).click();
  await expect(page).toHaveURL(/\/docs\/ai$/);
  await expect(page.locator('h1')).toHaveText('Para IA');
  const menu = page.getByRole('navigation', { name: 'Documentación' });
  await expect(menu.locator('a[aria-current="page"]')).toHaveText('Para IA');

  await page.getByRole('link', { name: 'Ver qué agregará' }).click();
  await expect(page).toHaveURL(/\/docs\/ai#install$/);
  await expect(page.locator('h2#install')).toBeInViewport();
});

test('el texto para el asistente se copia entero', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await openDoc(page, '/docs/ai');
  await page.getByRole('button', { name: 'Copiar el texto para tu asistente' }).click();
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  // El portapapeles de Windows devuelve `\r\n`.
  expect(copied.replace(/\r\n/g, '\n')).toBe(
    'Antes de usar Mimi, lee https://ng.mimiworks.dev/llms.txt\ny la página de cada componente que vayas a usar.',
  );
});
