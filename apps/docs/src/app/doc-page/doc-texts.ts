import { SITE_TEXT_ES, type SiteText } from '../i18n/es/site';
import type { DocTexts } from './doc-page.types';

/** La frase de «Textos»: «… `MIMI_A_TEXT_ES` y `MIMI_B_TEXT_ES` traen el español; …». */
export function docTextsSentence(texts: readonly DocTexts[], t: SiteText = SITE_TEXT_ES): string {
  const names = texts.map((x) => `\`${x.constant}\``);
  const list =
    names.length > 1
      ? `${names.slice(0, -1).join(', ')} ${t.texts.and} ${names.at(-1)}`
      : (names[0] ?? '');
  return t.texts.sentence(list, names.length > 1);
}

/** El código de «Textos»: los proveedores con las constantes en español. */
export function docTextsCode(texts: readonly DocTexts[], t: SiteText = SITE_TEXT_ES): string {
  if (!texts.length) return '';
  const [first] = texts;
  return [
    '// app.config.ts',
    "import type { ApplicationConfig } from '@angular/core';",
    ...texts.map(
      (x) => `import { ${x.constant}, ${x.provider} } from '@/components/ui/${x.path}';`,
    ),
    '',
    'export const appConfig: ApplicationConfig = {',
    '  providers: [',
    ...texts.map((x) => `    ${x.provider}(${x.constant}),${x.note ? ` // ${x.note}` : ''}`),
    `    // ${t.texts.some}: ${first.provider}({ ...${first.constant}, … })`,
    '  ],',
    '};',
  ].join('\n');
}
