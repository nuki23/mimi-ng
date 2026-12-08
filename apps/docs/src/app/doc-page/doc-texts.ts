import type { DocTexts } from './doc-page.types';

/** La frase de «Textos»: «… `MIMI_A_TEXT_ES` y `MIMI_B_TEXT_ES` traen el español; …». */
export function docTextsSentence(texts: readonly DocTexts[]): string {
  const names = texts.map((t) => `\`${t.constant}\``);
  const list =
    names.length > 1 ? `${names.slice(0, -1).join(', ')} y ${names.at(-1)}` : (names[0] ?? '');
  const verb = names.length > 1 ? 'traen' : 'trae';
  return `Los textos propios están en inglés por defecto. ${list} ${verb} el español; lo que no definas sigue en inglés.`;
}

/** El código de «Textos»: los proveedores con las constantes en español. */
export function docTextsCode(texts: readonly DocTexts[]): string {
  if (!texts.length) return '';
  const [first] = texts;
  return [
    '// app.config.ts',
    ...texts.map(
      (t) => `import { ${t.constant}, ${t.provider} } from '@/components/ui/${t.path}';`,
    ),
    '',
    'export const appConfig: ApplicationConfig = {',
    '  providers: [',
    ...texts.map((t) => `    ${t.provider}(${t.constant}),${t.note ? ` // ${t.note}` : ''}`),
    `    // o solo algunos: ${first.provider}({ ...${first.constant}, … })`,
    '  ],',
    '};',
  ].join('\n');
}
