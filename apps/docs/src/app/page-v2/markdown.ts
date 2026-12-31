import { trimCode } from '../code/code-block';
import type { TokenComponent } from '../code/component-tokens';
import { componentTokens } from '../code/css-variables';
import { FORMS_KINDS, FORMS_SPECS, formsSnippet } from '../code/forms-snippets';
import { copyable } from '../doc-page/copyable';
import { plainText } from '../doc-page/doc-text';
import {
  DOC_EXAMPLE_CATEGORIES,
  tokenTables,
  type DocExample,
  type DocPage,
} from '../doc-page/doc-page.types';
import { docTextsCode, docTextsSentence } from '../doc-page/doc-texts';
import { hasPieceGuide, type PieceGuide, pieceName, piecesOf } from '../doc-page/piece-guide';
import type { GuideBlock, GuidePage } from '../guide-page/guide-page.types';
import { SITE_TEXT_ES, type SiteText } from '../i18n/es/site';
import { DOCS_NAV_EN, DOCS_NAV_ES } from '../layout/docs-nav';

/**
 * El Markdown de cada página: lo copia «Copiar como Markdown» y es el `.md` que genera el build
 * con `llms.txt` (1.0-18). La página entera, desde su configuración: el código de los ejemplos,
 * la API, las variables CSS y la accesibilidad; lo que solo es visual (la demo, los controles de
 * «Uso») no entra. Las rutas internas de los enlaces se escriben con el dominio del sitio (y el
 * prefijo del idioma: `t.markdown.base`), para que sirvan fuera de él. `t`: los textos de la
 * plantilla en el idioma de la página.
 */
export const SITE_ORIGIN = 'https://ng.mimiworks.dev';

/** `[Textarea](/docs/components/textarea)` → enlace absoluto; el código queda igual. */
export function mdText(text: string, base = SITE_ORIGIN): string {
  return text.replace(/\[([^\]]+)\]\((\/[^)\s]*)\)/g, `[$1](${base}$2)`);
}

const fence = (code: string, lang: string) => ['```' + lang, trimCode(code), '```'].join('\n');
const mono = (text: string) => `\`${text}\``;

/** Las piezas que arman los enlaces con la dirección del idioma de la página. */
function writer(t: SiteText) {
  const base = t.markdown.base;
  const md = (text: string) => mdText(text, base);
  const cell = (text: string) => md(text).replace(/\|/g, '\\|').replace(/\n/g, ' ');
  return {
    base,
    md,
    bullets: (items: readonly string[]) => items.map((item) => `- ${md(item)}`).join('\n'),
    table: (columns: readonly string[], rows: readonly (readonly string[])[]) =>
      [
        `| ${columns.map(cell).join(' | ')} |`,
        `| ${columns.map(() => '---').join(' | ')} |`,
        ...rows.map((row) => `| ${row.map(cell).join(' | ')} |`),
      ].join('\n'),
  };
}

/** Un ejemplo: su título, su frase y su código (o sus archivos). */
function exampleMarkdown(
  example: Omit<DocExample, 'more'>,
  md: (text: string) => string,
  level = '###',
): string[] {
  const code = example.files?.length
    ? example.files.map((file) => `${mono(file.name)}\n\n${fence(file.code, 'ts')}`)
    : [fence(example.source, 'ts')];
  return [`${level} ${example.title}`, md(example.sentence), ...code];
}

/**
 * Los cuatro campos para elegir bien una pieza (IA.1), como en `llms.txt` y en el manifiesto. Cada
 * «cuándo no» enlaza a la pieza que conviene.
 */
function pieceGuideMarkdown(guide: PieceGuide, t: SiteText): string[] {
  const { base, md, bullets } = writer(t);
  const m = t.markdown;
  const pieces = piecesOf(t.lang === 'en' ? DOCS_NAV_EN : DOCS_NAV_ES);
  const link = (id: string) => {
    const item = pieces.get(id);
    return item ? `[${pieceName(item)}](${base}${item.path})` : id;
  };
  return [
    `**${m.purpose}:** ${md(guide.purpose)}.`,
    `## ${m.whenToUse}`,
    bullets(guide.whenToUse),
    `## ${m.whenNotToUse}`,
    guide.whenNotToUse
      .map(({ when, use }) => `- ${md(when)}: ${use.map(link).join(', ')}`)
      .join('\n'),
    `**${m.keywords}:** ${guide.keywords.join(', ')}`,
  ];
}

