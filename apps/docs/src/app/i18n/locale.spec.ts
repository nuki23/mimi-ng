import type { Routes } from '@angular/router';
import {
  DEFAULT_LOCALE,
  SITE_LOCALES,
  localeFromUrl,
  localizedPath,
  pick,
  withLocales,
} from './locale';

describe('dos idiomas, estructura lista (D12, paso 1)', () => {
  it('hoy solo se publica el español; /en no existe todavía', () => {
    expect(SITE_LOCALES).toEqual(['es']);
    expect(DEFAULT_LOCALE).toBe('es');
    expect(localeFromUrl('/en/docs/components/button')).toBe('es');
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

  it('withLocales: sin inglés, las mismas rutas; con inglés, /en delante y el ** al final', () => {
    const routes: Routes = [{ path: '' }, { path: 'docs' }, { path: '**' }];
    expect(withLocales(routes)).toBe(routes);
    const both = withLocales(routes, ['es', 'en']);
    expect(both.map((r) => r.path)).toEqual(['en', '', 'docs', '**']);
    expect(both[0].children!.map((r) => r.path)).toEqual(['', 'docs']);
    expect(both[0].data).toEqual({ locale: 'en' });
  });

  it('pick: los textos del idioma, o los del español si faltan', () => {
    expect(pick({ es: 'Hola', en: 'Hello' }, 'en')).toBe('Hello');
    expect(pick({ es: 'Hola' }, 'en')).toBe('Hola');
  });
});
