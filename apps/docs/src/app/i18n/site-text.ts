import { inject } from '@angular/core';
import { SITE_TEXT_EN } from './en/site';
import { SITE_TEXT_ES, type SiteText } from './es/site';
import { DEFAULT_LOCALE, SITE_LOCALE, type SiteLocale, pick } from './locale';

/**
 * Los textos de la plantilla de las páginas (D12): `es/site.ts` y `en/site.ts`, con la misma
 * forma. Fuera de `locale.ts` para que no viajen en `main`: solo los usan las páginas.
 */
export function siteText(locale: SiteLocale = DEFAULT_LOCALE): SiteText {
  return pick<SiteText>({ es: SITE_TEXT_ES, en: SITE_TEXT_EN }, locale);
}

/** Los textos de la plantilla en el idioma de la página (en un contexto de inyección). */
export function injectSiteText(): SiteText {
  return siteText(inject(SITE_LOCALE));
}
