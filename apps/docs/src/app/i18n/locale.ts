import type { Routes } from '@angular/router';
import { SITE_TEXT_ES, type SiteText } from './es/site';

/**
 * Dos idiomas, estructura lista (D12, paso 1; 1.0-20): el sitio está en español y el inglés llega
 * en la 1.0-22. Las páginas con la plantilla nueva tienen sus textos en archivos propios por idioma
 * (`<página>.es.ts`), fuera del código de la página, y las rutas en inglés llevan el prefijo `/en`.
 *
 * Para activar el inglés (1.0-22): agregar `'en'` a `SITE_LOCALES`, escribir los `<página>.en.ts`
 * y activar English en el menú de idioma de la cabecera. Hasta entonces, `/en/…` no existe.
 */
export type SiteLocale = 'es' | 'en';

/** Los idiomas publicados. El primero es el de las rutas sin prefijo. */
export const SITE_LOCALES: readonly SiteLocale[] = ['es'];

export const DEFAULT_LOCALE: SiteLocale = 'es';

/** El idioma de una URL: `/en/…` es inglés si está publicado; el resto, el idioma por defecto. */
export function localeFromUrl(
  url: string,
  locales: readonly SiteLocale[] = SITE_LOCALES,
): SiteLocale {
  const first = url.split(/[?#]/)[0].split('/')[1];
  return first === 'en' && locales.includes('en') ? 'en' : DEFAULT_LOCALE;
}

/** La ruta de una página en un idioma: `/docs/x` → `/en/docs/x`. */
export function localizedPath(path: string, locale: SiteLocale): string {
  return locale === DEFAULT_LOCALE ? path : `/${locale}${path === '/' ? '' : path}`;
}

/**
 * Las rutas de la app con las de cada idioma publicado además del de por defecto, bajo su prefijo
 * (`/en/docs/…`). Con solo el español, devuelve las mismas rutas.
 */
export function withLocales(routes: Routes, locales: readonly SiteLocale[] = SITE_LOCALES): Routes {
  const prefixed = locales
    .filter((locale) => locale !== DEFAULT_LOCALE)
    .map((locale) => ({
      path: locale,
      data: { locale },
      children: routes.filter((route) => route.path !== '**'),
    }));
  if (!prefixed.length) return routes;
  const fallback = routes.filter((route) => route.path === '**');
  return [...prefixed, ...routes.filter((route) => route.path !== '**'), ...fallback];
}

/** Los textos de la plantilla en un idioma (hoy solo el español; 1.0-22 suma el inglés). */
export function siteText(locale: SiteLocale = DEFAULT_LOCALE): SiteText {
  return pick<SiteText>({ es: SITE_TEXT_ES }, locale);
}

/** Elige los textos del idioma; si faltan, los del idioma por defecto. */
export function pick<T>(
  texts: Partial<Record<SiteLocale, T>> & Record<'es', T>,
  locale: SiteLocale,
): T {
  return texts[locale] ?? texts.es;
}
