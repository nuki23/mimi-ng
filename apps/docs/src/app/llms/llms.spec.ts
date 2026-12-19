import { ChangeDetectionStrategy, Component, type Type } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { HighlighterService } from '../code/highlighter.service';
import { DocPageV2View } from '../doc-page/doc-page-v2';
import { GuidePageView } from '../guide-page/guide-page';
import { SITE_TEXT_EN } from '../i18n/en/site';
import { DOCS_NAV, DOCS_NAV_EN } from '../layout/docs-nav';
import { BlockDoc } from '../pages/docs/blocks/block-doc';
import { CONTENT_EN, CONTENT_ES, type ContentEntry } from './content';
import { buildLlms, LLMS_TEXT_EN, LLMS_TEXT_ES, markdownPath, pageMarkdown } from './llms';

/**
 * 1.0-18: `llms.txt`, `llms-full.txt` y un `.md` por página, generados al compilar desde las
 * configuraciones (apps/docs/scripts/llms.mjs usa `buildLlms`).
 */
const output = buildLlms(CONTENT_ES, LLMS_TEXT_ES);
const menu = DOCS_NAV.flatMap((section) => section.items).filter((item) => item.status === 'ready');

describe('llms.txt (1.0-18)', () => {
  it('cada página del menú tiene su .md y su línea en llms.txt, y nada más', () => {
    expect(CONTENT_ES.map((entry) => entry.path).sort()).toEqual(
      menu.map((item) => item.path).sort(),
    );
    const files = new Set(output.files.map((file) => file.path));
    for (const item of menu) {
      expect(files.has(markdownPath(item.path)), `${item.path}: su .md`).toBe(true);
      expect(output.index, `${item.path}: su línea`).toContain(
        `- [${item.title}](https://ng.mimiworks.dev${item.path}.md): `,
      );
    }
    expect(output.files).toHaveLength(menu.length);
  });

  it('en inglés (1.0-22): /en/llms.txt con el menú en inglés, enlaces /en y páginas en inglés', () => {
    const en = buildLlms(CONTENT_EN, LLMS_TEXT_EN, {
      nav: DOCS_NAV_EN,
      prefix: '/en',
      t: SITE_TEXT_EN,
    });
    const menuEn = DOCS_NAV_EN.flatMap((s) => s.items).filter((i) => i.status === 'ready');
    for (const item of menuEn) {
      expect(en.index, `${item.path}: su línea`).toContain(
        `- [${item.title}](https://ng.mimiworks.dev/en${item.path}.md): `,
      );
    }
    expect(en.files).toHaveLength(menuEn.length);
    expect(en.index).toContain('## Get started');
    const button = en.files.find((f) => f.path === '/docs/components/button.md')!;
    expect(button.content).toContain('## Installation');
    expect(button.content).not.toContain('## Instalación');
    // Los enlaces de dentro también van al sitio en inglés.
    expect(en.full).not.toMatch(/\]\(https:\/\/ng\.mimiworks\.dev\/docs\//);
  });

  it('llms-full.txt trae todas las páginas, en el orden del menú', () => {
    let last = -1;
    for (const file of output.files) {
      const at = output.full.indexOf(file.content.trim());
      expect(at, file.path).toBeGreaterThan(last);
      last = at;
    }
  });

  it('el formato de llmstxt.org: título, cita y secciones del menú', () => {
    const lines = output.index.split('\n');
    expect(lines[0]).toBe('# Mimi');
    expect(lines[2].startsWith('> ')).toBe(true);
    expect(output.index).toContain('## Empezar');
    expect(output.index).toContain('## Formularios');
    // Los Blocks van por categoría, como en el menú.
    expect(output.index).toContain('## Autenticación');
  });

  it('sin rutas personales, correos reales ni referencias internas del repo', () => {
    const all = [output.index, output.full].join('\n');
    expect(all).not.toMatch(/[A-Z]:[\\/]|\/Users\/|\/home\//);
    expect(all).not.toMatch(/docs\/(auto|plan|spec|historial)/);
    // El CLAUDE.md del repo, no; «Para IA» nombra el de la app del usuario, en su árbol (1.0-25).
    expect(all.replace('├─ CLAUDE.md  ← + @AGENTS.md', '')).not.toContain('CLAUDE.md');
    // Los números de tarea y de decisión del plan (R.11, M.34, G3.1, 1.0-18, PD-4, D-6).
    expect(all).not.toMatch(/\b(R|M)\.\d+\b|\bG\d+\.\d+\b|\b1\.0-\d+\b|\bPD-\d+\b|\bD-\d+\b/);
    // Ni el proceso del repo (las decisiones del usuario, con su fecha).
    expect(all).not.toMatch(/decidid[oa] por (el usuario|defecto)/i);
    // Correos: solo los de ejemplo.
    // (`tailwindcss@4.3.3` es un paquete con su versión, no un correo.)
    const emails = all.match(/[\w.+-]+@[a-z][\w-]*(\.[a-z][\w-]*)*\.[a-z]{2,}\b/gi) ?? [];
    const examples = /@(example|ejemplo|empresa|correo)\.com$/;
    expect(emails.filter((e) => !examples.test(e))).toEqual([]);
  });
});

@Component({ template: '<p>demo</p>', changeDetection: ChangeDetectionStrategy.OnPush })
class Empty {}

describe('«Copiar como Markdown» copia el mismo .md (1.0-18)', () => {
  let writeText: ReturnType<typeof vi.fn>;
  beforeEach(() => {
    writeText = vi.fn(() => Promise.resolve());
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        {
          provide: HighlighterService,
          useValue: { highlight: () => new Promise(() => undefined), peek: () => null },
        },
      ],
    });
  });
  afterEach(() => Reflect.deleteProperty(navigator, 'clipboard'));

  const find = (path: string): ContentEntry => CONTENT_ES.find((entry) => entry.path === path)!;

  async function copied(view: Type<unknown>, input: string, value: unknown): Promise<string> {
    const fixture = TestBed.createComponent(view);
    fixture.componentRef.setInput(input, value);
    await fixture.whenStable();
    (fixture.nativeElement as HTMLElement)
      .querySelector<HTMLButtonElement>('[data-slot="copy-markdown"]')!
      .click();
    await new Promise((resolve) => setTimeout(resolve));
    return writeText.mock.calls[0]?.[0] as string;
  }

  it('componente: Button', async () => {
    const entry = find('/docs/components/button');
    if (entry.kind !== 'component') throw new Error('Button no es un componente');
    // La demo y los controles no cambian el Markdown; se quitan para no pintarlos en la prueba.
    const page = { ...entry.page, demo: { ...entry.page.demo, component: Empty } };
    expect(await copied(DocPageV2View, 'page', { ...page, playground: undefined })).toBe(
      pageMarkdown({ ...entry, page: { ...page, playground: undefined } }),
    );
  });

  it('guía: Instalación', async () => {
    const entry = find('/docs/installation');
    expect(await copied(GuidePageView, 'page', entry.page)).toBe(pageMarkdown(entry));
  });

  it('Block: login-01', async () => {
    const entry = find('/docs/blocks/login-01');
    expect(await copied(BlockDoc, 'block', entry.page)).toBe(pageMarkdown(entry));
  });
});
