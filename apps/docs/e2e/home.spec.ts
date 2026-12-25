import type { Page } from '@playwright/test';
import { describeViolations, runAxe } from './axe';
import { expect, openDoc, test } from './fixtures';

/**
 * La portada (1.0-16), en español y en inglés, a 390 y a 1280 px: las secciones del diseño, sus
 * enlaces, sin errores en la consola y sin violaciones de axe en claro ni en oscuro.
 */
test.beforeEach(({}, info) => {
  // Los dos anchos se ponen aquí; `pages.spec.ts` abre la portada en los cinco proyectos.
  test.skip(info.project.name !== 'chromium', 'una vez, en Chromium');
});

const WIDTHS = [
  { name: '390', width: 390, height: 844 },
  { name: '1280', width: 1280, height: 800 },
] as const;

const SECTIONS = [
  'hero',
  'demo',
  'start',
  'learn',
  'how',
  'themes',
  'a11y',
  'practices',
  'developers',
  'ai',
  'blocks',
  'closing',
];

/** Abre la portada y llega hasta el pie, para que se pinte lo diferido. */
async function openHome(page: Page, path: '/' | '/en', scheme: 'light' | 'dark' = 'light') {
  await openDoc(page, path, scheme);
  await expect(page.locator('app-home-demo mimi-tabs').first()).toBeVisible();
  for (const name of ['app-theme-card', 'app-keyboard-card', 'app-practices-cards']) {
    const id = { 'app-theme-card': 'themes', 'app-keyboard-card': 'a11y' }[name] ?? 'practices';
    await page.locator(`[data-section="${id}"]`).scrollIntoViewIfNeeded();
    await expect(page.locator(name)).toBeVisible();
  }
  // Las cuatro miniaturas de los Blocks (a 390 px, en dos filas).
  const blocks = page.locator('[data-section="blocks"] li');
  for (const block of await blocks.all()) {
    await block.scrollIntoViewIfNeeded();
    await expect(block.locator('app-home-block-thumb svg')).toBeVisible();
  }
  await page.locator('footer').scrollIntoViewIfNeeded();
}

for (const { name, width, height } of WIDTHS) {
  test.describe(`portada a ${name} px`, () => {
    test.use({ viewport: { width, height } });

    for (const path of ['/', '/en'] as const) {
      test(`las secciones del diseño, un solo h1 y sin errores: ${path}`, async ({
        page,
        errors,
      }) => {
        await openHome(page, path);
        const found = await page
          .locator('[data-section]')
          .evaluateAll((all) => all.map((el) => el.getAttribute('data-section')));
        expect(found).toEqual(SECTIONS);

        // Un h1 y ningún nivel saltado (h1 → h2 → h3).
        const levels = await page
          .locator('main :is(h1, h2, h3, h4, h5, h6)')
          .evaluateAll((all) => all.map((h) => Number(h.tagName[1])));
        expect(levels.filter((level) => level === 1)).toEqual([1]);
        levels.forEach((level, i) => {
          if (i) expect(level - levels[i - 1], `encabezado ${i}`).toBeLessThanOrEqual(1);
        });

        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        );
        expect(overflow, 'la página no se desplaza de lado').toBeLessThanOrEqual(0);
        expect(errors).toEqual([]);
      });

      for (const scheme of ['light', 'dark'] as const) {
        test(`axe sin violaciones, con las cinco vistas: ${path} (${scheme})`, async ({ page }) => {
          test.slow();
          await openHome(page, path, scheme);
          const tabs = page.locator('app-home-demo [role="tablist"]').first().getByRole('tab');
          for (let i = 0; i < 5; i++) {
            await tabs.nth(i).click();
            await expect(tabs.nth(i)).toHaveAttribute('aria-selected', 'true');
            // La página entera con la primera vista; con las otras, solo cambia la demo.
            const violations = await runAxe(page, i ? 'app-home-demo' : undefined);
            expect(violations, `vista ${i}: ${describeViolations(violations)}`).toEqual([]);
          }
        });
      }
    }
  });
}

