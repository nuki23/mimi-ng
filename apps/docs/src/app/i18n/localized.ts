import { inject } from '@angular/core';
import { SITE_LOCALE } from './locale';
import { type Translation, translate } from './translate';

/**
 * La configuración de una página en el idioma de la página (1.0-22): en inglés, con los textos de
 * su traducción (`button.page.en.ts`); en español, la de siempre, sin copiarla.
 */
export function injectLocalized<T>(es: T, en: Translation<T>): T {
  return inject(SITE_LOCALE) === 'en' ? translate(es, en) : es;
}
