import { trimCode } from '../code/code-block';
import { plainText } from '../doc-page/doc-text';
import type { DocPage } from '../doc-page/doc-page.types';
import { docTextsCode, docTextsSentence } from '../doc-page/doc-texts';
import type { GuideBlock, GuidePage } from '../guide-page/guide-page.types';

/**
 * «Copiar como Markdown» de las páginas nuevas (1.0-20). Por ahora un resumen hecho desde la
 * configuración de la página; el `.md` completo de cada página es la 1.0-18. Las rutas internas
 * de los enlaces se escriben con el dominio del sitio, para que sirvan fuera de él.
 */
export const SITE_ORIGIN = 'https://ng.mimiworks.dev';

/** `[Textarea](/docs/components/textarea)` → enlace absoluto; el código queda igual. */
export function mdText(text: string): string {
  return text.replace(/\[([^\]]+)\]\((\/[^)\s]*)\)/g, `[$1](${SITE_ORIGIN}$2)`);
}

const fence = (code: string, lang: string) => ['```' + lang, trimCode(code), '```'].join('\n');
const cell = (text: string) => mdText(text).replace(/\|/g, '\\|').replace(/\n/g, ' ');

function table(columns: readonly string[], rows: readonly (readonly string[])[]): string {
  return [
    `| ${columns.map(cell).join(' | ')} |`,
    `| ${columns.map(() => '---').join(' | ')} |`,
    ...rows.map((row) => `| ${row.map(cell).join(' | ')} |`),
  ].join('\n');
}

/** El resumen de la página de un componente: qué es, instalación, uso, ejemplos y API. */
export function docPageMarkdown(page: DocPage): string {
  const examples = Object.values(page.examples)
    .flat()
    .map((example) => `- **${example.title}:** ${mdText(example.sentence)}`);
  const parts = [
    `# ${page.name}`,
    mdText(page.lead),
    '## Instalación',
    fence(`ng g mimi ${page.install}`, 'bash'),
    '## Uso',
    fence(page.usage.code, 'ts'),
    ...(page.usage.note ? [mdText(page.usage.note)] : []),
    ...(examples.length ? ['## Ejemplos', examples.join('\n')] : []),
    '## API',
    table(
      ['Entrada', 'Tipo', 'Por defecto', 'Para qué'],
      page.api.inputs.map((row) => [
        `\`${row.name}\``,
        `\`${row.type}\``,
        row.default,
        row.description,
      ]),
    ),
    ...(page.api.outputs?.length
      ? [
          table(
            ['Salida', 'Tipo', 'Para qué'],
            page.api.outputs.map((row) => [`\`${row.name}\``, `\`${row.type}\``, row.description]),
          ),
        ]
      : []),
    ...(page.texts?.length
      ? ['### Textos', mdText(docTextsSentence(page.texts)), fence(docTextsCode(page.texts), 'ts')]
      : []),
    '## Accesibilidad',
    page.accessibility.points.map((point) => `- ${mdText(point)}`).join('\n'),
    `Más en ${SITE_ORIGIN}/docs/components/${page.install}`,
  ];
  return parts.join('\n\n') + '\n';
}

/** Una fila de la API de un Block. */
interface BlockRow {
  name: string;
  type: string;
  default: string;
  description: string;
}

/**
 * El resumen de la página de un Block: qué es, instalación, uso, accesibilidad, componentes que
 * usa y API. El título es el nombre del menú con el id (D-4): «# Inicio de sesión (login-01)».
 */
export function blockMarkdown(block: {
  name: string;
  /** El nombre del menú; sin él, el título es el id. */
  title?: string;
  description: string;
  usage?: { note: string; code: string };
  accessibility?: readonly string[];
  components: readonly string[];
  inputs: readonly BlockRow[];
  outputs: readonly BlockRow[];
}): string {
  const rows = (list: readonly BlockRow[]) =>
    list.map((row) => [`\`${row.name}\``, `\`${row.type}\``, row.default, row.description]);
  const title =
    block.title && block.title !== block.name ? `${block.title} (${block.name})` : block.name;
  return (
    [
      `# ${title}`,
      block.description,
      '## Instalación',
      fence(`ng g mimi ${block.name}`, 'bash'),
      ...(block.usage ? ['## Uso', mdText(block.usage.note), fence(block.usage.code, 'ts')] : []),
      ...(block.accessibility?.length
        ? ['## Accesibilidad', block.accessibility.map((point) => `- ${mdText(point)}`).join('\n')]
        : []),
      '## Componentes que usa',
      block.components.map((name) => `- ${name}`).join('\n'),
      '## API',
      ...(block.inputs.length
        ? [table(['Entrada', 'Tipo', 'Por defecto', 'Descripción'], rows(block.inputs))]
        : []),
      ...(block.outputs.length
        ? [table(['Salida', 'Tipo', 'Por defecto', 'Descripción'], rows(block.outputs))]
        : []),
      `Más en ${SITE_ORIGIN}/docs/blocks/${block.name}`,
    ].join('\n\n') + '\n'
  );
}

function guideBlockMarkdown(block: GuideBlock): string {
  switch (block.kind) {
    case 'text':
      return mdText(block.text);
    case 'note':
      return `> ${mdText(block.text)}`;
    case 'list':
      return block.items
        .map((item, i) => `${block.ordered ? `${i + 1}.` : '-'} ${mdText(item)}`)
        .join('\n');
    case 'code':
      return fence(block.code, block.lang === 'angular-ts' ? 'ts' : block.lang);
    case 'table':
      return table(block.table.columns, block.table.rows);
    case 'subtitle':
      return `### ${block.title}`;
    case 'details':
      return [`### ${block.summary}`, ...block.blocks.map(guideBlockMarkdown)].join('\n\n');
    case 'cards':
      return block.cards
        .map(
          (card) =>
            `- ${card.path ? `[${card.title}](${SITE_ORIGIN}${card.path})` : `**${card.title}**`}: ${plainText(card.text)}`,
        )
        .join('\n');
    case 'steps':
      return block.steps.map((s, i) => `${i + 1}. **${s.title}:** ${mdText(s.text)}`).join('\n');
    case 'links':
      return block.links
        .map((l) => (l.path ? `[${l.label}](${SITE_ORIGIN}${l.path})` : l.label))
        .join(' · ');
    case 'live':
      return `_(${block.label}: interactivo, en el sitio.)_`;
  }
}

/** El Markdown de una guía: entera (las guías son texto). */
export function guideMarkdown(page: GuidePage): string {
  const parts = [
    `# ${page.name}`,
    mdText(page.lead),
    ...(page.intro ?? []).map(guideBlockMarkdown),
  ];
  for (const section of page.sections) {
    parts.push(`## ${section.step ? `${section.step}. ` : ''}${section.title}`);
    for (const block of section.blocks) parts.push(guideBlockMarkdown(block));
  }
  return parts.join('\n\n') + '\n';
}
