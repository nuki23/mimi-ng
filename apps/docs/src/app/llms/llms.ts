import { plainText } from '../doc-page/doc-text';
import { pieceName, piecesOf } from '../doc-page/piece-guide';
import { blockTitle, DOCS_NAV, type DocsNavSection } from '../layout/docs-nav';
import { blockMarkdown, docPageMarkdown, guideMarkdown, SITE_ORIGIN } from '../page-v2/markdown';
import { type SiteText, SITE_TEXT_ES } from '../i18n/es/site';
import { blockRouteLine } from '../pages/docs/blocks/page-code';
import type { ContentEntry } from './content';

/**
 * `llms.txt`, `llms-full.txt` y el `.md` de cada página (1.0-18), con el formato de
 * https://llmstxt.org: un título, una cita con qué es, y una lista de enlaces por sección. El
 * `.md` de una página es el mismo texto que copia su «Copiar como Markdown» (las dos cosas salen
 * de `pageMarkdown`). Lo escribe `apps/docs/scripts/llms.mjs` al compilar.
 */

/** La ruta del `.md` de una página: `/docs/components/button` → `/docs/components/button.md`. */
export function markdownPath(path: string): string {
  return `${path}.md`;
}

/** El Markdown de una página, el mismo que copia «Copiar como Markdown». */
export function pageMarkdown(
  entry: ContentEntry,
  nav: DocsNavSection[] = DOCS_NAV,
  t: SiteText = SITE_TEXT_ES,
): string {
  switch (entry.kind) {
    case 'component':
      return docPageMarkdown(entry.page, t);
    case 'guide':
      return guideMarkdown(entry.page, t);
    case 'block':
      return blockMarkdown(
        {
          ...entry.page,
          title: blockTitle(entry.page.name, nav),
          routeLine: blockRouteLine(entry.page),
        },
        t,
      );
  }
}

const oneLine = (text: string) => plainText(text).replace(/\s+/g, ' ').trim();

/**
 * Lo que dice `llms.txt` de una página, después de su enlace: la frase de cabecera de una guía, o
 * los cuatro campos de una pieza (IA.1), con el nombre de las que convienen en los «cuándo no».
 */
function summary(entry: ContentEntry, nav: DocsNavSection[], t: SiteText): string {
  if (entry.kind === 'guide') return oneLine(entry.page.lead);
  const { purpose, whenToUse, whenNotToUse, keywords } = entry.page;
  const m = t.markdown;
  const pieces = piecesOf(nav);
  const name = (id: string) => {
    const item = pieces.get(id);
    return item ? pieceName(item) : id;
  };
  const not = whenNotToUse.map((w) => `${w.when} → ${w.use.map(name).join(', ')}`);
  return [
    oneLine(purpose),
    `${m.whenToUse}: ${oneLine(whenToUse.join('; '))}`,
    `${m.whenNotToUse}: ${oneLine(not.join('; '))}`,
    `${m.keywords}: ${keywords.join(', ')}`,
  ].join('\n  - ');
}

/** Los textos de la cabecera de `llms.txt`, por idioma. */
export interface LlmsText {
  title: string;
  summary: string;
  details: string;
  /** El título de la sección de los Blocks y de los componentes sin sección propia. */
  full: string;
}

export const LLMS_TEXT_ES: LlmsText = {
  title: 'Mimi',
  summary:
    'Componentes de UI para Angular 22 y Tailwind CSS 4 que una CLI copia a tu proyecto (como shadcn/ui), con un solo prefijo, `mimi`, y un tema opcional y tipado.',
  details:
    'Se instala con `ng add @mimi-ng/cli` y cada componente se agrega con `ng g mimi <nombre>`. El código queda en tu proyecto; al actualizar, la CLI respeta lo que modificaste. Cada enlace lleva a la versión en Markdown de la página. Los mismos componentes y Blocks, como datos (con sus entradas, un ejemplo mínimo y su accesibilidad), en [mimi.json](https://ng.mimiworks.dev/mimi.json).',
  full: 'Toda la documentación de Mimi en un solo archivo: cada página, en Markdown, separada por una línea.',
};

export const LLMS_TEXT_EN: LlmsText = {
  title: 'Mimi',
  summary:
    'UI components for Angular 22 and Tailwind CSS 4 that a CLI copies into your project (like shadcn/ui), with a single prefix, `mimi`, and an optional, typed theme.',
  details:
    'Install it with `ng add @mimi-ng/cli` and add each component with `ng g mimi <name>`. The code stays in your project; when you update, the CLI keeps what you modified. Each link goes to the Markdown version of the page. The same components and Blocks, as data (with their inputs, a minimal example and their accessibility), in [mimi.json](https://ng.mimiworks.dev/en/mimi.json).',
  full: 'All of the Mimi documentation in a single file: each page, in Markdown, separated by a line.',
};

export interface LlmsOutput {
  /** `llms.txt`: el índice. */
  index: string;
  /** `llms-full.txt`: todas las páginas. */
  full: string;
  /** Un `.md` por página, con su ruta (sin el prefijo del idioma, que pone quien escribe). */
  files: readonly { path: string; content: string }[];
}

/**
 * Los tres tipos de archivo. El índice sigue el orden del menú (`DOCS_NAV`): una sección por
 * grupo, con las páginas publicadas que tienen contenido. `origin` y `prefix` arman los enlaces
 * (`https://ng.mimiworks.dev` y `''` o `/en`). `notice` (`ahead.ts`), el aviso de que el sitio va por
 * delante de npm: arriba, en los dos archivos.
 */
export function buildLlms(
  entries: readonly ContentEntry[],
  text: LlmsText,
  {
    nav = DOCS_NAV,
    origin = SITE_ORIGIN,
    prefix = '',
    t = SITE_TEXT_ES as SiteText,
    notice = '',
  } = {},
): LlmsOutput {
  const byPath = new Map(entries.map((entry) => [entry.path, entry]));
  const head = [`# ${text.title}`, `> ${text.summary}`, ...(notice ? [notice] : [])];
  const index = [...head, text.details];
  const ordered: ContentEntry[] = [];
  for (const section of nav) {
    const lines: string[] = [];
    for (const item of section.items) {
      const entry = byPath.get(item.path);
      if (item.status !== 'ready' || !entry) continue;
      ordered.push(entry);
      lines.push(
        `- [${item.title}](${origin}${prefix}${markdownPath(item.path)}): ${summary(entry, nav, t)}`,
      );
    }
    if (lines.length) index.push(`## ${section.title}`, lines.join('\n'));
  }
  const files = ordered.map((entry) => ({
    path: markdownPath(entry.path),
    content: pageMarkdown(entry, nav, t),
  }));
  const full = [...head, text.full, ...files.map((f) => f.content.trim())];
  return {
    index: index.join('\n\n') + '\n',
    full: full.join('\n\n---\n\n') + '\n',
    files,
  };
}
