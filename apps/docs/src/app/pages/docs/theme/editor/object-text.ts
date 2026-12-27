/**
 * Un objeto de TypeScript leído como texto (un preset pegado). Solo entiende claves, textos, números,
 * `true`/`false`, objetos dentro de objetos y `...OTRO`. Nada se ejecuta: lo demás (llamadas,
 * funciones, plantillas con `${}`) se salta y se dice.
 */
export interface Leaf {
  readonly path: readonly string[];
  readonly value: string | number | boolean;
}
export interface ReadObject {
  readonly leaves: readonly Leaf[];
  /** Los nombres de los `...` del primer nivel (`MIMI_THEME_NUBE`). */
  readonly spreads: readonly string[];
  readonly unknown: readonly string[];
}

const MAX_DEPTH = 5;
const MAX_LEAVES = 2000;
/** Claves que en JavaScript no son datos. */
const RESERVED = new Set(['__proto__', 'constructor', 'prototype']);

/** El primer objeto del texto; `null` si no hay ninguno. */
export function readObject(code: string): ReadObject | null {
  // Después del `=` de `export const X: Tipo = {`, o el primero que haya que no sea de un `import`.
  // Con topes: sin ellos, un texto larguísimo hecho a propósito cuelga la página.
  const text = code.replace(/^[ \t]{0,20}import\b[^;]{0,500};/gm, ' ');
  const assigned = /=\s{0,50}\(?\s{0,50}\{/.exec(text);
  let at = assigned ? assigned.index + assigned[0].length - 1 : text.indexOf('{');
  if (at < 0) return null;

  const leaves: Leaf[] = [];
  const spreads: string[] = [];
  const unknown: string[] = [];

  const space = () => {
    while (at < text.length && /\s/.test(text[at])) at++;
  };
  /** Salta hasta la coma o la llave de este nivel, y devuelve lo saltado. */
  const skip = (): string => {
    const start = at;
    let depth = 0;
    while (at < text.length) {
      const c = text[at];
      if (c === "'" || c === '"' || c === '`') {
        readString();
        continue;
      }
      if (depth === 0 && (c === ',' || c === '}')) break;
      if ('([{'.includes(c)) depth++;
      else if (')]}'.includes(c)) depth--;
      at++;
    }
    return text.slice(start, at).replace(/\s+/g, ' ').trim();
  };
  /** Un texto entre comillas; `null` si es una plantilla con `${}` o no termina. */
  const readString = (): string | null => {
    const quote = text[at++];
    let out = '';
    let plain = true;
    while (at < text.length && text[at] !== quote) {
      if (text[at] === '\\') {
        out += text[at + 1] ?? '';
        at += 2;
        continue;
      }
      if (quote === '`' && text[at] === '$' && text[at + 1] === '{') plain = false;
      out += text[at++];
    }
    const closed = at < text.length;
    at++;
    return plain && closed ? out : null;
  };

  const readBody = (path: readonly string[]): void => {
    at++; // {
    while (at < text.length) {
      space();
      if (text[at] === '}') {
        at++;
        return;
      }
      if (text[at] === ',') {
        at++;
        continue;
      }
      const start = at;
      if (text.startsWith('...', at)) {
        at += 3;
        const name = skip().replace(/\?/g, '');
        // `...MIMI_THEME_NUBE.colors` dentro de `colors` es lo del tema de partida.
        const [root, ...rest] = name.split('.');
        const same = rest.join('.') === path.join('.');
        if (!same || !/^\w+$/.test(root)) unknown.push(`...${name}`.slice(0, 80));
        else if (!spreads.includes(root)) spreads.push(root);
        continue;
      }
      const isText = text[at] === "'" || text[at] === '"';
      const key = isText ? readString() : (/^[\w$]+/.exec(text.slice(at, at + 200))?.[0] ?? null);
      if (key !== null && !isText) at += key.length;
      space();
      if (key === null || RESERVED.has(key) || text[at] !== ':' || leaves.length >= MAX_LEAVES) {
        if (text[at] === ':') at++;
        skip();
        unknown.push(text.slice(start, at).replace(/\s+/g, ' ').trim().slice(0, 80));
        if (at === start) at++;
        continue;
      }
      at++;
      space();
      const here = [...path, key];
      if (text[at] === '{' && here.length < MAX_DEPTH) {
        readBody(here);
        const rest = skip();
        if (rest && !/^(as const|satisfies \w+)$/.test(rest)) unknown.push(rest.slice(0, 80));
        continue;
      }
      const value = readValue();
      if (value === undefined) {
        skip();
        unknown.push(text.slice(start, at).replace(/\s+/g, ' ').trim().slice(0, 80));
      } else leaves.push({ path: here, value });
    }
  };
  const readValue = (): string | number | boolean | undefined => {
    const c = text[at];
    let value: string | number | boolean | undefined;
    if (c === "'" || c === '"' || c === '`') value = readString() ?? undefined;
    else {
      const word = /^[-+\w.]+/.exec(text.slice(at, at + 40))?.[0] ?? '';
      if (word === 'true' || word === 'false') value = word === 'true';
      else if (word !== '' && Number.isFinite(Number(word))) value = Number(word);
      at += word.length;
    }
    if (value === undefined) return undefined;
    // Detrás solo puede venir la coma o la llave: `'a' + b` no es un valor.
    const rest = skip();
    return rest === '' || rest === 'as const' ? value : undefined;
  };

  readBody([]);
  return { leaves, spreads, unknown };
}
