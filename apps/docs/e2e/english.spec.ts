import { describeViolations, runAxe } from './axe';
import { expect, navPaths, openDoc, test } from './fixtures';

/**
 * El sitio en inglés (1.0-22): cada página del menú en `/en`, con `<html lang="en">`, sus enlaces
 * hreflang, axe en claro y en oscuro, y sin español en la plantilla. Las demos (la vista previa de
 * los ejemplos, «Uso» y los bloques en vivo) y el código no se miran: el código de los ejemplos no
 * cambia y sus textos visibles siguen en español (anotado en la tarea).
 */
const PAGES = ['/', ...navPaths()];

/** Palabras del español que no existen en inglés técnico, y los signos propios del español. */
const SPANISH =
  /[áéíóúñ¿¡]|\b(el|los|las|del|para|con|una|que|por|pero|cuando|también|este|esta|sin|como|puedes|tiene|botón|página|ejemplo|ejemplos|instalación|uso|componentes?|cada|usa|sus|desde|hasta)\b/i;

/**
 * Lo que no es la plantilla: las demos (también las de la portada, con nombres de personas de
 * ejemplo), el código y lo que pinta cada página en vivo.
 */
const NOT_TEMPLATE = [
  '[data-slot="example-preview"]',
  // La vista previa de los ejemplos de las guías (bloque `example`, «Formularios»).
  '[data-slot="guide-example-preview"]',
  '[data-slot="playground"]',
  '[data-slot="live"]',
  '[data-slot="states"]',
  'pre',
  'code',
  'iframe',
  'app-block-frame',
];

for (const path of PAGES) {
  const url = `/en${path === '/' ? '/' : path}`;

  test(`en inglés y sin español en la plantilla: ${url}`, async ({ page, errors }, info) => {
    test.skip(info.project.name !== 'chromium', 'el texto no depende del motor');
    await openDoc(page, url);
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    if (path === '/') {
      // Las secciones de la portada llegan después del título (1.0-16).
      await expect(page.locator('app-home-sections footer')).toBeAttached();
    } else {
      for (const lang of ['es', 'en', 'x-default']) {
        await expect(page.locator(`link[rel="alternate"][hreflang="${lang}"]`)).toHaveCount(1);
      }
      await expect(page.locator('link[rel="alternate"][hreflang="en"]')).toHaveAttribute(
        'href',
        `https://ng.mimiworks.dev/en${path}`,
      );
    }
    const found = await page.evaluate(
      ({ skip, source }) => {
        const words = new RegExp(source, 'i');
        const main = document.querySelector('main')!.cloneNode(true) as HTMLElement;
        for (const el of main.querySelectorAll(skip.join(','))) el.remove();
        const hits: string[] = [];
        const walker = document.createTreeWalker(main, NodeFilter.SHOW_TEXT);
        for (let node = walker.nextNode(); node; node = walker.nextNode()) {
          const text = node.textContent!.replace(/«[^»]*»|"[^"]*"|'[^']*'/g, '').trim();
          if (text && words.test(text)) hits.push(text.slice(0, 120));
        }
        for (const el of main.querySelectorAll('[aria-label],[title],[placeholder]')) {
          for (const attr of ['aria-label', 'title', 'placeholder']) {
            const value = el.getAttribute(attr);
            if (value && words.test(value)) hits.push(`${attr}="${value}"`);
          }
        }
        return hits;
      },
      { skip: NOT_TEMPLATE, source: SPANISH.source },
    );
    expect(found, 'textos en español en la plantilla').toEqual([]);
    expect(errors).toEqual([]);
  });

  for (const scheme of ['light', 'dark'] as const) {
    test(`axe sin violaciones en inglés: ${url} (${scheme})`, async ({ page, browserName }) => {
      test.skip(browserName !== 'chromium', 'axe corre en chromium y android');
      await openDoc(page, url, scheme);
      await expect(page.locator('html')).toHaveAttribute('lang', 'en');
      const violations = await runAxe(page);
      expect(violations, describeViolations(violations)).toEqual([]);
    });
  }
}

test('/en/llms.txt y /en/llms-full.txt: el índice en inglés, con enlaces a /en', async ({
  request,
}) => {
  const index = await request.get('/en/llms.txt');
  expect(index.ok()).toBe(true);
  const text = await index.text();
  expect(text).toContain('## Get started');
  expect(text).toContain('(https://ng.mimiworks.dev/en/docs/components/button.md)');
  const md = await request.get('/en/docs/components/button.md');
  expect(md.ok()).toBe(true);
  expect(md.headers()['content-type']).toMatch(/^text\/markdown/);
  expect(await md.text()).toContain('## Installation');
  // El servidor devuelve index.html (200) para lo que no existe: se mira el contenido.
  const full = await (await request.get('/en/llms-full.txt')).text();
  expect(full.startsWith('# Mimi')).toBe(true);
  expect(full).toContain('## Installation');
});

test('/llms.txt y /llms-full.txt en español (1.0-18)', async ({ request }) => {
  const index = await (await request.get('/llms.txt')).text();
  expect(index.startsWith('# Mimi')).toBe(true);
  expect(index).toContain('(https://ng.mimiworks.dev/docs/components/button.md)');
  const full = await (await request.get('/llms-full.txt')).text();
  expect(full.startsWith('# Mimi')).toBe(true);
  expect(full).toContain('## Instalación');
});
