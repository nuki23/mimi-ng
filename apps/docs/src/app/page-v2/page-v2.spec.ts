import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { HighlighterService } from '../code/highlighter.service';
import { pageResources } from '../layout/page-resources';
import { DocPageV2View } from '../doc-page/doc-page-v2';
import type { DocPage } from '../doc-page/doc-page.types';
import { BUTTON_PAGE } from '../pages/docs/components/button/button.page';
import { SELECT_PAGE } from '../pages/docs/components/select/select.page';
import { LOGIN_01_BLOCK } from '../pages/docs/blocks/login-01.block';
import { INSTALLATION_ES } from '../pages/docs/guides/installation.es';
import { FoldedCode } from './folded-code';
import { blockMarkdown, docPageMarkdown, guideMarkdown } from './markdown';
import { PageHead } from './page-head';
import { PagePager } from './page-pager';

const HIGHLIGHTER = {
  provide: HighlighterService,
  useValue: { highlight: () => new Promise(() => undefined), peek: () => null },
};

@Component({
  imports: [PageHead, PagePager],
  template: `<app-page-head title="Instalación" lead="La frase." markdown="# Instalación" />
    <app-page-pager />`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class HeadHost {}

@Component({ template: '<p>demo</p>', changeDetection: ChangeDetectionStrategy.OnPush })
class Empty {}

describe('Plantilla nueva (1.0-20): piezas', () => {
  describe('FoldedCode', () => {
    it('plegado: el código está entero en la página; «Ver código» lo abre y «Ocultar» lo cierra', async () => {
      TestBed.configureTestingModule({ providers: [HIGHLIGHTER] });
      const fixture = TestBed.createComponent(FoldedCode);
      fixture.componentRef.setInput('code', 'línea 1\nlínea 2\nlínea 3\nlínea 4\nlínea 5\nfin');
      await fixture.whenStable();
      const el = fixture.nativeElement as HTMLElement;
      const root = el.querySelector('[data-slot="folded-code"]')!;
      expect(root.getAttribute('data-state')).toBe('closed');
      expect(el.querySelector('pre')!.textContent).toContain('fin');

      const show = el.querySelector<HTMLButtonElement>('button[aria-expanded="false"]')!;
      expect(show.textContent!.trim()).toBe('Ver código');
      const region = el.querySelector(`#${show.getAttribute('aria-controls')}`)!;
      expect(region.contains(el.querySelector('pre'))).toBe(true);
      show.click();
      await fixture.whenStable();

      expect(root.getAttribute('data-state')).toBe('open');
      const hide = el.querySelector<HTMLButtonElement>('button[aria-expanded="true"]')!;
      expect(hide.textContent!.trim()).toBe('Ocultar');
      expect(el.querySelector('app-copy-button')).not.toBeNull();
      hide.click();
      await fixture.whenStable();
      expect(root.getAttribute('data-state')).toBe('closed');
    });
  });

  describe('FoldedCode corto', () => {
    it('tres líneas o menos no se pliegan: sin «Ver código» y con «Copiar»', async () => {
      TestBed.configureTestingModule({ providers: [HIGHLIGHTER] });
      const fixture = TestBed.createComponent(FoldedCode);
      fixture.componentRef.setInput('code', '<button mimiBtn>Guardar</button>');
      await fixture.whenStable();
      const el = fixture.nativeElement as HTMLElement;
      expect(el.querySelector('[data-slot="fade"]')).toBeNull();
      expect(el.querySelector('button[aria-expanded]')).toBeNull();
      expect(el.querySelector('app-copy-button')).not.toBeNull();
    });
  });

  describe('PageHead y PagePager', () => {
    let writeText: ReturnType<typeof vi.fn>;
    beforeEach(() => {
      writeText = vi.fn(() => Promise.resolve());
      Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
    });
    afterEach(() => Reflect.deleteProperty(navigator, 'clipboard'));

    async function render(): Promise<HTMLElement> {
      TestBed.configureTestingModule({
        providers: [provideRouter([{ path: 'docs/installation', component: HeadHost }])],
      });
      const harness = await RouterTestingHarness.create('/docs/installation');
      return harness.routeNativeElement!;
    }

    it('las flechas van a la página anterior y la siguiente del menú, con su nombre', async () => {
      const el = await render();
      const head = el.querySelector('[data-slot="page-head"]')!;
      const arrows = Array.from(head.querySelectorAll('a'));
      expect(arrows.map((a) => [a.getAttribute('aria-label'), a.getAttribute('href')])).toEqual([
        ['Anterior: Introducción', '/docs/introduction'],
        ['Siguiente: Tema', '/docs/theme'],
      ]);
      // Los íconos no se anuncian.
      expect(head.querySelectorAll('a svg[aria-hidden="true"]').length).toBe(2);
      const pager = el.querySelector('[data-slot="page-pager"]')!;
      expect(pager.tagName).toBe('NAV');
      expect(pager.getAttribute('aria-label')).toBeTruthy();
      expect(Array.from(pager.querySelectorAll('a')).map((a) => a.getAttribute('href'))).toEqual([
        '/docs/introduction',
        '/docs/theme',
      ]);
    });

    it('«Copiar como Markdown» copia el Markdown y lo anuncia', async () => {
      const el = await render();
      const button = el.querySelector<HTMLButtonElement>('[data-slot="copy-markdown"]')!;
      expect(button.textContent!.trim()).toBe('Copiar como Markdown');
      button.click();
      await new Promise((resolve) => setTimeout(resolve));
      TestBed.tick();
      expect(writeText).toHaveBeenCalledWith('# Instalación');
      expect(el.querySelector('[role="status"]')!.textContent).toBe('Página copiada como Markdown');
      expect(button.textContent!.trim()).toBe('Copiado');
    });

    // 1.0-18: cada página enlaza su .md, el que genera el build (apps/docs/scripts/llms.mjs).
    it('enlaza su .md con <link rel="alternate" type="text/markdown"> y rel="describedby"', async () => {
      await render();
      const alternate = document.head.querySelector('link[rel="alternate"][type="text/markdown"]');
      expect(alternate?.getAttribute('href')).toBe('/docs/installation.md');
      const described = document.head.querySelector('link[rel="describedby"]');
      expect(described?.getAttribute('href')).toBe('/docs/installation.md');
      // Al salir de la página, se quitan (la siguiente pone los suyos).
      TestBed.resetTestingModule();
      expect(document.head.querySelector('link[rel="describedby"]')).toBeNull();
    });

    it('si el portapapeles falla, lo dice', async () => {
      writeText.mockImplementation(() => Promise.reject(new Error('no')));
      const el = await render();
      el.querySelector<HTMLButtonElement>('[data-slot="copy-markdown"]')!.click();
      await new Promise((resolve) => setTimeout(resolve));
      TestBed.tick();
      expect(el.querySelector('[role="status"]')!.textContent).toBe('No se pudo copiar');
    });
  });

  describe('Textos (el proveedor de textos) en la página nueva', () => {
    it('va en API, después de Servicio, con la frase y el código de Select', async () => {
      TestBed.configureTestingModule({ providers: [HIGHLIGHTER, provideRouter([])] });
      const fixture = TestBed.createComponent(DocPageV2View);
      const page: DocPage = {
        ...SELECT_PAGE,
        demo: { ...SELECT_PAGE.demo, component: Empty },
        // La demo vacía no tiene las entradas de los controles.
        playground: undefined,
        examples: {},
        forms: undefined,
        tokens: undefined,
      };
      fixture.componentRef.setInput('page', page);
      await fixture.whenStable();
      const el = fixture.nativeElement as HTMLElement;
      const h3 = Array.from(el.querySelectorAll('h3[id]')).map((h) => h.id);
      expect(h3.at(-1)).toBe('texts');
      expect(el.querySelector('#texts')!.closest('section')!.getAttribute('aria-labelledby')).toBe(
        'api',
      );
      expect(el.querySelector('[data-slot="texts-sentence"]')!.textContent).toContain(
        'MIMI_SELECT_TEXT_ES trae el español',
      );
      expect(el.querySelector('#texts ~ app-code-block pre')!.textContent).toContain(
        'provideMimiSelectText(MIMI_SELECT_TEXT_ES)',
      );
    });

    it('una página sin textos no tiene la sección', async () => {
      TestBed.configureTestingModule({ providers: [HIGHLIGHTER, provideRouter([])] });
      const fixture = TestBed.createComponent(DocPageV2View);
      fixture.componentRef.setInput('page', BUTTON_PAGE);
      await fixture.whenStable();
      expect((fixture.nativeElement as HTMLElement).querySelector('#texts')).toBeNull();
    });

    it('el Markdown también los lleva', () => {
      const md = docPageMarkdown(SELECT_PAGE);
      expect(md).toContain('### Textos');
      expect(md).toContain('provideMimiSelectText(MIMI_SELECT_TEXT_ES)');
    });
  });

  describe('Markdown: la página entera (1.0-18)', () => {
    it('componente: el código de cada ejemplo, los formularios, las variables CSS y las piezas', () => {
      const md = docPageMarkdown(SELECT_PAGE);
      for (const example of Object.values(SELECT_PAGE.examples).flat()) {
        expect(md, example.title).toContain(`### ${example.title}`);
        const code = example.files?.[0]?.code ?? example.source;
        expect(md, example.title).toContain(code.trim().split('\n')[0]);
      }
      expect(md).toContain('### Formularios');
      expect(md).toContain('**Reactive Forms**');
      expect(md).toContain('## Personalización');
      expect(md).toContain('| `--mimi-select-');
      expect(md).toContain('### Piezas');
      expect(docPageMarkdown(BUTTON_PAGE)).toContain('## Componentes relacionados');
    });

    it('Block: los archivos como los deja la CLI', () => {
      const md = blockMarkdown({ ...LOGIN_01_BLOCK, title: 'Inicio de sesión' });
      expect(md).toContain('## Archivos');
      for (const file of LOGIN_01_BLOCK.files) expect(md).toContain(`\`${file.name}\``);
    });
  });

  describe('Markdown (resumen)', () => {
    it('componente: título, frase, instalación, ejemplos y API', () => {
      const md = docPageMarkdown(BUTTON_PAGE);
      expect(md.startsWith('# Button\n')).toBe(true);
      expect(md).toContain('ng g mimi button');
      expect(md).toContain('## Ejemplos');
      expect(md).toContain('## API');
      expect(md).toContain('| `variant` |');
      // Sin la marca interna del sitio: los enlaces son absolutos.
      expect(md).not.toMatch(/\]\(\/docs/);
    });

    it('guía: los pasos, las tablas y los desplegables, en orden', () => {
      const md = guideMarkdown(INSTALLATION_ES);
      expect(md.startsWith('# Instalación\n')).toBe(true);
      const order = ['## 1. Requisitos', '## 2. Instala Mimi', '## 3.', '## 4.', '## Más detalles'];
      const at = order.map((h) => md.indexOf(h));
      expect(at.every((i) => i >= 0)).toBe(true);
      expect([...at].sort((a, b) => a - b)).toEqual(at);
      expect(md).toContain('| Archivo | Qué cambia |');
      expect(md).toContain('### Si usas pnpm');
    });

    it('Block: el título es el nombre del menú con el id (D-4), y lleva el uso y la accesibilidad', () => {
      const md = blockMarkdown({ ...LOGIN_01_BLOCK, title: 'Inicio de sesión' });
      expect(md.startsWith('# Inicio de sesión (login-01)\n')).toBe(true);
      expect(md).toContain('## Uso');
      expect(md).toContain('`provideMimiErrorMessages`');
      expect(md).toContain('## Accesibilidad\n\n- Un solo `h1`');
    });

    it('Block: instalación, componentes y API', () => {
      const md = blockMarkdown({
        name: 'login-01',
        description: 'Inicio de sesión.',
        components: ['card', 'button'],
        inputs: [{ name: 'loading', type: 'boolean', default: 'false', description: 'Cargando.' }],
        outputs: [],
      });
      expect(md).toContain('ng g mimi login-01');
      expect(md).toContain('- card\n- button');
      expect(md).toContain('| `loading` | `boolean` | false | Cargando. |');
      expect(md).not.toContain('Salida');
    });
  });

  describe('Recursos de la página', () => {
    it('con /en, # y ?: el código fuente del componente', () => {
      expect(pageResources('/en/docs/components/tabs?x=1#api')[0].href).toContain(
        '/lib/components/tabs',
      );
    });

    it('Recursos: el código fuente de un componente o un Block, y siempre los cambios', () => {
      expect(pageResources('/docs/components/button#api').map((r) => r.href)).toEqual([
        'https://github.com/nuki23/mimi-ng/tree/main/packages/ui-core/src/lib/components/button',
        'https://github.com/nuki23/mimi-ng/blob/main/CHANGELOG.md',
      ]);
      expect(pageResources('/docs/blocks/login-01')[0].href).toContain('/lib/blocks/login-01');
      expect(pageResources('/docs/installation').map((r) => r.label)).toEqual([
        'Cambios (CHANGELOG)',
      ]);
    });
  });
});