test.describe('portada', () => {
  test('cada enlace abre una página que existe', async ({ page }) => {
    test.slow();
    await openHome(page, '/');
    const links = await page
      .locator('main a[href]')
      .evaluateAll((all) => [...new Set(all.map((a) => (a as HTMLAnchorElement).href))]);
    const origin = new URL(page.url()).origin;
    const inside = links.filter((href) => href.startsWith(origin));
    expect(inside.length).toBeGreaterThan(8);
    for (const href of inside) {
      await page.goto(href);
      await expect(page.locator('main h1').first()).toBeVisible({ timeout: 20_000 });
      await expect(page.locator('main h1').first(), href).not.toHaveText('Esta página no existe');
    }
    // Los de fuera, solo el repositorio.
    for (const href of links.filter((l) => !l.startsWith(origin))) {
      expect(href).toContain('https://github.com/nuki23/mimi-ng');
    }
  });

  test('la tarjeta del tema tiene sus campos con estilo, y su aviso sale con su ancho', async ({
    page,
  }) => {
    // Los campos van en components.css; el aviso se monta en el body, fuera de su `@scope` (0.11.0).
    await openHome(page, '/');
    await page.locator('#theme, [data-section="themes"]').first().scrollIntoViewIfNeeded();
    const card = page.locator('app-theme-card');
    await expect(card.locator('input').first()).toHaveCSS('border-top-width', '1px');
    await card.getByRole('button', { name: 'Guardar' }).click();
    const toast = page.locator('mimi-toaster li').first();
    await expect(toast).toBeVisible();
    expect(await toast.evaluate((li) => li.getBoundingClientRect().width)).toBe(340);
  });

  test('antes del título se descarga poco: ni los íconos de Lucide ni la demo', async ({
    browser,
    baseURL,
  }) => {
    // Antes de la 1.0-16 eran 1071 kB de JS (312 de ellos, @lucide/angular entero).
    // En una página aparte: el reloj fijo de fixtures.ts deja `performance` sin sus entradas.
    const page = await browser.newPage({ baseURL });
    await page.route(/fonts\.(googleapis|gstatic)/, (route) => route.abort());
    await page.addInitScript(() => {
      const observer = new MutationObserver(() => {
        if (!document.querySelector('main h1')) return;
        observer.disconnect();
        (window as unknown as { titleBytes: number }).titleBytes = performance
          .getEntriesByType('resource')
          .filter((r): r is PerformanceResourceTiming => r.name.endsWith('.js'))
          .reduce((sum, r) => sum + r.decodedBodySize, 0);
      });
      observer.observe(document, { childList: true, subtree: true });
    });
    await openDoc(page, '/');
    const bytes = await page.evaluate(
      () => (window as unknown as { titleBytes: number }).titleBytes,
    );
    expect(bytes).toBeGreaterThan(0);
    expect(bytes / 1000).toBeLessThan(450);
    await page.close();
  });

  test('la demo cambia de vista sola, «Pausar» la detiene y elegir una la deja', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 1000 });
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await openDoc(page, '/');
    const tabs = page.locator('app-home-demo [role="tablist"]').first().getByRole('tab');
    const bar = page.locator('[data-slot="demo-progress"]');
    await expect(bar).toBeVisible();
    await page.mouse.move(2, 2);
    const state = () => bar.evaluate((el) => getComputedStyle(el).animationPlayState);
    expect(await state()).toBe('running');
    // La barra termina: pasa a «Proyecto» (6 s; se adelanta la animación en vez de esperar).
    await bar.evaluate((el) => el.getAnimations().forEach((a) => a.finish()));
    await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true');

    await page.getByRole('button', { name: 'Pausar el cambio de vista' }).click();
    await page.mouse.move(2, 2);
    expect(await state()).toBe('paused');
    await page.getByRole('button', { name: 'Reanudar el cambio de vista' }).click();
    await page.mouse.move(2, 2);
    expect(await state()).toBe('running');

    // Con el puntero encima, quieta.
    await page.locator('app-demo-project').hover({ position: { x: 5, y: 5 } });
    expect(await state()).toBe('paused');

    await tabs.nth(3).click();
    await expect(page.locator('app-demo-team')).toBeVisible();
    await expect(bar).toHaveCount(0);
  });

  test('con movimiento reducido la demo no se mueve ni ofrece «Pausar»', async ({ page }) => {
    // Así corren todas las pruebas (playwright.config.ts).
    await openDoc(page, '/');
    await expect(page.locator('app-home-demo mimi-tabs').first()).toBeVisible();
    await expect(page.locator('[data-slot="demo-progress"]')).toBeHidden();
    await expect(page.locator('[data-slot="demo-toggle"]')).toBeHidden();
  });

  test('se recorre con el teclado y el foco se ve', async ({ page }) => {
    await openDoc(page, '/');
    const start = page.locator('[data-section="hero"]').getByRole('link', { name: 'Empezar' });
    await start.focus();
    await page.keyboard.press('Shift+Tab');
    await page.keyboard.press('Tab');
    await expect(start).toBeFocused();
    const outline = await start.evaluate((el) => {
      const style = getComputedStyle(el);
      return `${style.outlineStyle} ${parseFloat(style.outlineWidth) >= 2}`;
    });
    expect(outline).toBe('solid true');
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/\/docs\/installation$/);
  });
});

