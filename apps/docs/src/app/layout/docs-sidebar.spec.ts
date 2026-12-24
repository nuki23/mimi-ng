import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { type Route, provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from '../app.routes';
import {
  DOCS_NAV,
  type DocsNavSection,
  docsNavFor,
  docsNavNeighbors,
  findDocsNavEntry,
} from './docs-nav';
import { DocsSidebar } from './docs-sidebar';

@Component({ template: '' })
class StubPage {}

const nav: DocsNavSection[] = [
  {
    title: 'Empezar',
    kind: 'start',
    items: [
      { title: 'Introducción', path: '/docs/introduction', status: 'ready' },
      { title: 'Instalación', path: '/docs/installation', status: 'ready' },
      { title: 'Temas', path: '/docs/themes', status: 'pending' },
    ],
  },
  {
    title: 'Formularios',
    kind: 'components',
    items: [{ title: 'Select', path: '/docs/components/select', status: 'soon' }],
  },
  {
    title: 'Autenticación',
    kind: 'blocks',
    items: [
      { title: 'login-01', path: '/docs/blocks/login-01', status: 'ready', hint: 'login-01' },
    ],
  },
];

describe('DocsSidebar', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          { path: 'docs/introduction', component: StubPage },
          { path: 'docs/installation', component: StubPage },
        ]),
      ],
    });
  });

  it('renderiza las secciones y sus ítems desde la configuración', async () => {
    const fixture = TestBed.createComponent(DocsSidebar);
    fixture.componentRef.setInput('sections', nav);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;

    const lists = Array.from(el.querySelectorAll('ul'));
    const titles = lists.map((ul) =>
      el.querySelector(`#${ul.getAttribute('aria-labelledby')}`)?.textContent?.trim(),
    );
    expect(titles).toEqual(['Empezar', 'Formularios', 'Autenticación']);
    expect(el.querySelector('nav')?.getAttribute('aria-label')).toBe('Documentación');
    expect(el.querySelectorAll('li').length).toBe(5);
    // El id del Block, a la derecha (diseño, «Plantilla de Block»).
    expect(el.querySelector('a[href="/docs/blocks/login-01"]')?.textContent).toContain('login-01');
  });

  // M5 (puerta de la 0.9.0, aprobado por el usuario el 07/12/2026): los títulos de los grupos
  // eran h2 antes del h1 de la página. Ya no son encabezados: nombran su lista.
  it('los títulos de los grupos no son encabezados y sus id no se repiten (M5)', async () => {
    const a = TestBed.createComponent(DocsSidebar);
    const b = TestBed.createComponent(DocsSidebar);
    for (const f of [a, b]) f.componentRef.setInput('sections', nav);
    await a.whenStable();
    await b.whenStable();
    const els = [a, b].map((f) => f.nativeElement as HTMLElement);
    for (const el of els) {
      expect(el.querySelectorAll('h1, h2, h3, h4, h5, h6, [role="heading"]').length).toBe(0);
    }
    const ids = els.flatMap((el) =>
      Array.from(el.querySelectorAll('ul')).map((ul) => ul.getAttribute('aria-labelledby')),
    );
    expect(ids.every(Boolean)).toBe(true);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('solo los ítems ready son enlaces; pending y soon quedan deshabilitados', async () => {
    const fixture = TestBed.createComponent(DocsSidebar);
    fixture.componentRef.setInput('sections', nav);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;

    const links = Array.from(el.querySelectorAll('a')).map((a) => a.getAttribute('href'));
    expect(links).toEqual(['/docs/introduction', '/docs/installation', '/docs/blocks/login-01']);

    const disabled = Array.from(el.querySelectorAll('[aria-disabled="true"]'));
    expect(disabled.map((d) => d.tagName)).toEqual(['SPAN', 'SPAN']);
    expect(disabled[0].textContent).toContain('Temas');
    expect(disabled[0].textContent).not.toContain('Pronto');
    expect(disabled[1].textContent).toContain('Select');
    expect(disabled[1].textContent).toContain('Pronto');
  });

  it('marca el enlace activo con aria-current="page"', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/docs/installation');

    const fixture = TestBed.createComponent(DocsSidebar);
    fixture.componentRef.setInput('sections', nav);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;

    const current = el.querySelectorAll('[aria-current="page"]');
    expect(current.length).toBe(1);
    expect(current[0].textContent?.trim()).toBe('Instalación');
  });

  // IA.1: `/docs/ai/manifest` está dentro de `/docs/ai`, y el menú marcaba las dos.
  it('marca una sola página aunque su ruta esté dentro de la de otra', async () => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          { path: 'docs/ai', component: StubPage },
          { path: 'docs/ai/manifest', component: StubPage },
        ]),
      ],
    });
    const harness = await RouterTestingHarness.create();
    const fixture = TestBed.createComponent(DocsSidebar);
    fixture.componentRef.setInput('sections', docsNavFor('/docs/ai'));
    for (const [url, title] of [
      ['/docs/ai/manifest', 'mimi.json'],
      ['/docs/ai', 'Para IA'],
      // Con un ancla o con parámetros sigue siendo la misma página.
      ['/docs/ai#llms', 'Para IA'],
      ['/docs/ai?x=1', 'Para IA'],
    ]) {
      await harness.navigateByUrl(url);
      await fixture.whenStable();
      const current = (fixture.nativeElement as HTMLElement).querySelectorAll(
        '[aria-current="page"]',
      );
      expect(
        Array.from(current).map((a) => a.textContent?.trim()),
        url,
      ).toEqual([title]);
    }
  });
});

