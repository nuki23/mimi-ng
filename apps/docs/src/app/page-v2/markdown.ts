import { trimCode } from '../code/code-block';
import { COMPONENT_TOKENS, type TokenComponent } from '../code/component-tokens';
import { FORMS_KINDS, FORMS_LABELS, FORMS_SPECS, formsSnippet } from '../code/forms-snippets';
import { plainText } from '../doc-page/doc-text';
import {
  DOC_EXAMPLE_CATEGORIES,
  tokenTables,
  type DocExample,
  type DocPage,
} from '../doc-page/doc-page.types';
import { docTextsCode, docTextsSentence } from '../doc-page/doc-texts';
import type { GuideBlock, GuidePage } from '../guide-page/guide-page.types';
import { SITE_TEXT_ES, type SiteText } from '../i18n/es/site';

/**
 * El Markdown de cada página: lo copia «Copiar como Markdown» y es el `.md` que genera el build
 * con `llms.txt` (1.0-18). La página entera, desde su configuración: el código de los ejemplos,
 * la API, las variables CSS y la accesibilidad; lo que solo es visual (la demo, los controles de
 * «Uso») no entra. Las rutas internas de los enlaces se escriben con el dominio del sitio, para
 * que sirvan fuera de él. `t`: los textos de la plantilla en el idioma de la página.
 */
export const SITE_ORIGIN = 'https://ng.mimiworks.dev';

/** `[Textarea](/docs/components/textarea)` → enlace absoluto; el código queda igual. */
export function mdText(text: string): string {
  return text.replace(/\[([^\]]+)\]\((\/[^)\s]*)\)/g, `[$1](${SITE_ORIGIN}$2)`);
}

const fence = (code: string, lang: string) => ['```' + lang, trimCode(code), '```'].join('\n');
const cell = (text: string) => mdText(text).replace(/\|/g, '\\|').replace(/\n/g, ' ');
const mono = (text: string) => `\`${text}\``;
const bullets = (items: readonly string[]) => items.map((item) => `- ${mdText(item)}`).join('\n');

function table(columns: readonly string[], rows: readonly (readonly string[])[]): string {
  return [
    `| ${columns.map(cell).join(' | ')} |`,
    `| ${columns.map(() => '---').join(' | ')} |`,
    ...rows.map((row) => `| ${row.map(cell).join(' | ')} |`),
  ].join('\n');
}

/** Un ejemplo: su título, su frase y su código (o sus archivos). */
function exampleMarkdown(example: Omit<DocExample, 'more'>, level = '###'): string[] {
  const code = example.files?.length
    ? example.files.map((file) => `${mono(file.name)}\n\n${fence(file.code, 'ts')}`)
    : [fence(example.source, 'ts')];
  return [`${level} ${example.title}`, mdText(example.sentence), ...code];
}

function tokensTable(component: TokenComponent, t: SiteText): string {
  const c = t.columns;
  return table(
    [c.variable, c.default, c.inherits, c.description],
    COMPONENT_TOKENS[component].map((v) => [
      mono(v.name),
      mono(v.default),
      v.inherits ? mono(v.inherits) : '',
      v.description,
    ]),
  );
}

