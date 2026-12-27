/**
 * CSS leído como texto: el editor lo usa para saber qué declara cada tema y para «Pegar tema». No
 * lo interpreta el navegador ni se ejecuta nada.
 */

export interface CssBlock {
  /** El selector; vacío si las líneas venían sueltas. */
  readonly selector: string;
  /** La regla que lo envuelve (`@media (…)`), o vacío. */
  readonly at: string;
  readonly declarations: [name: string, value: string][];
}

/** Los bloques de un CSS, en orden. Sin comentarios y con los espacios normalizados. */
export function cssBlocks(css: string): CssBlock[] {
  const text = css.replace(/\/\*[\s\S]*?(?:\*\/|$)/g, ' ');
  const blocks: CssBlock[] = [];
  const open: string[] = [];
  let current: CssBlock | null = null;
  let start = 0;
  let quote = '';
  let depth = 0;

  const declare = (end: number) => {
    const line = text.slice(start, end).trim();
    const colon = line.indexOf(':');
    if (colon <= 0) {
      // Algo que no es una declaración: queda con el valor vacío, para poder decir que no se leyó.
      if (line) (current ??= block('')).declarations.push([line, '']);
      return;
    }
    const value = line
      .slice(colon + 1)
      .replace(/\s+/g, ' ')
      .replace(/\( /g, '(')
      .replace(/ \)/g, ')')
      .trim();
    (current ??= block('')).declarations.push([line.slice(0, colon).trim(), value]);
  };
  const block = (selector: string): CssBlock => {
    const at = open.filter((prelude) => prelude.startsWith('@')).join(' ');
    const made: CssBlock = { selector, at, declarations: [] };
    blocks.push(made);
    return made;
  };

  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quote) {
      if (c === quote) quote = '';
    } else if (c === '"' || c === "'") quote = c;
    else if (c === '(') depth++;
    else if (c === ')') depth = Math.max(0, depth - 1);
    else if (depth === 0 && (c === '{' || c === '}' || c === ';')) {
      if (c === '{') {
        const prelude = text.slice(start, i).replace(/\s+/g, ' ').trim();
        open.push(prelude);
        current = prelude.startsWith('@') ? null : block(prelude);
      } else {
        declare(i);
        if (c === '}') {
          open.pop();
          current = null;
        }
      }
      start = i + 1;
    }
  }
  declare(text.length);
  return blocks.filter((b) => b.declarations.length > 0);
}

/** Divide por un separador de primer nivel (no los de dentro de paréntesis o comillas). */
export function splitTop(text: string, separator: ',' | ' '): string[] {
  const parts: string[] = [];
  let depth = 0;
  let quote = '';
  let part = '';
  for (const c of text) {
    if (quote) {
      if (c === quote) quote = '';
    } else if (c === '"' || c === "'") quote = c;
    else if (c === '(') depth++;
    else if (c === ')') depth--;
    else if (c === separator && depth === 0) {
      parts.push(part.trim());
      part = '';
      continue;
    }
    part += c;
  }
  parts.push(part.trim());
  return parts.filter((p) => p !== '');
}

export type ThemeMode = 'light' | 'dark';
export const THEME_MODES: readonly ThemeMode[] = ['light', 'dark'];

/** El valor que un tema declara para cada variable, en claro y en oscuro (sin resolver). */
export type ThemeVars = Readonly<Record<ThemeMode, ReadonlyMap<string, string>>>;

/** En qué modos vale un selector de la raíz; `null` si no es de la raíz. */
export function selectorModes(selector: string): readonly ThemeMode[] | null {
  const parts = splitTop(selector, ',').map((p) => p.replace(/\s+/g, ''));
  const modes = new Set<ThemeMode>();
  for (const part of parts) {
    // `:root:root`: el mismo selector con más peso, como en lo que copia el editor.
    const core = part.replace(/^(?::root|html)+/, '');
    if (core === '' && part !== '') THEME_MODES.forEach((mode) => modes.add(mode));
    else if (core === ':not(.dark)') modes.add('light');
    else if (core === '.dark') modes.add('dark');
  }
  return modes.size > 0 ? THEME_MODES.filter((mode) => modes.has(mode)) : null;
}

/** Lo que declara un CSS de tema, en orden: `theme-base.css` y, encima, el de su preset. */
export function themeVars(...css: string[]): ThemeVars {
  const vars = { light: new Map<string, string>(), dark: new Map<string, string>() };
  for (const { selector, at, declarations } of css.flatMap(cssBlocks)) {
    // Movimiento reducido, alto contraste y el dedo: no son valores del tema.
    if (at.includes('@media')) continue;
    for (const mode of selectorModes(selector) ?? []) {
      for (const [name, value] of declarations) {
        if (name.startsWith('--mimi-') && value) vars[mode].set(name, value);
      }
    }
  }
  return vars;
}
