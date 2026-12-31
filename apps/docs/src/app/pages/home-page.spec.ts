import type { Type } from '@angular/core';
import { DeferBlockBehavior, DeferBlockState, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { COMPONENTS_STYLES_WAIT_MS } from '../core/components-styles';
import { BLOCK_THUMBS } from '../doc-page/block-thumbs';
import { SITE_LOCALE, type SiteLocale } from '../i18n/locale';
import { DOCS_NAV } from '../layout/docs-nav';
import { SITE } from '../site';
import { HomePage } from './home-page';
import { HomeSections } from './home/home-sections';
import { HOME_COUNTS } from './home/home-text';
import { CHANGELOG_URL, SECTIONS_TEXT, THEME_VALUES } from './home/sections-text';

/** Las pruebas corren en Node: los archivos se leen con fs (como en commands.spec.ts). */
declare const process: { cwd(): string; getBuiltinModule(id: string): unknown };
const fs = process.getBuiltinModule('node:fs') as {
  readFileSync(path: string, encoding: 'utf8'): string;
  existsSync(path: string): boolean;
};
const ui = `${process.cwd()}/packages/ui-core/src/lib`;

const LOCALES: readonly SiteLocale[] = ['es', 'en'];
const text = (node: Element | null | undefined) =>
  node?.textContent?.replace(/\s+/g, ' ').trim() ?? '';

/** Los componentes, con los bloques diferidos en espera (cada prueba pinta los suyos). */
async function setup<T>(component: Type<T>, locale: SiteLocale = 'es') {
  TestBed.configureTestingModule({
    deferBlockBehavior: DeferBlockBehavior.Manual,
    providers: [
      provideRouter([]),
      { provide: SITE_LOCALE, useValue: locale },
      { provide: COMPONENTS_STYLES_WAIT_MS, useValue: 0 },
    ],
  });
  const fixture = TestBed.createComponent(component);
  await fixture.whenStable();
  return { fixture, el: fixture.nativeElement as HTMLElement };
}

describe('HomePage: el primer bloque', () => {
  it('el título en dos líneas, un solo h1 y la versión de la CLI', async () => {
    const { el } = await setup(HomePage);
    expect(el.querySelectorAll('h1').length).toBe(1);
    expect(Array.from(el.querySelectorAll('h1 > span')).map(text)).toEqual([
      'Los componentes son tuyos.',
      'Las actualizaciones también.',
    ]);
    const version = el.querySelector<HTMLAnchorElement>('[data-section="hero"] a')!;
    expect(text(version)).toBe(`@mimi-ng/cli ${SITE.version}: versiones y cambios`);
    expect(version.getAttribute('href')).toBe(CHANGELOG_URL);
  });

  it('«Empezar» va a Instalación y el segundo botón, a los componentes', async () => {
    const { el } = await setup(HomePage);
    const links = Array.from(el.querySelectorAll('a[mimiBtn]'));
    expect(links.map((a) => [text(a), a.getAttribute('href')])).toEqual([
      ['Empezar', '/docs/installation'],
      ['Ver los componentes', '/docs/components'],
    ]);
  });

  it('en inglés', async () => {
    const { el } = await setup(HomePage, 'en');
    expect(text(el.querySelector('h1'))).toBe('The components are yours.So are the updates.');
  });

  it('al abrir no pinta ni la app de ejemplo ni las secciones: van después del título', async () => {
    const { fixture, el } = await setup(HomePage);
    expect(el.querySelector('app-home-demo')).toBeNull();
    expect(el.querySelector('app-home-sections')).toBeNull();
    const blocks = await fixture.getDeferBlocks();
    expect(blocks.length).toBe(2);
    await blocks[1].render(DeferBlockState.Complete);
    expect(el.querySelector('app-home-sections h2')).not.toBeNull();
  });

  it('el primer bloque no importa @lucide/angular: salen 312 kB antes del título', () => {
    const dir = `${process.cwd()}/apps/docs/src/app`;
    for (const file of [
      'pages/home-page.ts',
      'pages/home/home-icon.ts',
      'pages/home/home-parts.ts',
      'pages/home/home-sections.ts',
      'pages/home/live/home-demo.ts',
      'code/copy-button.ts',
    ]) {
      expect(fs.readFileSync(`${dir}/${file}`, 'utf8'), file).not.toMatch(/from '@lucide/);
    }
  });
});

describe('los números y los datos de la portada', () => {
  it('los componentes y los Blocks que cuenta son los del menú', () => {
    const ready = (kind: string) =>
      DOCS_NAV.filter((s) => s.kind === kind)
        .flatMap((s) => s.items)
        .filter((i) => i.status === 'ready').length;
    expect(HOME_COUNTS).toEqual({ components: ready('components'), blocks: ready('blocks') });
  });

  it('los valores del tema son los de theme-base.css', () => {
    const css = fs.readFileSync(`${ui}/theme/theme-base.css`, 'utf8');
    const value = (name: string): string => {
      const found = new RegExp(`--mimi-${name}: ([^;]+);`).exec(css)![1];
      const ref = /^var\(--mimi-([\w-]+)\)$/.exec(found);
      return ref ? value(ref[1]) : found;
    };
    expect(value('primary')).toBe(THEME_VALUES.primary);
    expect(value('background')).toBe(THEME_VALUES.background);
    expect(value('border')).toBe(THEME_VALUES.border);
    expect(value('radius')).toBe(THEME_VALUES.radius);
    expect(value('border-width')).toBe(THEME_VALUES.borderWidth);
    // «…y unas 490 variables más»: las que define el archivo, menos las seis que se ven.
    const names = new Set(Array.from(css.matchAll(/^\s+(--mimi-[\w-]+):/gm), (m) => m[1]));
    expect(Math.abs(names.size - 6 - 490)).toBeLessThanOrEqual(20);
  });

  it('el ejemplo de código importa componentes que existen', () => {
    for (const locale of LOCALES) {
      const code = SECTIONS_TEXT[locale].start.code
        .map((line) => line.map((part) => (typeof part === 'string' ? part : part[1])).join(''))
        .join('\n');
      const imports = Array.from(
        code.matchAll(/import \{ (\w+) \} from '@\/components\/ui\/([\w-]+)';/g),
      );
      expect(imports.map((m) => m[1])).toEqual(['MimiButton', 'MimiFormField', 'MimiInput']);
      for (const [, name, dir] of imports) {
        const source = fs.readFileSync(`${ui}/components/${dir}/${dir}.ts`, 'utf8');
        expect(source).toContain(`export class ${name}`);
      }
    }
  });

  it('el ejemplo de la terminal dice lo que dice la CLI', () => {
    const cli = fs.readFileSync(`${process.cwd()}/packages/cli/src/utils/write-files.ts`, 'utf8');
    expect(cli).toContain('`${item} actualizado de ${from');
    expect(cli).toContain('${label} no se actualizó a ${version} porque modificaste');
  });
});

describe('HomeSections', () => {
  const SECTIONS = [
    ['start', 'Así de simple'],
    ['learn', 'Pruébala hoy, úsala mañana'],
    ['how', 'El código es tuyo. Las mejoras también llegan.'],
    ['themes', 'Tu sistema de diseño'],
    ['a11y', 'Accesible desde el inicio'],
    ['practices', 'Hecho para que tu app quede bien'],
    ['developers', 'Hecho para el Angular de hoy'],
    ['ai', 'La IA usa Mimi sin equivocarse'],
    ['blocks', 'Pantallas completas'],
    ['closing', 'Empieza en un minuto'],
  ];

  it('las diez secciones del diseño, en su orden, cada una con su h2', async () => {
    const { el } = await setup(HomeSections);
    const found = Array.from(el.querySelectorAll('[data-section]')).map((section) => [
      section.getAttribute('data-section'),
      Array.from(section.querySelectorAll('h2'))
        .map((h2) => {
          const lines = Array.from(h2.querySelectorAll('span')).map(text);
          return lines.length ? lines.join(' ') : text(h2);
        })
        .join('|'),
    ]);
    expect(found).toEqual(SECTIONS);
    expect(el.querySelector('h1')).toBeNull();
    expect(el.querySelector('footer')).not.toBeNull();
  });

  it.each(LOCALES)('cada enlace lleva a una página que existe (%s)', async (locale) => {
    const { el } = await setup(HomeSections, locale);
    const ready = DOCS_NAV.flatMap((s) => s.items)
      .filter((i) => i.status === 'ready')
      .map((i) => i.path);
    // El editor de temas tiene su ruta, pero no va en el menú.
    const outside = [SITE.githubUrl, CHANGELOG_URL, '/docs/theme/editor'];
    const hrefs = Array.from(el.querySelectorAll('a')).map((a) => a.getAttribute('href'));
    expect(hrefs.length).toBeGreaterThan(12);
    // «Para IA», en su sección y en el pie (1.0-25).
    expect(hrefs.filter((href) => href === '/docs/ai').length).toBe(2);
    for (const href of hrefs) expect([...ready, ...outside]).toContain(href);
  });

  it('con IA: llms.txt y mimi.json (IA.1), «Disponible»; las otras tres, «Pronto»', async () => {
    const { el } = await setup(HomeSections);
    const cards = Array.from(el.querySelectorAll('[data-section="ai"] [mimiCard]'));
    expect(
      cards.map((c) => [text(c.querySelector('p')), text(c.querySelector('[mimiBadge]'))]),
    ).toEqual([
      ['llms.txt · mimi.json', 'Disponible'],
      ['npm run mimi:check', 'Pronto'],
      ['/mimi:theme "colores del mar"', 'Pronto'],
      ['ng g mimi-ai', 'Pronto'],
    ]);
  });

  it('lo que todavía no existe va deshabilitado y con «Pronto», sin enlace', async () => {
    const { el } = await setup(HomeSections);
    for (const id of ['learn', 'practices']) {
      const section = el.querySelector(`[data-section="${id}"]`)!;
      const buttons = Array.from(section.querySelectorAll<HTMLButtonElement>('button[mimiBtn]'));
      expect(buttons.length).toBe(id === 'learn' ? 2 : 1);
      for (const button of buttons) {
        expect(button.disabled).toBe(true);
        expect(text(button.parentElement)).toContain('Pronto');
      }
      expect(section.querySelector('a')).toBeNull();
    }
  });

  it('cada Block lleva su miniatura, la de la lista de Blocks, y ninguna se repite', async () => {
    const { fixture, el } = await setup(HomeSections);
    const cards = Array.from(el.querySelectorAll('[data-section="blocks"] li a'));
    // Hasta llegar a la sección, el hueco del mismo tamaño y sin el dibujo.
    expect(cards.every((card) => !card.querySelector('app-home-block-thumb'))).toBe(true);
    for (const block of await fixture.getDeferBlocks())
      await block.render(DeferBlockState.Complete);

    const drawings = cards.map((card) => {
      const id = card.getAttribute('href')!.split('/').pop()!;
      const svg = card.querySelector('[aria-hidden="true"] svg')!;
      expect(svg.getAttribute('viewBox')).toBe('0 0 320 200');
      expect(svg.querySelectorAll('rect').length, id).toBe(BLOCK_THUMBS[id].shapes.length);
      return svg.innerHTML;
    });
    expect(drawings.length).toBe(4);
    expect(new Set(drawings).size).toBe(4);
  });

  it('los ejemplos con componentes, al llegar a ellos: el tema, el Select y las prácticas', async () => {
    const { fixture, el } = await setup(HomeSections);
    const blocks = await fixture.getDeferBlocks();
    // Los tres de componentes y las cuatro miniaturas de los Blocks.
    expect(blocks.length).toBe(7);
    for (const block of blocks) await block.render(DeferBlockState.Complete);

    const theme = el.querySelector('app-theme-card')!;
    const name = theme.querySelector<HTMLInputElement>('input')!;
    expect(name.labels?.[0]?.textContent?.trim()).toBe('Nombre');
    name.value = 'Otra persona';
    name.dispatchEvent(new Event('input', { bubbles: true }));
    await fixture.whenStable();
    Array.from(theme.querySelectorAll('button'))
      .find((b) => text(b) === 'Cancelar')!
      .click();
    await fixture.whenStable();
    expect(name.value).toBe('Ana Gómez');

    const keyboard = el.querySelector('app-keyboard-card')!;
    expect(text(keyboard.querySelector('[role="combobox"]'))).toContain('Colombia');
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown' }));
    await fixture.whenStable();
    expect(text(keyboard.querySelector('kbd[data-state="active"]'))).toBe('↓');
    document.dispatchEvent(new KeyboardEvent('keyup', { key: 'ArrowDown' }));
    await fixture.whenStable();
    expect(keyboard.querySelector('kbd[data-state="active"]')).toBeNull();

    // Los dibujos de las prácticas no se pueden usar; el texto dice si está bien o mal.
    const practices = Array.from(el.querySelectorAll('app-practices-cards li'));
    expect(practices.every((li) => li.querySelector('[inert]'))).toBe(true);
    expect(practices.map((li) => text(li.querySelector('p')))).toEqual([
      '✓Bien: Un botón principal por vista',
      '✕Mal: Dos que compiten',
      '✓Bien: En el teléfono, hoja inferior',
      '✕Mal: Una ventana encima de otra',
    ]);
  });
});
