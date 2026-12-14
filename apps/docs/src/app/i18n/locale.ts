import { DOCUMENT, InjectionToken, inject } from '@angular/core';

/**
 * Dos idiomas (D12; 1.0-20 la estructura, 1.0-22 el inglés): español en las rutas sin prefijo e
 * inglés bajo `/en`. Las páginas tienen sus textos fuera del código (`<página>.es.ts` o la
 * configuración `*.page.ts`, y su traducción `*.en.ts`; ver `translate.ts`).
 *
 * El idioma se fija al cargar la página (`SITE_LOCALE`, desde la URL): cambiar de idioma recarga
 * la página (`switchLocale`), así que nada tiene que reaccionar al cambio (los textos de los
 * componentes, `<html lang>`, los proveedores de mensajes). Este archivo va en `main`: sin textos.
 */
export type SiteLocale = 'es' | 'en';

/** Los idiomas publicados. El primero es el de las rutas sin prefijo. */
export const SITE_LOCALES: readonly SiteLocale[] = ['es', 'en'];

export const DEFAULT_LOCALE: SiteLocale = 'es';

/** Los idiomas del selector, cada uno con su nombre en ese idioma. */
export const LANGUAGES: readonly { locale: SiteLocale; name: string }[] = [
  { locale: 'es', name: 'Español' },
  { locale: 'en', name: 'English' },
];

/** Clave de localStorage del idioma elegido. El script de index.html usa la misma. */
export const LOCALE_STORAGE_KEY = 'mimi-docs-locale';

/** El idioma de una URL: `/en/…` es inglés si está publicado; el resto, el idioma por defecto. */
export function localeFromUrl(
  url: string,
  locales: readonly SiteLocale[] = SITE_LOCALES,
): SiteLocale {
  const first = url.split(/[?#]/)[0].split('/')[1];
  return first === 'en' && locales.includes('en') ? 'en' : DEFAULT_LOCALE;
}

/** La ruta sin el prefijo del idioma: `/en/docs/x` → `/docs/x`, `/en` → `/`. */
export function stripLocale(path: string): string {
  return path === '/en' ||
    path.startsWith('/en/') ||
    path.startsWith('/en?') ||
    path.startsWith('/en#')
    ? path.slice(3) || '/'
    : path;
}

/** La ruta de una página en un idioma: `/docs/x` → `/en/docs/x`. */
export function localizedPath(path: string, locale: SiteLocale): string {
  const bare = stripLocale(path);
  if (locale === DEFAULT_LOCALE) return bare;
  return `/${locale}${bare === '/' ? '' : bare.startsWith('/') ? bare : `/${bare}`}`;
}

/**
 * El idioma de esta carga de la página, para los datos que se arman al cargar un módulo (el menú,
 * los títulos de las rutas). Fuera del navegador (pruebas, el script de `llms.txt`), el español.
 */
export function bootLocale(): SiteLocale {
  return localeFromUrl(globalThis.location?.pathname ?? '/');
}

/** Un texto en el idioma de esta carga: `byLocale('Tema · Mimi', 'Theme · Mimi')`. */
export function byLocale<T>(es: T, en: T): T {
  return bootLocale() === 'en' ? en : es;
}

/** El idioma de la página, fijo mientras dure (se lee de la URL al arrancar). */
export const SITE_LOCALE = new InjectionToken<SiteLocale>('SITE_LOCALE', {
  providedIn: 'root',
  factory: () => localeFromUrl(inject(DOCUMENT).location?.pathname ?? '/'),
});

/**
 * Cambia de idioma: lo guarda (el script de index.html lo usa en la próxima visita) y abre la
 * misma página en el otro idioma, recargando.
 */
export function switchLocale(document: Document, locale: SiteLocale): void {
  const { pathname, search, hash } = document.location;
  try {
    document.defaultView?.localStorage.setItem(LOCALE_STORAGE_KEY, locale);
  } catch {
    // Sin localStorage: el idioma lo da la URL.
  }
  document.location.assign(localizedPath(pathname, locale) + search + hash);
}

/**
 * La base de las rutas de Angular en un idioma (`APP_BASE_HREF`): `/en/` en inglés. Así el router
 * ve las mismas rutas en los dos idiomas (`/docs/x`) y los `routerLink` escriben `/en/docs/x`.
 * Los archivos (los chunks, el favicon) siguen bajo el `<base href="/">` de index.html.
 */
export function baseHrefFor(locale: SiteLocale): string {
  return locale === DEFAULT_LOCALE ? '/' : `/${locale}/`;
}

/** Elige los textos del idioma; si faltan, los del idioma por defecto. */
export function pick<T>(
  texts: Partial<Record<SiteLocale, T>> & Record<'es', T>,
  locale: SiteLocale,
): T {
  return texts[locale] ?? texts.es;
}
