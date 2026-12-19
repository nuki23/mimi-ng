import { inject } from '@angular/core';
import { SITE_LOCALE, type SiteLocale } from '../../../../i18n/locale';
import { AI_TEXT_EN } from './ai-text.en';
import { AI_TEXT_ES, type AiText } from './ai-text.es';

export const AI_TEXT: Record<SiteLocale, AiText> = { es: AI_TEXT_ES, en: AI_TEXT_EN };

/** Las direcciones de la tabla de `llms.txt`, en el orden de `files.rows`: la última es la del otro idioma. */
export const AI_FILES: Record<SiteLocale, readonly string[]> = {
  es: ['/llms.txt', '/docs/components/button.md', '/llms-full.txt', '/en/llms.txt'],
  en: ['/en/llms.txt', '/en/docs/components/button.md', '/en/llms-full.txt', '/llms.txt'],
};

/** Los comandos aprobados por el usuario el 14/12/2026, en el orden de la página. */
export const AI_COMMANDS = ['use', 'component', 'page', 'theme', 'review'] as const;

export function injectAiText() {
  const locale = inject(SITE_LOCALE);
  return { locale, t: AI_TEXT[locale], files: AI_FILES[locale] };
}
