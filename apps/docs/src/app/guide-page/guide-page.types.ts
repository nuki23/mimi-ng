import type { CodeLang } from '../code/highlighter.service';

/**
 * Plantilla de las guías de «Primeros pasos» (tanda 3 de la 0.9.0; `docs/spec/plantilla-pagina.md`,
 * «Guías»). Como `DocPage`, una guía es una configuración, no HTML: `<app-guide-page>` pone el h1,
 * la frase, los h2 con su `id` y cada bloque con el estilo de las demás páginas. Los textos usan
 * la marca de `<app-doc-text>`: `código` entre comillas invertidas y `[texto](/ruta)`.
 */
export interface GuidePage {
  /** El h1: igual al título del menú (`docs-nav.ts`). */
  name: string;
  /** Qué es la página y para qué sirve: una frase de 12 a 30 palabras. */
  lead: string;
  /** Los h2, en orden. */
  sections: readonly GuideSection[];
}

export interface GuideSection {
  /** Ancla del h2 (y de la TOC), en kebab-case, única en la página. */
  id: string;
  title: string;
  blocks: readonly GuideBlock[];
}

/** Una tabla: la primera columna va en negrita si `strong`. Las celdas aceptan la marca de texto. */
export interface GuideTable {
  columns: readonly string[];
  rows: readonly (readonly string[])[];
  /** Nombre accesible de la tabla (se lee antes de las filas). */
  label: string;
}

export type GuideBlock =
  | { kind: 'text'; text: string }
  | { kind: 'list'; items: readonly string[]; ordered?: boolean }
  | { kind: 'code'; code: string; lang: CodeLang; label?: string }
  | { kind: 'table'; table: GuideTable }
  | { kind: 'note'; text: string }
  /**
   * Un h3 dentro de la sección, con su ancla. Sin ejemplos vivos: las guías no cargan la hoja de
   * las páginas de componentes (M.23); los ejemplos son código, y enlazan la página que los muestra.
   */
  | { kind: 'subtitle'; id: string; title: string };

/** Límites de la plantilla de guías (los comprueba `guide-pages.spec.ts`). */
export const GUIDE_LIMITS = {
  leadMin: 12,
  leadMax: 30,
  /** Palabras de un párrafo o de una nota. */
  paragraph: 90,
  /** Líneas de un bloque de código. */
  codeLines: 40,
} as const;
