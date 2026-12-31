import type { Type } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { SITE } from '../site';
import { HighlighterService } from '../code/highlighter.service';
import { type Translation, missingTranslations, translate } from '../i18n/translate';
import { DOCS_NAV, DOCS_NAV_EN } from '../layout/docs-nav';
import { CONTENT_ES } from '../llms/content';
import { BlocksPage } from '../pages/docs/catalog/blocks-page';
import { BLOCKS_ES, COMPONENTS_ES } from '../pages/docs/catalog/catalog.pages';
import { ComponentsPage } from '../pages/docs/catalog/components-page';
import { AccessibilityPage } from '../pages/docs/guides/accessibility-page';
import { ACCESSIBILITY_ES } from '../pages/docs/guides/accessibility.es';
import { AiPage } from '../pages/docs/guides/ai-page';
import { AI_ES } from '../pages/docs/guides/ai.es';
import { CompatibilityPage } from '../pages/docs/guides/compatibility-page';
import { COMPATIBILITY_ES } from '../pages/docs/guides/compatibility.es';
import { guideMarkdown } from '../page-v2/markdown';
import { FormsPage } from '../pages/docs/guides/forms-page';
import { FORMS_ES } from '../pages/docs/guides/forms.es';
import { CustomizationPage } from '../pages/docs/guides/customization-page';
import { CUSTOMIZATION_ES } from '../pages/docs/guides/customization.es';
import { IconsPage } from '../pages/docs/guides/icons-page';
import { ICONS_ES } from '../pages/docs/guides/icons.es';
import { TestingPage } from '../pages/docs/guides/testing-page';
import { TESTING_ES } from '../pages/docs/guides/testing.es';
import { UpdatingPage } from '../pages/docs/guides/updating-page';
import { UPDATING_ES } from '../pages/docs/guides/updating.es';
import { ManifestPage } from '../pages/docs/guides/manifest-page';
import { MANIFEST_ES } from '../pages/docs/guides/manifest.es';
import { MigrationPage } from '../pages/docs/guides/migration-page';
import { MIGRATION_ES } from '../pages/docs/guides/migration.es';
import { INSTALLATION_ES } from '../pages/docs/guides/installation.es';
import { INTRODUCTION_ES } from '../pages/docs/guides/introduction.es';
import { FoundationsPage } from '../pages/docs/foundations-page';
import { FOUNDATIONS_ES } from '../pages/docs/guides/foundations.es';
import { SIZES_ES } from '../pages/docs/guides/sizes.es';
import { InstallationPage } from '../pages/docs/installation-page';
import { SizesPage } from '../pages/docs/sizes-page';
import { StatesPage } from '../pages/docs/states/states-page';
import { STATES_ES } from '../pages/docs/states/states.es';
import { ThemePage } from '../pages/docs/theme/theme-page';
import { THEME_ES } from '../pages/docs/theme/theme.es';
import { IntroductionPage } from '../pages/docs/introduction-page';
import { DOCS_ROUTES } from '../pages/docs/docs.routes';
import { guideLinks, validateGuidePage } from './guide-page.rules';
import type { GuidePage } from './guide-page.types';

/** Las guías con la plantilla (tanda 3 de la 0.9.0): ruta → configuración y componente. */
const GUIDES: Record<string, { page: GuidePage; component: Type<unknown> }> = {
  '/docs/customization': { page: CUSTOMIZATION_ES, component: CustomizationPage },
  '/docs/icons': { page: ICONS_ES, component: IconsPage },
  '/docs/updating': { page: UPDATING_ES, component: UpdatingPage },
  '/docs/testing': { page: TESTING_ES, component: TestingPage },
  '/docs/accessibility': { page: ACCESSIBILITY_ES, component: AccessibilityPage },
  '/docs/compatibility': { page: COMPATIBILITY_ES, component: CompatibilityPage },
  '/docs/migration': { page: MIGRATION_ES, component: MigrationPage },
  // G5.13 (14/12/2026): ejemplos vivos con el bloque `example` (Signal Forms y Reactive Forms).
  '/docs/forms': { page: FORMS_ES, component: FormsPage },
  // Plantilla nueva (1.0-20, primera parte): sus textos en `*.es.ts` (D12).
  '/docs/introduction': { page: INTRODUCTION_ES, component: IntroductionPage },
  '/docs/installation': { page: INSTALLATION_ES, component: InstallationPage },
};
/** Las guías que se enlazan desde Introducción: las del grupo «Guías» del menú. */
const GUIDE_PATHS = DOCS_NAV.filter((s) => s.kind === 'guides')
  .flatMap((s) => s.items)
  .map((i) => i.path)
  .filter((p) => p in GUIDES);