/** La página de un componente, entera, en el orden de la plantilla. */
export function docPageMarkdown(page: DocPage, t: SiteText = SITE_TEXT_ES): string {
  const c = t.columns;
  const parts = [`# ${page.name}`, mdText(page.lead)];

  parts.push(`## ${t.sections.usage}`, fence(page.usage.code, 'ts'));
  if (page.usage.note) parts.push(mdText(page.usage.note));
  if (page.usage.more) {
    const { summary, items, ordered } = page.usage.more;
    parts.push(
      `### ${summary}`,
      items.map((item, i) => `${ordered ? `${i + 1}.` : '-'} ${mdText(item)}`).join('\n'),
    );
  }
  parts.push(`## ${t.sections.installation}`, fence(`ng g mimi ${page.install}`, 'bash'));

  const examples: string[] = [];
  for (const category of DOC_EXAMPLE_CATEGORIES) {
    if (category === 'forms' && page.forms) {
      const spec = FORMS_SPECS[page.forms];
      examples.push(`### ${t.forms.title}`, mdText(t.forms.sentence));
      for (const kind of FORMS_KINDS) {
        examples.push(`**${FORMS_LABELS[kind]}**`, fence(formsSnippet(spec, kind), 'ts'));
      }
    }
    for (const example of page.examples[category] ?? []) {
      examples.push(...exampleMarkdown(example));
      if (example.more) examples.push(...exampleMarkdown(example.more, '####'));
    }
  }
  if (examples.length) parts.push(`## ${t.sections.examples}`, ...examples);

  const tables = tokenTables(page);
  if (tables.length) {
    parts.push(`## ${t.sections.customization}`, mdText(t.customization(page.name)));
    tables.forEach((component, i) => {
      if (i > 0) parts.push(mdText(t.tokensOf(component)));
      parts.push(tokensTable(component, t));
    });
  }

  const { api } = page;
  parts.push(
    `## ${t.sections.api}`,
    `### ${t.api.inputs}`,
    table(
      [c.input, c.type, c.default, c.description],
      api.inputs.map((row) => [mono(row.name), mono(row.type), row.default, row.description]),
    ),
  );
  if (api.dataAttributes?.length) {
    parts.push(`${t.dataAttributes}: ${api.dataAttributes.map(mono).join(', ')}.`);
  }
  if (api.outputs?.length) {
    parts.push(
      `### ${t.api.outputs}`,
      table(
        [c.output, c.type, c.description],
        api.outputs.map((row) => [mono(row.name), mono(row.type), row.description]),
      ),
    );
  }
  if (api.parts?.length) {
    parts.push(
      `### ${t.api.parts}`,
      table(
        [c.part, c.selector, c.purpose],
        api.parts.map((row) => [mono(row.name), mono(row.selector), row.description]),
      ),
    );
  }
  if (api.service?.length) {
    parts.push(
      `### ${t.api.service}`,
      table(
        [c.member, c.type, c.description],
        api.service.map((row) => [mono(row.name), mono(row.type), row.description]),
      ),
    );
  }
  if (page.texts?.length) {
    parts.push(
      `### ${t.api.texts}`,
      mdText(docTextsSentence(page.texts)),
      fence(docTextsCode(page.texts), 'ts'),
    );
  }

  parts.push(`## ${t.sections.accessibility}`, bullets(page.accessibility.points));
  if (page.accessibility.more?.length) {
    parts.push(`### ${t.accessibilityMore}`, bullets(page.accessibility.more));
  }
  if (page.related?.length) {
    parts.push(
      `## ${t.sections.related}`,
      page.related
        .map((r) => `- [${r.name}](${SITE_ORIGIN}${r.path}): ${plainText(r.text)}`)
        .join('\n'),
    );
  }
  parts.push(`${t.markdown.more}: ${SITE_ORIGIN}/docs/components/${page.install}`);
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
 * La página de un Block: qué es, instalación, uso, accesibilidad, componentes que usa, API y sus
 * archivos como los deja la CLI. El título es el nombre del menú con el id (D-4): «# Inicio de
 * sesión (login-01)».
 */
export function blockMarkdown(
  block: {
    name: string;
    /** El nombre del menú; sin él, el título es el id. */
    title?: string;
    description: string;
    usage?: { note: string; code: string };
    accessibility?: readonly string[];
    components: readonly string[];
    inputs: readonly BlockRow[];
    outputs: readonly BlockRow[];
    files?: readonly { name: string; code: string; lang: string }[];
  },
  t: SiteText = SITE_TEXT_ES,
): string {
  const c = t.columns;
  const rows = (list: readonly BlockRow[]) =>
    list.map((row) => [mono(row.name), mono(row.type), row.default, row.description]);
  const title =
    block.title && block.title !== block.name ? `${block.title} (${block.name})` : block.name;
  const lang = (l: string) => (l === 'angular-ts' || l === 'typescript' ? 'ts' : l);
  return (
    [
      `# ${title}`,
      mdText(block.description),
      `## ${t.sections.installation}`,
      fence(`ng g mimi ${block.name}`, 'bash'),
      ...(block.usage
        ? [`## ${t.sections.usage}`, mdText(block.usage.note), fence(block.usage.code, 'ts')]
        : []),
      ...(block.accessibility?.length
        ? [`## ${t.sections.accessibility}`, bullets(block.accessibility)]
        : []),
      `## ${t.sections.components}`,
      block.components.map((name) => `- ${name}`).join('\n'),
      `## ${t.sections.api}`,
      ...(block.inputs.length
        ? [
            `### ${t.api.inputs}`,
            table([c.input, c.type, c.default, c.description], rows(block.inputs)),
          ]
        : []),
      ...(block.outputs.length
        ? [
            `### ${t.api.outputs}`,
            table([c.output, c.type, c.default, c.description], rows(block.outputs)),
          ]
        : []),
      ...(block.files?.length
        ? [
            `## ${t.markdown.files}`,
            ...block.files.map(
              (file) => `${mono(file.name)}\n\n${fence(file.code, lang(file.lang))}`,
            ),
          ]
        : []),
      `${t.markdown.more}: ${SITE_ORIGIN}/docs/blocks/${block.name}`,
    ].join('\n\n') + '\n'
  );
}

function guideBlockMarkdown(block: GuideBlock, t: SiteText): string {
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
      return [`### ${block.summary}`, ...block.blocks.map((b) => guideBlockMarkdown(b, t))].join(
        '\n\n',
      );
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
      return t.markdown.live(block.label);
  }
}

/** El Markdown de una guía: entera (las guías son texto). */
export function guideMarkdown(page: GuidePage, t: SiteText = SITE_TEXT_ES): string {
  const parts = [
    `# ${page.name}`,
    mdText(page.lead),
    ...(page.intro ?? []).map((b) => guideBlockMarkdown(b, t)),
  ];
  for (const section of page.sections) {
    parts.push(`## ${section.step ? `${section.step}. ` : ''}${section.title}`);
    for (const block of section.blocks) parts.push(guideBlockMarkdown(block, t));
  }
  return parts.join('\n\n') + '\n';
}