describe('DOCS_NAV', () => {
  /**
   * Rutas completas de la app, a partir de app.routes.ts. Resuelve los loadChildren (las de
   * /docs están en pages/docs/docs.routes.ts desde la M.13), así que también comprueba que
   * app.routes.ts las enlaza.
   */
  const collectPaths = async (list: Route[], prefix = ''): Promise<string[]> => {
    const paths: string[] = [];
    for (const route of list) {
      const path = route.path ? `${prefix}/${route.path}` : prefix;
      const loaded = route.loadChildren ? await route.loadChildren() : [];
      const children = [...(route.children ?? []), ...(Array.isArray(loaded) ? loaded : [])];
      paths.push(path, ...(await collectPaths(children, path)));
    }
    return paths;
  };

  it('cada ítem ready tiene su ruta en app.routes.ts (o en las rutas diferidas de /docs)', async () => {
    const paths = new Set(await collectPaths(routes));
    const ready = DOCS_NAV.flatMap((s) => s.items).filter((i) => i.status === 'ready');
    expect(ready.length).toBeGreaterThan(0);
    for (const item of ready) {
      expect(paths.has(item.path), `falta la ruta ${item.path}`).toBe(true);
    }
  });

  it('findDocsNavEntry da la sección y la página, sin fragmento ni query', () => {
    const entry = findDocsNavEntry('/docs/installation?x=1#step-2');
    expect(entry?.section.title).toBe('Empezar');
    expect(entry?.item.title).toBe('Instalación');
    expect(findDocsNavEntry('/dev/tokens')).toBeNull();
  });

  it('menú nuevo (diseño del 08/12/2026): Empezar, Guías, Para IA, categorías y Blocks', () => {
    expect(DOCS_NAV.map((s) => s.title)).toEqual([
      'Empezar',
      'Explorar',
      'Guías',
      'Para IA',
      'Formularios',
      'Acciones y menús',
      'Ventanas y avisos',
      'Datos',
      'Estructura',
      'Estado y carga',
      'Autenticación',
      'Aplicación',
      'Marketing',
    ]);
    const ai = DOCS_NAV.find((s) => s.kind === 'ai')!.items;
    // La página existe desde la 1.0-25; lo que explica y todavía no se puede usar, «Pronto».
    expect(ai.map((i) => [i.title, i.status])).toEqual([
      ['Para IA', 'ready'],
      ['mimi.json', 'ready'],
      ['ng g mimi-ai', 'soon'],
      ['Comandos /mimi', 'soon'],
      ['mimi:check', 'soon'],
      ['MCP', 'soon'],
    ]);
  });

  it('D-4 (08/12/2026): cada Block con su nombre en español y su id en mono a la derecha', async () => {
    const blocks = DOCS_NAV.filter((s) => s.kind === 'blocks').flatMap((s) => s.items);
    expect(blocks.map((b) => [b.title, b.hint])).toEqual([
      ['Inicio de sesión', 'login-01'],
      ['Inicio dividido', 'login-02'],
      ['Registro', 'signup-01'],
      ['Código de verificación', 'otp-01'],
      ['Panel', 'dashboard-01'],
      ['Tabla', 'table-01'],
      ['Ajustes', 'settings-01'],
      ['Kanban', 'kanban-01'],
      ['Precios', 'pricing-01'],
    ]);
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(DocsSidebar);
    fixture.componentRef.setInput('sections', docsNavFor('/docs/blocks/login-01'));
    await fixture.whenStable();
    const link = (fixture.nativeElement as HTMLElement).querySelector(
      'a[href="/docs/blocks/otp-01"]',
    )!;
    expect(link.firstChild?.textContent?.trim()).toBe('Código de verificación');
    const id = link.querySelector('span')!;
    expect(id.textContent?.trim()).toBe('otp-01');
    expect(id.className).toContain('font-mono');
    expect(id.className).toContain('text-muted-foreground');
  });

  it('docsNavFor: los Blocks en sus páginas; la documentación en el resto', () => {
    const kinds = (url: string) => [...new Set(docsNavFor(url).map((s) => s.kind))];
    expect(kinds('/docs/blocks/login-01#x')).toEqual(['index', 'blocks']);
    expect(kinds('/docs/components/button')).toEqual([
      'start',
      'index',
      'guides',
      'ai',
      'components',
    ]);
  });

  it('la lista de cada sección, solo en su menú', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(DocsSidebar);
    const el = fixture.nativeElement as HTMLElement;
    for (const [url, other, name] of [
      ['/docs/components', '/docs/blocks', 'Todos los componentes'],
      ['/docs/blocks', '/docs/components', 'Todos los Blocks'],
    ]) {
      fixture.componentRef.setInput('sections', docsNavFor(url));
      await fixture.whenStable();
      expect(el.querySelector(`a[href="${url}"]`)?.textContent?.trim()).toBe(name);
      expect(el.querySelector(`a[href="${other}"]`)).toBeNull();
    }
  });

  it('docsNavNeighbors: en el orden del menú de la página, sin las que no existen', () => {
    const at = (url: string) => {
      const { prev, next } = docsNavNeighbors(url);
      return [prev?.title ?? null, next?.title ?? null];
    };
    // Instalación → Tema: se salta CLI, Versiones y Buenas prácticas («Pronto»).
    expect(at('/docs/ai')).toEqual(['Migrar desde PrimeNG / NG-ZORRO', 'mimi.json']);
    expect(at('/docs/ai/manifest')).toEqual(['Para IA', 'Input']);
    expect(at('/docs/theme')).toEqual(['Instalación', 'Componentes']);
    expect(at('/docs/components')).toEqual(['Tema', 'Fundamentos']);
    expect(at('/docs/blocks')).toEqual(['Inicio', 'Inicio de sesión']);
    expect(at('/docs/introduction')).toEqual(['Inicio', 'Instalación']);
    expect(at('/docs/installation')).toEqual(['Introducción', 'Tema']);
    expect(at('/docs/components/button')).toEqual(['FormField', 'Button Group']);
    expect(at('/docs/components/button-group')).toEqual(['Button', 'Toolbar']);
    expect(at('/docs/blocks/login-01')).toEqual(['Blocks', 'Inicio dividido']);
    expect(at('/docs/blocks/pricing-01')).toEqual(['Kanban', null]);
    expect(at('/dev/tokens')).toEqual([null, null]);
  });
});
