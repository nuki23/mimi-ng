import {
  DEFAULT_LOCALE,
  SITE_LOCALES,
  baseHrefFor,
  localeFromUrl,
  localizedPath,
  pick,
  stripLocale,
} from './locale';

describe('dos idiomas (D12; el inglés, 1.0-22)', () => {
  it('se publican el español (sin prefijo) y el inglés (/en)', () => {
    expect(SITE_LOCALES).toEqual(['es', 'en']);
    expect(DEFAULT_LOCALE).toBe('es');
    expect(localeFromUrl('/en/docs/components/button')).toBe('en');
    expect(localeFromUrl('/en')).toBe('en');
    expect(localeFromUrl('/docs/components/button')).toBe('es');
    expect(localeFromUrl('/es', ['es'])).toBe('es');
  });

  it('solo con el español, /en/… sigue siendo español', () => {
    expect(localeFromUrl('/en/docs/components/button', ['es'])).toBe('es');
  });

  it('stripLocale quita el prefijo; localizedPath no lo duplica', () => {
    expect(stripLocale('/en/docs/x')).toBe('/docs/x');
    expect(stripLocale('/en')).toBe('/');
    expect(stripLocale('/english')).toBe('/english');
    expect(stripLocale('/docs/x')).toBe('/docs/x');
    expect(localizedPath('/en/docs/x', 'en')).toBe('/en/docs/x');
    expect(localizedPath('/en/docs/x', 'es')).toBe('/docs/x');
    expect(localizedPath('/en', 'es')).toBe('/');
  });

  it('con el inglés publicado, /en/… es inglés y el resto español', () => {
    const both = ['es', 'en'] as const;
    expect(localeFromUrl('/en/docs/installation#x', both)).toBe('en');
    expect(localeFromUrl('/docs/installation', both)).toBe('es');
    expect(localeFromUrl('/english', both)).toBe('es');
  });

  it('localizedPath pone el prefijo solo fuera del idioma por defecto', () => {
    expect(localizedPath('/docs/installation', 'es')).toBe('/docs/installation');
    expect(localizedPath('/docs/installation', 'en')).toBe('/en/docs/installation');
    expect(localizedPath('/', 'en')).toBe('/en');
  });

  it('baseHrefFor: las rutas de Angular van bajo /en/ en inglés (APP_BASE_HREF)', () => {
    expect(baseHrefFor('es')).toBe('/');
    expect(baseHrefFor('en')).toBe('/en/');
  });

  it('pick: los textos del idioma, o los del español si faltan', () => {
    expect(pick({ es: 'Hola', en: 'Hello' }, 'en')).toBe('Hello');
    expect(pick({ es: 'Hola' }, 'en')).toBe('Hola');
  });
});