/** La página de un componente, entera, en el orden de la plantilla. */
export function docPageMarkdown(page: DocPage, t: SiteText = SITE_TEXT_ES): string {
  const { base, md, bullets, table } = writer(t);
  const c = t.columns;
  const parts = [`# ${page.name}`, md(page.lead), ...pieceGuideMarkdown(page, t)];

  parts.push(`## ${t.sections.usage}`, fence(copyable(page.usage.code), 'ts'));
  if (page.usage.note) parts.push(md(page.usage.note));
  if (page.usage.more) {
    const { summary, items, ordered } = page.usage.more;
    parts.push(
      `### ${summary}`,
      items.map((item, i) => `${ordered ? `${i + 1}.` : '-'} ${md(item)}`).join('\n'),
    );
  }
  parts.push(`## ${t.sections.installation}`, fence(`ng g mimi ${page.install}`, 'bash'));

  const examples: string[] = [];
  for (const category of DOC_EXAMPLE_CATEGORIES) {
    if (category === 'forms' && page.forms) {
      const spec = FORMS_SPECS[page.forms];
      examples.push(`### ${t.forms.title}`, md(t.forms.sentence));
      for (const kind of FORMS_KINDS) {
        examples.push(`**${t.forms.labels[kind]}**`, fence(formsSnippet(spec, kind), 'ts'));
      }
    }
    for (const example of page.examples[category] ?? []) {
      examples.push(...exampleMarkdown(example, md));
      if (example.more) examples.push(...exampleMarkdown(example.more, md, '####'));
    }
  }
  if (examples.length) parts.push(`## ${t.sections.examples}`, ...examples);

  const tables = tokenTables(page);
  if (tables.length) {
    const tokens = componentTokens(t.lang === 'en' ? 'en' : 'es');
    parts.push(`## ${t.sections.customization}`, md(t.customization(page.name)));
    tables.forEach((component: TokenComponent, i) => {
      if (i > 0) parts.push(md(t.tokensOf(component)));
      parts.push(
        table(
          [c.variable, c.default, c.inherits, c.description],
          tokens[component].map((v) => [
            mono(v.name),
            mono(v.default),
            v.inherits ? mono(v.inherits) : '',
            v.preset ? v.description : `${v.description} ${t.tokens.cssOnly}`,
          ]),
        ),
      );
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
      md(docTextsSentence(page.texts, t)),
      fence(docTextsCode(page.texts, t), 'ts'),
    );
  }

  parts.push(`## ${t.sections.accessibility}`, bullets(page.accessibility.points));
  if (page.accessibility.more?.length) {
    parts.push(`### ${t.accessibilityMore}`, bullets(page.accessibility.more));
  }
  if (page.related?.length) {
    parts.push(
      `## ${t.sections.related}`,
      page.related.map((r) => `- [${r.name}](${base}${r.path}): ${plainText(r.text)}`).join('\n'),
    );
  }
  parts.push(`${t.markdown.more}: ${base}/docs/components/${page.install}`);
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
    /** Solo los que son una página: la línea que va en `app.routes.ts`. */
    routeLine?: string;
    usage?: { note: string; code: string };
    accessibility?: readonly string[];
    components: readonly string[];
    inputs: readonly BlockRow[];
    outputs: readonly BlockRow[];
    files?: readonly { name: string; code: string; lang: string }[];
  } & Partial<PieceGuide>,
  t: SiteText = SITE_TEXT_ES,
): string {
  const { base, md, bullets, table } = writer(t);
  const c = t.columns;
  const rows = (list: readonly BlockRow[]) =>
    list.map((row) => [mono(row.name), mono(row.type), row.default, row.description]);
  const title =
    block.title && block.title !== block.name ? `${block.title} (${block.name})` : block.name;
  const lang = (l: string) => (l === 'angular-ts' || l === 'typescript' ? 'ts' : l);
  return (
    [
      `# ${title}`,
      md(block.description),
      ...(hasPieceGuide(block) ? pieceGuideMarkdown(block, t) : []),
      `## ${t.sections.installation}`,
      fence(`ng g mimi ${block.name}`, 'bash'),
      // Una página: la línea para tus rutas, como en el sitio.
      ...(block.routeLine
        ? [
            fence(
              copyable(
                `// app.routes.ts\nexport const routes: Routes = [\n  ${block.routeLine}\n];`,
              ),
              'ts',
            ),
          ]
        : []),
      ...(block.usage
        ? [`## ${t.sections.usage}`, md(block.usage.note), fence(copyable(block.usage.code), 'ts')]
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
      `${t.markdown.more}: ${base}/docs/blocks/${block.name}`,
    ].join('\n\n') + '\n'
  );
}

function guideBlockMarkdown(block: GuideBlock, t: SiteText): string {
  const { base, md, table } = writer(t);
  switch (block.kind) {
    case 'text':
      return md(block.text);
    case 'note':
      return `> ${md(block.text)}`;
    case 'list':
      return block.items
        .map((item, i) => `${block.ordered ? `${i + 1}.` : '-'} ${md(item)}`)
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
            `- ${card.path ? `[${card.title}](${base}${card.path})` : `**${card.title}**`}: ${plainText(card.text)}`,
        )
        .join('\n');
    case 'catalog':
      return block.items
        .map(
          (i) => `- [${i.title}](${base}${i.path})${block.wide ? ` (\`${i.id}\`)` : ''}: ${i.text}`,
        )
        .join('\n');
    case 'steps':
      return block.steps.map((s, i) => `${i + 1}. **${s.title}:** ${md(s.text)}`).join('\n');
    case 'links':
      return block.links
        .map((l) => (l.path ? `[${l.label}](${base}${l.path})` : l.label))
        .join(' · ');
    case 'live':
      return (
        block.markdown?.map((b) => guideBlockMarkdown(b, t)).join('\n\n') ??
        t.markdown.live(block.label)
      );
    case 'example':
      return block.tabs.map((tab) => `**${tab.name}**\n\n${fence(tab.code, 'ts')}`).join('\n\n');
  }
}

/** El Markdown de una guía: entera (las guías son texto). */
export function guideMarkdown(page: GuidePage, t: SiteText = SITE_TEXT_ES): string {
  const parts = [
    `# ${page.name}`,
    mdText(page.lead, t.markdown.base),
    ...(page.intro ?? []).map((b) => guideBlockMarkdown(b, t)),
  ];
  for (const section of page.sections) {
    const status = section.status ? ` (${t.nav[section.status]})` : '';
    parts.push(`## ${section.step ? `${section.step}. ` : ''}${section.title}${status}`);
    for (const block of section.blocks) parts.push(guideBlockMarkdown(block, t));
  }
  return parts.join('\n\n') + '\n';
}