/**
 * Las que eran HTML propio y pasaron a la plantilla en la 1.0-20 (segunda parte): Tema, Tamaños y
 * Estados con piezas vivas (`kind: 'live'`). Introducción no las enlaza en sus tarjetas.
 */
Object.assign(GUIDES, {
  '/docs/foundations': { page: FOUNDATIONS_ES, component: FoundationsPage },
  '/docs/sizes': { page: SIZES_ES, component: SizesPage },
  '/docs/theme': { page: THEME_ES, component: ThemePage },
  '/docs/states': { page: STATES_ES, component: StatesPage },
  // Para IA (1.0-25): sus piezas vivas llevan sus textos al Markdown.
  '/docs/ai': { page: AI_ES, component: AiPage },
  '/docs/ai/manifest': { page: MANIFEST_ES, component: ManifestPage },
  // Las listas de componentes y de Blocks (bloque `catalog`).
  '/docs/components': { page: COMPONENTS_ES, component: ComponentsPage },
  '/docs/blocks': { page: BLOCKS_ES, component: BlocksPage },
});

const items = DOCS_NAV.flatMap((section) => section.items);
const ready = new Set(items.filter((item) => item.status === 'ready').map((item) => item.path));
// Tiene su ruta (app.routes.ts), pero no va en el menú: se llega desde «Tema».
ready.add('/docs/theme/editor');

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
  it('ninguna guía queda pendiente; en «Empezar», solo las que llegan después («Pronto»)', () => {
    const guides = DOCS_NAV.filter((s) => s.kind === 'guides').flatMap((s) => s.items);
    expect(guides.filter((item) => item.status !== 'ready').map((i) => i.title)).toEqual([]);
    const start = DOCS_NAV.find((s) => s.kind === 'start')!.items;
    expect(start.filter((i) => i.status !== 'ready').map((i) => i.title)).toEqual([
      'CLI',
      'Versiones',
      'Buenas prácticas',
    ]);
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

      it('en inglés: traducción completa, los mismos límites y el h1 del menú en inglés (1.0-22)', () => {
        const entry = CONTENT_ES.find((e) => e.kind === 'guide' && e.path === path);
        expect(entry?.en, `falta la traducción de ${path}`).toBeDefined();
        expect(missingTranslations(page, entry!.en, { root: ['name', 'group'] })).toEqual([]);
        const english = translate(page, entry!.en as Translation<GuidePage>);
        expect(validateGuidePage(english)).toEqual([]);
        const item = DOCS_NAV_EN.flatMap((s) => s.items).find((i) => i.path === path);
        expect(english.name).toBe(item?.title);
        expect(guideLinks(english).filter((href) => !ready.has(href))).toEqual([]);
      });

      // 20 s, como los Blocks: con `pnpm test` entero, la máquina cargada llevó el render de
      // /docs/states a 8.1 y 8.5 s (dos de tres vueltas, 10 y 13/12/2026) y superó los 5 s de serie.
      it(
        'se pinta: h1, la frase y un h2 por sección, con su id y en orden',
        { timeout: 20_000 },
        async () => {
          const el = await render(component);
          expect(el.querySelector('h1')!.textContent!.trim()).toBe(page.name);
          expect(
            el.querySelector('[data-slot="lead"]')!.textContent!.trim().length,
          ).toBeGreaterThan(0);
          expect(Array.from(el.querySelectorAll('h2')).map((h) => h.id)).toEqual(
            page.sections.map((s) => s.id),
          );
          // Las tablas: encabezados de columna y de fila, y una región con nombre que se desplaza,
          // con el anillo de foco del tema (revisión de accesibilidad de la puerta, M1).
          // (Solo las de las tablas: los bloques de código también son regiones con nombre.)
          const tables = Array.from(el.querySelectorAll<HTMLElement>('[role="region"]')).filter(
            (region) => region.querySelector('table'),
          );
          for (const region of tables) {
            expect(region.getAttribute('aria-label')).toBeTruthy();
            expect(region.className).toContain('focus-visible:outline-ring');
            expect(region.querySelectorAll('thead th[scope="col"]').length).toBeGreaterThan(0);
            expect(region.querySelectorAll('tbody tr').length).toBe(
              region.querySelectorAll('tbody th[scope="row"]').length,
            );
          }
        },
      );
    });
  }

  it('decisiones del usuario (02/12/2026): la declaración es «parcial» y la política de Angular, la acordada', () => {
    expect(ACCESSIBILITY_ES.lead).toMatch(/^Declaración parcial/);
    const policy = COMPATIBILITY_ES.sections.find((s) => s.id === 'angular-policy')!;
    const text = JSON.stringify(policy.blocks);
    expect(text).toContain('la versión mayor actual de Angular: hoy, la 22');
    expect(text).toContain('la adopta una versión menor de Mimi');
  });

  it('la declaración no promete lo que no se prueba (revisión de accesibilidad de la puerta)', () => {
    const text = JSON.stringify(ACCESSIBILITY_ES.sections);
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
    const links = Array.from(
      el.querySelectorAll<HTMLAnchorElement>('section:has(#guides) [data-slot="cards"] a'),
    ).map((a) => a.getAttribute('href'));
    // Ocho desde la 0.13.0 («Pruebas» y «Actualizar»).
    expect(GUIDE_PATHS.length).toBe(8);
    expect([...new Set(links)].sort()).toEqual([...GUIDE_PATHS].sort());
  });

  it('ninguna guía promete algo «antes de» una versión que ya salió (0.13.0, F 10.14)', () => {
    const parts = (version: string) => version.split('.').map(Number);
    const isPast = (version: string) => {
      const [a, b] = [parts(version), parts(SITE.version)];
      const at = a.findIndex((n, i) => n !== b[i]);
      return at === -1 || a[at] < b[at];
    };
    for (const entry of CONTENT_ES.filter((e) => e.kind === 'guide')) {
      const text = `${JSON.stringify(GUIDES[entry.path]?.page)} ${JSON.stringify(entry.en)}`;
      const promised = [...text.matchAll(/(?:antes de la|before) (\d+\.\d+\.\d+)/gi)];
      expect(promised.map((m) => m[1]).filter(isPast), entry.path).toEqual([]);
    }
  });

  it('Migrar nombra todos los componentes, en español y en inglés (0.13.0, N 107)', () => {
    const paths = DOCS_NAV.flatMap((s) => s.items.map((i) => i.path)).filter((path) =>
      path.startsWith('/docs/components/'),
    );
    expect(paths.length).toBeGreaterThan(50);
    const english = CONTENT_ES.find((e) => e.kind === 'guide' && e.path === '/docs/migration')!.en;
    for (const text of [JSON.stringify(MIGRATION_ES), JSON.stringify(english)])
      expect(paths.filter((path) => !text.includes(`](${path})`))).toEqual([]);
  });

  describe('bloque «example» y la guía «Formularios» (G5.13)', () => {
    const lines = (n: number) => Array.from({ length: n }, (_, i) => `// ${i}`).join('\n');
    const guide = (tabs: { name: string; code: string }[]): GuidePage => ({
      name: 'Prueba',
      lead: 'Una guía de prueba con un ejemplo vivo y su código en pestañas, para comprobar los límites.',
      sections: [
        {
          id: 'case',
          title: 'Caso',
          blocks: [{ kind: 'example', label: 'Un caso', component: IconsPage, tabs }],
        },
      ],
    });

    it('pide al menos dos pestañas y 80 líneas como máximo en cada código', () => {
      expect(validateGuidePage(guide([{ name: 'Signal Forms', code: 'x' }]))).toEqual([
        '«case»: un ejemplo tiene 1 pestaña (2 como mínimo)',
      ]);
      expect(
        validateGuidePage(
          guide([
            { name: 'Signal Forms', code: lines(80) },
            { name: 'Reactive Forms', code: lines(81) },
          ]),
        ),
      ).toEqual(['«case»: el código «Reactive Forms» tiene 81 líneas (80)']);
    });

    it(
      'se pinta: la vista previa viva y el código en pestañas Signal Forms / Reactive Forms',
      { timeout: 20_000 },
      async () => {
        const el = await render(FormsPage);
        const examples = Array.from(el.querySelectorAll('[data-slot="guide-example"]'));
        // Seis ejemplos: «Fechas» (M.42) es el sexto.
        expect(examples.length).toBe(6);
        for (const example of examples) {
          expect(example.querySelector('[data-slot="guide-example-preview"] form')).not.toBeNull();
          const tabs = Array.from(example.querySelectorAll('[role="tab"]'));
          expect(tabs.map((t) => t.textContent!.trim())).toEqual([
            'Signal Forms',
            'Reactive Forms',
          ]);
          expect(
            example.querySelector('[role="tablist"]')!.getAttribute('aria-label'),
          ).toBeTruthy();
        }
        const codes = FORMS_ES.sections.flatMap((s) =>
          s.blocks.flatMap((b) => (b.kind === 'example' ? b.tabs.map((t) => t.code) : [])),
        );
        expect(codes.length).toBe(12);
        expect(codes.filter((c) => c.includes("from '@angular/forms/signals'")).length).toBe(6);
        expect(codes.filter((c) => c.includes('ReactiveFormsModule')).length).toBe(6);
      },
    );

    it('«Copiar como Markdown» lleva el código de las dos pestañas', () => {
      const md = guideMarkdown(FORMS_ES);
      expect(md.match(/\*\*Signal Forms\*\*/g)?.length).toBe(6);
      expect(md.match(/\*\*Reactive Forms\*\*/g)?.length).toBe(6);
      expect(md).toContain('export class FormsSignupReactiveExample');
      expect(md).toContain('export class FormsDatesReactiveExample');
    });

    it('Fundamentos («Formularios») enlaza la guía', () => {
      const forms = FOUNDATIONS_ES.sections.find((s) => s.id === 'forms')!;
      expect(JSON.stringify(forms.blocks)).toContain('](/docs/forms)');
    });
  });

  it('las guías nuevas (1.0-20): pasos numerados, «Copiar como Markdown» y las flechas', async () => {
    const el = await render(InstallationPage);
    const article = el.querySelector('[data-slot="guide-page"]')!;
    expect(article).not.toBeNull();
    expect(article.querySelector('[data-slot="copy-markdown"]')).not.toBeNull();
    expect(article.querySelector('[data-slot="page-pager"]')).not.toBeNull();
    // El número del paso es decorativo; el lector oye «Paso 1: Requisitos».
    const h2 = article.querySelector<HTMLElement>('h2#requirements')!;
    expect(h2.querySelector('.sr-only')!.textContent).toBe('Paso 1: ');
    expect(h2.textContent!.replace(/\s+/g, ' ').trim()).toMatch(/Paso 1: Requisitos$/);
    expect(h2.querySelector('[aria-hidden="true"]')!.textContent!.trim()).toBe('1');
    expect(h2.dataset['toc']).toBe('Requisitos');
    // «Más detalles»: desplegables nativos, cerrados.
    const details = Array.from(article.querySelectorAll('details'));
    expect(details.length).toBeGreaterThan(4);
    expect(details.every((d) => !d.open)).toBe(true);
  });
});
