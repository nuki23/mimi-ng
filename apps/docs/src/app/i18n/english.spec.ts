import { DOCUMENT } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { TOKEN_DESCRIPTIONS_EN } from '../code/component-tokens.en';
import { COMPONENT_TOKENS } from '../code/component-tokens';
import { componentTokens } from '../code/css-variables';
import { DOCS_NAV_EN, DOCS_NAV_ES } from '../layout/docs-nav';
import { NAV_TITLES_EN } from './en/nav';
import { SITE_LOCALE } from './locale';
import { SiteLocaleService } from './site-locale.service';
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
