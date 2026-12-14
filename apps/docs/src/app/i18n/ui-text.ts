import { inject } from '@angular/core';
import { SITE_LOCALE } from './locale';

/**
 * Las pocas palabras de las piezas que se usan en todo el sitio (copiar, código), en los dos
 * idiomas. Aparte de `site.ts` para que esas piezas no carguen todos los textos de la plantilla.
 */
export interface UiText {
  readonly copy: string;
  readonly copied: string;
  readonly copyCode: string;
  readonly code: string;
}

const UI_TEXT: Readonly<Record<'es' | 'en', UiText>> = {
  es: { copy: 'Copiar', copied: 'Copiado', copyCode: 'Copiar código', code: 'Código' },
  en: { copy: 'Copy', copied: 'Copied', copyCode: 'Copy code', code: 'Code' },
};

/** Las palabras en el idioma de la página (en un contexto de inyección). */
export function injectUiText(): UiText {
  return UI_TEXT[inject(SITE_LOCALE)];
}