test.describe('portada con los valores del sitio', () => {
  test.use({ siteDefaults: true });

  for (const [path, project, done, summary] of [
    ['/', 'Proyecto', 'Hecho', '7 tareas · 2 en curso'],
    ['/en', 'Project', 'Done', '7 tasks · 2 in progress'],
  ] as const) {
    test(`el tablero del ejemplo se arrastra con el puntero y las cuentas cambian: ${path}`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: 1440, height: 1250 });
      await openDoc(page, path);
      await page.locator('app-home-demo').getByRole('tab', { name: project }).click();
      const board = page.locator('app-demo-project');
      await expect(board).toContainText(summary);
      const badges = board.locator('[mimiSortableHeader] [mimiBadge]');
      await expect(badges).toHaveText(['2', '2', '2', '1']);
      const handle = (await board.locator('[data-slot="handle"]').first().boundingBox())!;
      const target = (await board.getByRole('list', { name: done }).boundingBox())!;
      await page.mouse.move(handle.x + 10, handle.y + 10);
      await page.mouse.down();
      await page.mouse.move(handle.x + 60, handle.y + 60, { steps: 5 });
      // Al fondo de la columna: el hueco también recibe la tarjeta.
      await page.mouse.move(target.x + 80, target.y + target.height - 40, { steps: 10 });
      // La copia que sigue al puntero va en el body: con las clases de la tarjeta.
      const preview = page.locator('.cdk-drag-preview > div');
      await expect(preview).toHaveCSS('display', 'flex');
      await page.mouse.up();
      await expect(badges).toHaveText(['1', '2', '2', '2']);
      // Con el teclado: la primera tarjeta que queda, una columna a la derecha.
      await board.locator('[data-slot="handle"]').first().focus();
      await page.keyboard.press('Space');
      await page.keyboard.press('ArrowRight');
      await page.keyboard.press('Space');
      await expect(badges).toHaveText(['0', '3', '2', '2']);
    });
  }

  test('las tarjetas de las secciones no llevan la luz; las del ejemplo, sí', async ({ page }) => {
    await openHome(page, '/');
    // Lo que se ve de la luz, aunque el puntero esté encima, sale de estas dos variables.
    const light = (selector: string) =>
      page.locator(selector).evaluateAll((all) =>
        all.map((el) => {
          const style = getComputedStyle(el);
          return ['', '-edge'].map((part) =>
            style.getPropertyValue(`--mimi-light${part}-opacity`).trim(),
          );
        }),
      );
    const sections = await light('app-home-sections [mimiCard]:not(app-theme-card *)');
    expect(sections.length).toBeGreaterThan(8);
    for (const card of sections) expect(card).toEqual(['0', '0']);
    for (const card of await light('app-demo-panel [mimiCard]')) expect(card).not.toContain('0');
  });

  // El marco de cada tamaño del sitio: en el teléfono y desde 768 px (`home-page.html`).
  for (const { size, phone, wide } of [
    { size: 'sm', phone: 990, wide: 660 },
    { size: 'md', phone: 1060, wide: 680 },
    { size: 'lg', phone: 1130, wide: 720 },
  ]) {
    test(`las cinco vistas llenan el mismo marco (${size})`, async ({ page }) => {
      await page.addInitScript((s) => localStorage.setItem('mimi-docs-size', s), size);
      await openDoc(page, '/');
      for (const width of [360, 390, 768, 1440]) {
        await page.setViewportSize({ width, height: 1250 });
        // Los clics, dentro de la página: son veinte, y así tarda menos.
        const { names, frames, totals } = await page
          .locator('app-home-demo')
          .evaluate(async (demo) => {
            const heights = {
              names: [] as string[],
              frames: [] as number[],
              totals: [] as number[],
            };
            const tabs = demo
              .querySelector('[role="tablist"]')!
              .querySelectorAll<HTMLElement>(':scope > [role="tab"]');
            for (const tab of tabs) {
              tab.click();
              for (let i = 0; i < 4; i++) await new Promise((r) => requestAnimationFrame(r));
              const panel = Array.from(
                demo.querySelectorAll<HTMLElement>('[role="tabpanel"]'),
              ).find((p) => p.offsetHeight > 0)!;
              heights.names.push(panel.querySelector('[class*="flex-1"]')!.localName);
              heights.frames.push(Math.round(panel.getBoundingClientRect().height));
              heights.totals.push(Math.round(demo.getBoundingClientRect().height));
            }
            return heights;
          });
        const frame = width < 768 ? phone : wide;
        expect(new Set(names).size, 'las cinco vistas se ven').toBe(5);
        expect(frames, `el marco a ${width} px`).toEqual(Array(5).fill(frame));
        expect(new Set(totals).size, `la app a ${width} px`).toBe(1);
      }
    });
  }

  test('Equipo: marcar una fila se anuncia una sola vez', async ({ page }) => {
    await openDoc(page, '/');
    const demo = page.locator('app-home-demo');
    await demo.locator('[role="tablist"]').first().getByRole('tab').nth(3).click();
    await demo
      .locator('app-demo-team tbody [role="checkbox"][aria-checked="false"]')
      .first()
      .click();
    const live = demo
      .locator('app-demo-team :is([aria-live="polite"], [role="status"])')
      .filter({ hasText: '3 seleccionadas' });
    await expect(live).toHaveCount(1);
  });

  test('el hueco de la demo mide lo mismo que la demo: nada salta al llegar', async ({ page }) => {
    // El alto en cada cuadro: un salto de un solo cuadro también cuenta.
    await page.addInitScript(() => {
      const heights: number[] = ((window as unknown as { heights: number[] }).heights = []);
      const tick = () => {
        const demo = document.querySelector('[data-section="demo"]');
        if (demo) heights.push(demo.getBoundingClientRect().height);
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
    for (const { width, height } of WIDTHS) {
      await page.setViewportSize({ width, height });
      // La hoja de los componentes, demorada: mientras tanto se ve el hueco.
      await page.route('**/components.css*', async (route) => {
        await new Promise((resolve) => setTimeout(resolve, 1500));
        await route.continue();
      });
      await page.emulateMedia({ colorScheme: 'light' });
      await page.goto('/');
      await expect(page.locator('app-home-demo mimi-tabs').first()).toBeVisible();
      const { min, max } = await page.evaluate(() => {
        const { heights } = window as unknown as { heights: number[] };
        return { min: Math.min(...heights), max: Math.max(...heights) };
      });
      expect(min, `a ${width} px`).toBeGreaterThan(500);
      expect(max - min, `a ${width} px`).toBeLessThanOrEqual(1);
      await page.unroute('**/components.css*');
    }
  });
});
