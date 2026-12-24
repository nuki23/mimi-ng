import { plainText, textLinks } from '../doc-page/doc-text';
import { GUIDE_LIMITS, type GuideBlock, type GuidePage } from './guide-page.types';

const words = (text: string) => plainText(text).replace(/`/g, '').trim().split(/\s+/).length;
const KEBAB = /^[a-z0-9]+(-[a-z0-9]+)*$/;

/** Todos los textos de un bloque (para contar palabras y buscar enlaces). */
export function blockTexts(block: GuideBlock): string[] {
  switch (block.kind) {
    case 'text':
    case 'note':
      return [block.text];
    case 'list':
      return [...block.items];
    case 'table':
      return [...block.table.columns, ...block.table.rows.flat()];
    case 'subtitle':
      return [block.title];
    case 'details':
      return [block.summary, ...block.blocks.flatMap(blockTexts)];
    case 'cards':
      return block.cards.flatMap((c) => [
        c.title,
        c.text,
        ...(c.path ? [`[${c.title}](${c.path})`] : []),
      ]);
    case 'catalog':
      return block.items.flatMap((i) => [i.title, i.text, `[${i.title}](${i.path})`]);
    case 'steps':
      return block.steps.flatMap((s) => [s.title, s.text]);
    case 'links':
      return block.links.flatMap((l) => (l.path ? [`[${l.label}](${l.path})`] : [l.label]));
    case 'example':
      return [block.label];
    case 'live':
      return (block.markdown ?? []).flatMap(blockTexts);
    default:
      return [];
  }
}

/** Los bloques de una sección, con los de dentro de «Más detalles». */
export function flatBlocks(blocks: readonly GuideBlock[]): GuideBlock[] {
  return blocks.flatMap((b) => (b.kind === 'details' ? [b, ...flatBlocks(b.blocks)] : [b]));
}

/** Los enlaces internos de la guía, para comprobar que van a páginas que existen. */
export function guideLinks(page: GuidePage): string[] {
  return [...(page.intro ?? []), ...page.sections.flatMap((s) => s.blocks)].flatMap((b) =>
    blockTexts(b).flatMap(textLinks),
  );
}

/** Lo que no cumple la plantilla de guías (vacío si todo está bien). */
export function validateGuidePage(page: GuidePage): string[] {
  const errors: string[] = [];
  const lead = words(page.lead);
  if (lead < GUIDE_LIMITS.leadMin || lead > GUIDE_LIMITS.leadMax) {
    errors.push(`la frase de cabecera tiene ${lead} palabras (12 a 30)`);
  }
  if (page.sections.length === 0) errors.push('no tiene secciones');
  const ids = new Set<string>();
  const addId = (id: string) => {
    if (!KEBAB.test(id)) errors.push(`«${id}» no es kebab-case`);
    if (ids.has(id)) errors.push(`«${id}» está repetido`);
    ids.add(id);
  };
  for (const section of page.sections) {
    addId(section.id);
    if (section.blocks.length === 0) errors.push(`«${section.id}» no tiene contenido`);
    for (const block of flatBlocks(section.blocks)) {
      if (block.kind === 'subtitle') addId(block.id);
      if (
        (block.kind === 'text' || block.kind === 'note') &&
        words(block.text) > GUIDE_LIMITS.paragraph
      ) {
        errors.push(`«${section.id}»: un párrafo tiene ${words(block.text)} palabras (90)`);
      }
      if (block.kind === 'code') {
        const lines = block.code.trimEnd().split('\n').length;
        if (lines > GUIDE_LIMITS.codeLines) {
          errors.push(`«${section.id}»: un código tiene ${lines} líneas (40)`);
        }
      }
      if (block.kind === 'example') {
        if (block.tabs.length < 2) {
          errors.push(
            `«${section.id}»: un ejemplo tiene ${block.tabs.length} pestaña${block.tabs.length === 1 ? '' : 's'} (2 como mínimo)`,
          );
        }
        for (const tab of block.tabs) {
          const lines = tab.code.trimEnd().split('\n').length;
          if (lines > GUIDE_LIMITS.exampleLines) {
            errors.push(`«${section.id}»: el código «${tab.name}» tiene ${lines} líneas (80)`);
          }
        }
      }
      if (block.kind === 'table') {
        const width = block.table.columns.length;
        if (block.table.rows.some((row) => row.length !== width)) {
          errors.push(`«${section.id}»: una fila de la tabla no tiene ${width} celdas`);
        }
      }
    }
  }
  // Fuera de la página: nombres internos y decisiones (la regla 11 de la plantilla).
  const all = [page.lead, ...page.sections.flatMap((s) => s.blocks.flatMap(blockTexts))].join('\n');
  for (const banned of [/\brodeo/i, /decidido por defecto/i]) {
    if (banned.test(all)) errors.push(`el texto visible dice «${banned.source}»`);
  }
  // `<app-doc-text>` solo entiende código y enlaces: ni negrita ni comillas en los títulos.
  if (all.includes('**')) errors.push('usa ** (la marca de texto no tiene negrita)');
  for (const section of page.sections) {
    const titles = [
      section.title,
      ...flatBlocks(section.blocks).flatMap((b) => (b.kind === 'subtitle' ? [b.title] : [])),
    ];
    for (const title of titles)
      if (title.includes('`')) errors.push(`el título «${title}» lleva \``);
  }
  return errors;
}
