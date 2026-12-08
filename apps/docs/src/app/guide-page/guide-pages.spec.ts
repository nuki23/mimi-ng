import type { Type } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { HighlighterService } from '../code/highlighter.service';
import { DOCS_NAV } from '../layout/docs-nav';
import { AccessibilityPage } from '../pages/docs/guides/accessibility-page';
import { ACCESSIBILITY_GUIDE } from '../pages/docs/guides/accessibility.guide';
import { CompatibilityPage } from '../pages/docs/guides/compatibility-page';
import { COMPATIBILITY_GUIDE } from '../pages/docs/guides/compatibility.guide';
import { CustomizationPage } from '../pages/docs/guides/customization-page';
import { CUSTOMIZATION_GUIDE } from '../pages/docs/guides/customization.guide';
import { IconsPage } from '../pages/docs/guides/icons-page';
import { ICONS_GUIDE } from '../pages/docs/guides/icons.guide';
import { MigrationPage } from '../pages/docs/guides/migration-page';
import { MIGRATION_GUIDE } from '../pages/docs/guides/migration.guide';
import { IntroductionPage } from '../pages/docs/introduction-page';
import { DOCS_ROUTES } from '../pages/docs/docs.routes';
import { guideLinks, validateGuidePage } from './guide-page.rules';
import type { GuidePage } from './guide-page.types';

/** Las guías con la plantilla (tanda 3 de la 0.9.0): ruta → configuración y componente. */
const GUIDES: Record<string, { page: GuidePage; component: Type<unknown> }> = {
  '/docs/customization': { page: CUSTOMIZATION_GUIDE, component: CustomizationPage },
  '/docs/icons': { page: ICONS_GUIDE, component: IconsPage },
  '/docs/accessibility': { page: ACCESSIBILITY_GUIDE, component: AccessibilityPage },
  '/docs/compatibility': { page: COMPATIBILITY_GUIDE, component: CompatibilityPage },
  '/docs/migration': { page: MIGRATION_GUIDE, component: MigrationPage },
};

const items = DOCS_NAV.flatMap((section) => section.items);
const ready = new Set(items.filter((item) => item.status === 'ready').map((item) => item.path));

async function render(component: Type<unknown>): Promise<HTMLElement> {
  TestBed.configureTestingModule({
    providers: [
      provideRouter([]),
      {
        provide: HighlighterService,
        useValue: { highlight: () => new Promise(() => undefined), peek: () => null },
      },
    ],
  });
  const fixture = TestBed.createComponent(component);
  await fixture.whenStable();
  return fixture.nativeElement as HTMLElement;
}

describe('Plantilla de las guías (guide-page)', () => {
  it('ninguna página de «Primeros pasos» queda pendiente', () => {
    const start = DOCS_NAV.find((s) => s.title === 'Primeros pasos')!;
    expect(start.items.filter((item) => item.status !== 'ready').map((i) => i.title)).toEqual([]);
  });

  for (const [path, { page, component }] of Object.entries(GUIDES)) {
    describe(path, () => {
      it('está en el menú (ready), con su ruta, y el h1 es el título del menú', () => {
        const item = items.find((i) => i.path === path);
        expect(item?.status).toBe('ready');
        expect(page.name).toBe(item?.title);
        expect(DOCS_ROUTES.some((r) => `/docs/${r.path}` === path && r.loadComponent)).toBe(true);
      });

      it('cumple la plantilla, y sus enlaces van a páginas que existen', () => {
        expect(validateGuidePage(page)).toEqual([]);
        expect(guideLinks(page).filter((href) => !ready.has(href))).toEqual([]);
      });

      it('se pinta: h1, la frase y un h2 por sección, con su id y en orden', async () => {
        const el = await render(component);
        expect(el.querySelector('h1')!.textContent!.trim()).toBe(page.name);
        expect(el.querySelector('[data-slot="lead"]')!.textContent!.trim().length).toBeGreaterThan(
          0,
        );
        expect(Array.from(el.querySelectorAll('h2')).map((h) => h.id)).toEqual(
          page.sections.map((s) => s.id),
        );
        // Las tablas: encabezados de columna y de fila, y una región con nombre que se desplaza,
        // con el anillo de foco del tema (revisión de accesibilidad de la puerta, M1).
        for (const region of Array.from(el.querySelectorAll<HTMLElement>('[role="region"]'))) {
          expect(region.getAttribute('aria-label')).toBeTruthy();
          expect(region.className).toContain('focus-visible:outline-ring');
          expect(region.querySelectorAll('thead th[scope="col"]').length).toBeGreaterThan(0);
          expect(region.querySelectorAll('tbody tr').length).toBe(
            region.querySelectorAll('tbody th[scope="row"]').length,
          );
        }
      });
    });
  }

  it('decisiones del usuario (02/12/2026): la declaración es «parcial» y la política de Angular, la acordada', () => {
    expect(ACCESSIBILITY_GUIDE.lead).toMatch(/^Declaración parcial/);
    const policy = COMPATIBILITY_GUIDE.sections.find((s) => s.id === 'angular-policy')!;
    const text = JSON.stringify(policy.blocks);
    expect(text).toContain('la versión mayor actual de Angular: hoy, la 22');
    expect(text).toContain('la adopta una versión menor de Mimi');
  });

  it('la declaración no promete lo que no se prueba (revisión de accesibilidad de la puerta)', () => {
    const text = JSON.stringify(ACCESSIBILITY_GUIDE.sections);
    // I1: Fundamentos y la spec cuentan una prueba general con NVDA en Select.
    expect(text).not.toContain('Ningún componente se probó');
    expect(text).toContain('prueba general con NVDA en la página de Select');
    // I2: 44 × 44 no es de todos los controles.
    expect(text).not.toContain('los controles miden 44 × 44');
    // I3: el 3:1 de bordes en general no lo calcula ninguna prueba. Desde la 1.0-15, el del
    // borde de los campos sí (theme/contrast.spec.ts): ya no es una limitación.
    expect(text).not.toContain('3:1 para bordes y controles');
    expect(text).toContain('3:1 para el anillo de foco y el borde de los campos');
    expect(text).not.toContain('contrasta menos de 3:1');
  });

  it('Introducción enlaza todas las guías', async () => {
    const el = await render(IntroductionPage);
    const links = Array.from(el.querySelectorAll<HTMLAnchorElement>('[data-test="guides"] a')).map(
      (a) => a.getAttribute('href'),
    );
    expect(links.sort()).toEqual(Object.keys(GUIDES).sort());
  });
});
