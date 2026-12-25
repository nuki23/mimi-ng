import type { DocsNavItem, DocsNavSection } from '../layout/docs-nav';

/**
 * Cuatro campos que ayudan a elegir bien una pieza (un componente o un Block), a una persona o a
 * una IA (IA.1). Van en la configuración de su página (`DocPage` y `BlockPage`) y su traducción, y
 * de ahí salen el manifiesto (`mimi.json`), `llms.txt` y el `.md` de la página. En la página de un
 * componente se ven `whenToUse` y `whenNotToUse` (`when-to-use.ts`); los otros dos, no. Los
 * comprueba `llms/manifest.spec.ts`.
 *
 * Son frases cortas, sin punto final, y pueden llevar código entre comillas invertidas.
 */
export interface PieceGuide {
  /** Para qué sirve, en una línea. */
  purpose: string;
  /** Cuándo usarla: casos concretos. */
  whenToUse: readonly string[];
  /** Cuándo no, y la pieza de Mimi que sí conviene. */
  whenNotToUse: readonly WhenNotToUse[];
  /** Cómo la buscaría alguien que no conoce su nombre, en minúsculas. */
  keywords: readonly string[];
}

export interface WhenNotToUse {
  /** El caso («una opción entre pocas, siempre a la vista»). */
  when: string;
  /** Lo que conviene en ese caso: el id de una o varias piezas (`radio-group`, `login-01`). */
  use: readonly string[];
}

/** Los límites de los cuatro campos: caben en una lectura rápida. */
export const PIECE_GUIDE_LIMITS = {
  purposeWords: 20,
  itemWords: 22,
  items: 4,
  keywordsMin: 4,
  keywordsMax: 10,
} as const;

const words = (text: string) => text.trim().split(/\s+/).filter(Boolean).length;

/** El id de una página de pieza: `/docs/components/select` → `select`; `null` si es otra página. */
export function pieceId(path: string): string | null {
  return /^\/docs\/(?:components|blocks)\/([a-z0-9-]+)$/.exec(path)?.[1] ?? null;
}

/** El nombre visible de una pieza: «Select», o «Inicio de sesión (login-01)» en un Block. */
export function pieceName(item: Pick<DocsNavItem, 'title' | 'hint'>): string {
  return item.hint ? `${item.title} (${item.hint})` : item.title;
}

/** Las piezas del menú, por su id. */
export function piecesOf(nav: readonly DocsNavSection[]): ReadonlyMap<string, DocsNavItem> {
  const pieces = new Map<string, DocsNavItem>();
  for (const item of nav.flatMap((section) => section.items)) {
    const id = pieceId(item.path);
    if (id && item.status === 'ready') pieces.set(id, item);
  }
  return pieces;
}

/** Los cuatro campos, si la configuración los trae todos (la de una guía, no). */
export function hasPieceGuide<T extends Partial<PieceGuide>>(page: T): page is T & PieceGuide {
  return !!(page.purpose && page.whenToUse && page.whenNotToUse && page.keywords);
}

/**
 * Lo que está mal en los cuatro campos de `id` (vacío si todo está bien). `pieces`: los ids que
 * existen. Acepta un objeto incompleto: es lo que hay que detectar.
 */
export function validatePieceGuide(
  id: string,
  guide: Partial<PieceGuide>,
  pieces: ReadonlySet<string>,
): string[] {
  const L = PIECE_GUIDE_LIMITS;
  const errors: string[] = [];
  const text = (label: string, value: string | undefined, max: number) => {
    if (!value?.trim()) return errors.push(`${label}: está vacío`);
    if (words(value) > max) errors.push(`${label}: tiene ${words(value)} palabras (${max})`);
    if (/[.;]$/.test(value.trim())) errors.push(`${label}: termina en punto`);
    return;
  };
  const count = (label: string, list: readonly unknown[], min: number, max: number) => {
    if (list.length < min || list.length > max)
      errors.push(`${label}: tiene ${list.length} (de ${min} a ${max})`);
  };

  if (guide.purpose === undefined) errors.push('falta «purpose»');
  else text('purpose', guide.purpose, L.purposeWords);

  if (!guide.whenToUse?.length) errors.push('falta «whenToUse»');
  else {
    count('whenToUse', guide.whenToUse, 1, L.items);
    guide.whenToUse.forEach((item, i) => text(`whenToUse ${i}`, item, L.itemWords));
  }

  if (!guide.whenNotToUse?.length) errors.push('falta «whenNotToUse»');
  else {
    count('whenNotToUse', guide.whenNotToUse, 1, L.items);
    guide.whenNotToUse.forEach((item, i) => {
      text(`whenNotToUse ${i}`, item?.when, L.itemWords);
      if (!item?.use?.length) errors.push(`whenNotToUse ${i}: no nombra ninguna pieza de Mimi`);
      for (const piece of item?.use ?? []) {
        if (!pieces.has(piece)) errors.push(`whenNotToUse ${i}: «${piece}» no existe`);
        if (piece === id) errors.push(`whenNotToUse ${i}: se recomienda a sí misma`);
      }
    });
  }

  if (!guide.keywords?.length) errors.push('falta «keywords»');
  else {
    count('keywords', guide.keywords, L.keywordsMin, L.keywordsMax);
    if (new Set(guide.keywords).size !== guide.keywords.length)
      errors.push('keywords: hay una repetida');
    for (const word of guide.keywords) {
      if (!word?.trim()) errors.push('keywords: hay una vacía');
      else if (word !== word.toLowerCase()) errors.push(`keywords: «${word}» lleva mayúsculas`);
    }
  }
  return errors;
}
