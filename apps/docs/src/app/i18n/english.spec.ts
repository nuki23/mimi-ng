import { DOCUMENT } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { TOKEN_DESCRIPTIONS_EN } from '../code/component-tokens.en';
import { COMPONENT_TOKENS } from '../code/component-tokens';
import { componentTokens } from '../code/css-variables';
import { DOCS_NAV_EN, DOCS_NAV_ES } from '../layout/docs-nav';
import { CONTENT_EN } from '../llms/content';
import { NAV_TITLES_EN } from './en/nav';
import { SITE_LOCALE } from './locale';
import { HighlighterService } from '../code/highlighter.service';
import { ExampleCard } from '../page-v2/example-card';
import { FoldedCode } from '../page-v2/folded-code';
import { BADGE_PAGE } from '../pages/docs/components/badge/badge.page';
import { SiteLocaleService } from './site-locale.service';

const HIGHLIGHTER = {
  provide: HighlighterService,
  useValue: { highlight: () => new Promise(() => undefined), peek: () => null },
};
import { isProseValue } from './translate';

/** El inglés del marco del sitio (1.0-22): el menú, las variables CSS, `lang` y los hreflang. */
describe('el sitio en inglés (1.0-22)', () => {
  it('cada sección y cada página del menú que no es un componente tiene su título en inglés', () => {
    const missing = DOCS_NAV_ES.flatMap((section) => [
      section.title,
      ...section.items.filter((i) => !i.path.startsWith('/docs/components/')).map((i) => i.title),
    ]).filter((title) => !(title in NAV_TITLES_EN));
    expect(missing).toEqual([]);
    // Y el menú en inglés los usa, con las mismas rutas.
    expect(DOCS_NAV_EN[0].title).toBe('Get started');
    expect(DOCS_NAV_EN.flatMap((s) => s.items.map((i) => i.path))).toEqual(
      DOCS_NAV_ES.flatMap((s) => s.items.map((i) => i.path)),
    );
  });

  it('cada variable CSS tiene su descripción en inglés, y ninguna sobra', () => {
    const names = Object.values(COMPONENT_TOKENS).flatMap((list) => list.map((v) => v.name));
    expect(names.filter((name) => !TOKEN_DESCRIPTIONS_EN[name])).toEqual([]);
    expect(Object.keys(TOKEN_DESCRIPTIONS_EN).filter((name) => !names.includes(name))).toEqual([]);
    expect(componentTokens('en').button[0].description).toBe(
      TOKEN_DESCRIPTIONS_EN['--mimi-button-height'],
    );
    expect(componentTokens('es')).toBe(COMPONENT_TOKENS);
  });

  it('en inglés, ningún valor por defecto ni «hereda de» queda en español', () => {
    const spanish = Object.values(componentTokens('en'))
      .flat()
      .flatMap((v) => [v.default, v.inherits ?? ''])
      .filter(isProseValue);
    expect(spanish).toEqual([]);
  });

  // Revisión de accesibilidad de la tanda (I-2 y M-2): el código de un ejemplo se llama en el
  // idioma de la página y es una región (un `pre` con nombre y sin rol no se anuncia).
  for (const [locale, name] of [
    ['es', 'Código del ejemplo'],
    ['en', 'Example code'],
  ] as const) {
    it(`el código de un ejemplo: región «${name}» (${locale})`, async () => {
      TestBed.configureTestingModule({
        providers: [HIGHLIGHTER, { provide: SITE_LOCALE, useValue: locale }],
      });
      const fixture = TestBed.createComponent(FoldedCode);
      fixture.componentRef.setInput('code', 'const a = 1;');
      await fixture.whenStable();
      const pre = (fixture.nativeElement as HTMLElement).querySelector('pre')!;
      expect(pre.getAttribute('role')).toBe('region');
      expect(pre.getAttribute('aria-label')).toBe(name);
    });
  }

  // I-2: las demos siguen en español; en /en, su zona lo declara (WCAG 3.1.2).
  for (const [locale, lang] of [
    ['es', null],
    ['en', 'es'],
  ] as const) {
    it(`la demo de un ejemplo lleva lang=${lang} (${locale})`, async () => {
      TestBed.configureTestingModule({
        providers: [HIGHLIGHTER, { provide: SITE_LOCALE, useValue: locale }],
      });
      const fixture = TestBed.createComponent(ExampleCard);
      fixture.componentRef.setInput('example', BADGE_PAGE.demo);
      await fixture.whenStable();
      const el = fixture.nativeElement as HTMLElement;
      const demo = el.querySelector('[data-slot="example-demo"]');
      expect(demo, 'la demo en su propio contenedor').not.toBeNull();
      expect(demo!.getAttribute('lang')).toBe(lang);
      expect(demo!.children.length, 'la demo va dentro').toBeGreaterThan(0);
      // El botón de las opciones (de la plantilla) queda fuera: está en el idioma de la página.
      expect(el.querySelector('[data-slot="example-preview"]')!.hasAttribute('lang')).toBe(false);
    });
  }

  // Revisión del usuario (14/12/2026): en inglés, las fechas con el mes en letras y los
  // marcadores (`<name>`, `<project>`) en inglés. El código de los ejemplos no se mira: no cambia.
  it('en inglés, ninguna fecha DD/MM/AAAA ni marcador en español (<nombre>, <proyecto>…)', () => {
    const texts: string[] = [];
    const walk = (value: unknown, key = ''): void => {
      if (key === 'code' || key === 'files') return;
      if (typeof value === 'string') texts.push(value);
      else if (Array.isArray(value)) value.forEach((v) => walk(v));
      else if (value && typeof value === 'object')
        for (const [k, v] of Object.entries(value)) walk(v, k);
    };
    for (const entry of CONTENT_EN) walk(entry.page);
    const dates = texts.flatMap((t) => t.match(/\b\d{1,2}\/\d{1,2}\/\d{4}\b/g) ?? []);
    expect(dates.filter((d) => !/^0+\/0+\/0+$/.test(d))).toEqual([]);
    const placeholders = texts.flatMap(
      (t) =>
        t.match(
          /<(?:[^<>\s]*[áéíóúñ][^<>\s]*|nombre|proyecto|archivo|columna|ruta|carpeta|componente|valor|paquete|clave|texto|tema|ejemplo|tu-[a-z-]+)>/g,
        ) ?? [],
    );
    expect(placeholders).toEqual([]);
  });

  function start(locale: 'es' | 'en', url: string) {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([{ path: '**', children: [] }]),
        { provide: SITE_LOCALE, useValue: locale },
      ],
    });
    const document = TestBed.inject(DOCUMENT);
    TestBed.inject(SiteLocaleService).start();
    return { document, navigate: () => TestBed.inject(Router).navigateByUrl(url) };
  }

  it('pone <html lang> con el idioma de la página', () => {
    expect(start('en', '/').document.documentElement.lang).toBe('en');
    TestBed.resetTestingModule();
    expect(start('es', '/').document.documentElement.lang).toBe('es');
  });

  it('en cada navegación, los hreflang a la misma página en los dos idiomas y x-default', async () => {
    const { document, navigate } = start('en', '/docs/components/button');
    await navigate();
    const links = [...document.head.querySelectorAll('link[rel="alternate"][hreflang]')].map(
      (link) => [link.getAttribute('hreflang'), link.getAttribute('href')],
    );
    expect(links).toEqual([
      ['es', 'https://ng.mimiworks.dev/docs/components/button'],
      ['en', 'https://ng.mimiworks.dev/en/docs/components/button'],
      ['x-default', 'https://ng.mimiworks.dev/docs/components/button'],
    ]);
  });
});
