import type { Type } from '@angular/core';
import type { CodeLang } from '../code/highlighter.service';
import type { CatalogItem } from '../doc-page/catalog-grid';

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
  /** La etiqueta de grupo de la cabecera («Empezar»). */
  group?: string;
  /** Plantilla nueva: bloques entre la cabecera y la primera sección (un aviso). */
  intro?: readonly GuideBlock[];
}

export interface GuideSection {
  /** Ancla del h2 (y de la TOC), en kebab-case, única en la página. */
  id: string;
  title: string;
  /** En la plantilla nueva, el número del paso (un círculo delante del título). */
  step?: number;
  /** Una etiqueta junto al título: ya se puede usar («Disponible») o llega después («Pronto»). */
  status?: 'available' | 'soon';
  /** Cuántas piezas hay en la sección (listas de componentes y de Blocks). */
  count?: number;
  blocks: readonly GuideBlock[];
}

/** Una tarjeta-enlace de la plantilla nueva (Introducción). */
export interface GuideCard {
  title: string;
  /** Una línea, con la marca de texto. */
  text: string;
  /** Ruta del sitio; sin ella, la tarjeta no es un enlace. */
  path?: string;
}

/** Un enlace en forma de botón pequeño (la lista de componentes de Introducción). */
export interface GuideLink {
  label: string;
  /** Ruta del sitio; sin ella, solo el nombre (un componente sin página propia). */
  path?: string;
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
  | { kind: 'subtitle'; id: string; title: string }
  /** Plantilla nueva: un desplegable cerrado («Más detalles»), con bloques dentro (sin anidar). */
  | { kind: 'details'; summary: string; blocks: readonly GuideBlock[] }
  /** Plantilla nueva: tarjetas-enlace a otras páginas. */
  | { kind: 'cards'; cards: readonly GuideCard[] }
  /** Plantilla nueva: pasos cortos numerados (título y una línea). */
  | { kind: 'steps'; steps: readonly { title: string; text: string }[] }
  /** Plantilla nueva: enlaces en forma de botón pequeño. */
  | { kind: 'links'; label: string; links: readonly GuideLink[] }
  /**
   * Las tarjetas de las listas de componentes y de Blocks: miniatura, nombre y una frase
   * (`doc-page/catalog-grid.ts`). `wide`: más anchas y con el id (Blocks). Necesita la hoja de
   * componentes, como `example`.
   */
  | { kind: 'catalog'; wide: boolean; items: readonly CatalogItem[] }
  /**
   * Una pieza viva de la página (1.0-20, segunda parte): lo interactivo de Tema, Tamaños o
   * Estados, que no es texto. `label` dice qué es (lo usa «Copiar como Markdown»). Sus textos, si
   * tiene, van en su componente; las piezas de una misma página comparten su estado con un
   * servicio que provee la página. Si la pieza dice algo que también sirve leído (Para IA), sus
   * textos van en `markdown`, como bloques: es lo que sale en el Markdown en vez de la etiqueta.
   */
  | {
      kind: 'live';
      component: Type<unknown>;
      label: string;
      markdown?: readonly GuideBlock[];
    }
  /**
   * Un ejemplo vivo con su código en pestañas (G5.13, «Formularios»): la vista previa en una
   * tarjeta, como en las páginas de componentes, y debajo una pestaña por versión (Signal Forms y
   * Reactive Forms). `component` es la primera versión; cada código es su archivo entero (80
   * líneas como máximo, como los ejemplos). `label` dice qué es (lo usa «Copiar como Markdown»).
   * La página que lo use necesita la hoja de componentes (`core/components-styles.ts`).
   */
  | {
      kind: 'example';
      component: Type<unknown>;
      label: string;
      tabs: readonly { name: string; code: string }[];
    };

/** Límites de la plantilla de guías (los comprueba `guide-pages.spec.ts`). */
export const GUIDE_LIMITS = {
  leadMin: 12,
  leadMax: 30,
  /** Palabras de un párrafo o de una nota. */
  paragraph: 90,
  /** Líneas de un bloque de código. */
  codeLines: 40,
  /** Líneas del código de cada pestaña de un ejemplo (`example`): un archivo de ejemplo entero. */
  exampleLines: 80,
} as const;
