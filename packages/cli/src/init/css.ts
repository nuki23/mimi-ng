import { eolOf } from '../utils/format';

/**
 * El CSS con los comentarios en blanco, del mismo largo y con sus saltos de línea: las posiciones
 * son las del original. Un `/*` dentro de una cadena (`@source "./**\/*.ts"`) no es un comentario.
 */
export const withoutComments = (css: string): string =>
  css.replace(
    /"(?:\\[\s\S]|[^"\\\n])*"|'(?:\\[\s\S]|[^'\\\n])*'|\/\*[\s\S]*?(?:\*\/|$)/g,
    (part) => (part.startsWith('/*') ? part.replace(/[^\r\n]/g, ' ') : part),
  );

/**
 * `@import "tailwindcss";` o `@import 'tailwindcss' source(none);`, al principio de su línea. Y sus
 * piezas sueltas (`tailwindcss/theme.css`, `/preflight.css`, `/utilities.css`).
 */
const TAILWIND_IMPORT =
  /^[ \t]*@import\s+(["'])tailwindcss(\/(?:index|theme|preflight|utilities)(?:\.css)?)?\1([^;\r\n]*);/gm;

export interface TailwindImport {
  /** Posición del final de la línea del import (antes del salto de línea). */
  end: number;
  /** `source(none)`: Tailwind no escanea nada por su cuenta. */
  sourceNone: boolean;
}

/** El import de Tailwind o, con sus piezas sueltas, el último (hacen falta las utilidades). */
export function findTailwindImport(css: string): TailwindImport | null {
  const plain = withoutComments(css);
  const matches = [...plain.matchAll(TAILWIND_IMPORT)];
  if (!matches.some(([, , part]) => !part || /^\/(?:index|utilities)/.test(part))) return null;
  const last = matches.at(-1)!;
  return {
    end: lineEnd(css, plain, last.index + last[0].length),
    sourceNone: matches.some(([, , , rest]) => /\bsource\(\s*none\s*\)/.test(rest)),
  };
}

/**
 * El final de la línea de `from`, sin el salto de línea. Si en ella empieza un comentario que sigue
 * en otras, el del comentario: lo que se inserte ahí no puede quedar comentado.
 */
function lineEnd(css: string, plain: string, from: number): number {
  let end = from;
  while (end < css.length) {
    if (css.startsWith('/*', end) && plain[end] === ' ') {
      const close = css.indexOf('*/', end + 2);
      end = close === -1 ? css.length : close + 2;
    } else if (css[end] === '\n' || css[end] === '\r') return end;
    else end++;
  }
  return end;
}

/** Inserta `lines` en una posición que es final de línea, con el salto de línea del archivo. */
const insertAt = (css: string, end: number, lines: string[]) => {
  const eol = eolOf(css);
  return css.slice(0, end) + lines.map((line) => eol + line).join('') + css.slice(end);
};

/** Inserta líneas justo después del import de Tailwind (que debe existir). */
export function insertAfterTailwind(css: string, lines: string[]): string {
  const found = findTailwindImport(css);
  return !found || lines.length === 0 ? css : insertAt(css, found.end, lines);
}

/** `@import` del tema de Mimi (`…/theme/theme-base.css`), al principio de su línea. */
const THEME_IMPORT = /^[ \t]*@import\s+(["'])[^"'\r\n]*theme-base\.css\1[^;\r\n]*;/m;

/**
 * Inserta líneas después del `@import` del tema o, si no está, después del de Tailwind.
 * Devuelve null si no hay ninguno de los dos (no se sabe dónde ponerlas).
 */
export function insertAfterTheme(css: string, lines: string[]): string | null {
  const plain = withoutComments(css);
  const theme = THEME_IMPORT.exec(plain);
  if (!theme) return findTailwindImport(css) ? insertAfterTailwind(css, lines) : null;
  if (lines.length === 0) return css;
  return insertAt(css, lineEnd(css, plain, theme.index + theme[0].length), lines);
}

/** Inserta una línea después del último `@source` de una de esas rutas, o null si no hay ninguno. */
export function insertAfterSource(css: string, paths: string[], line: string): string | null {
  const plain = withoutComments(css);
  let end = -1;
  for (const path of paths) {
    const match = new RegExp(
      String.raw`^[ \t]*@source\s+(["'])${escapePattern(path)}\1[^;\r\n]*;`,
      'm',
    ).exec(plain);
    if (match) end = Math.max(end, lineEnd(css, plain, match.index + match[0].length));
  }
  return end < 0 ? null : insertAt(css, end, [line]);
}

const escapePattern = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** ¿Ya hay un `@import`, `@source` o `@source not` con esa ruta (comillas simples o dobles)? */
export function hasDirective(
  css: string,
  directive: '@import' | '@source' | '@source not',
  path: string,
): boolean {
  return new RegExp(`${directive}\\s+(["'])${escapePattern(path)}\\1`).test(withoutComments(css));
}
