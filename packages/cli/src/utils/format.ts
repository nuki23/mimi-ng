import { createRequire } from 'node:module';

/**
 * ¿Dos versiones de un archivo son el mismo código con otro formato? Lo usa la CLI para no tomar
 * por un cambio del usuario lo que hizo su Prettier. **Solo dice que sí cuando lo sabe con
 * seguridad**: ante la duda, `false`, y el archivo se trata como modificado (no se pisa).
 *
 * - `.ts`: los mismos símbolos en el mismo árbol, con el TypeScript que trae `@schematics/angular`.
 *   No cuentan los espacios, las comillas, las comas finales, los puntos y coma ni los paréntesis de
 *   un parámetro solo. Sí cuentan los comentarios y el orden de los imports.
 * - Plantillas (`.html` y el `template` de un `.ts`): lo que Angular quita al compilar no cuenta.
 * - `.css`: los espacios que no separan nada, las comillas y las comas finales.
 */
export function sameFormat(file: string, a: string, b: string): boolean {
  const [x, y] = [withLf(a), withLf(b)];
  if (x === y) return true;
  // Los usan las marcas de abajo; en un archivo de código no hay ninguno.
  if (/[\u0001-\u0004]/.test(x + y)) return false;
  if (file.endsWith('.ts')) return sameTypeScript(x, y);
  if (file.endsWith('.html')) return sameHtml(x, y);
  if (file.endsWith('.css')) return sameCode(x, y);
  return false;
}

// ── Finales de línea ──────────────────────────────────────────────────────────────────

/** El texto con saltos `\n`: un archivo de Windows (`\r\n`) es el mismo archivo. */
export const withLf = (text: string) => text.replace(/\r\n/g, '\n');

/** Salto de línea de un archivo: el que más usa (con los dos mezclados, el de la mayoría). */
export function eolOf(text: string): '\r\n' | '\n' {
  const crlf = text.split('\r\n').length - 1;
  const all = text.split('\n').length - 1;
  return crlf > 0 && crlf * 2 >= all ? '\r\n' : '\n';
}

/** `text` con el salto de línea de `like`. */
export const withEolOf = (text: string, like: string) =>
  eolOf(like) === '\r\n' ? withLf(text).replace(/\n/g, '\r\n') : withLf(text);

/**
 * Los espacios que pone un formateador. **No `\s`:** incluye el de no separación (`10 €`), que se ve
 * y lo escribió alguien.
 */
const SPACES = /[ \t\r\n\f]+/g;
const EDGES = /^[ \t\r\n\f]+|[ \t\r\n\f]+$/g;
const spaces = (text: string) => text.replace(SPACES, ' ').replace(EDGES, '');

// ── CSS ───────────────────────────────────────────────────────────────────────────────

/**
 * El mismo CSS sin mirar el formato. Un espacio que separa dos palabras o dos selectores sí
 * cuenta, y dentro de una cadena, todos.
 */
export const sameCode = (a: string, b: string): boolean => plainCode(a) === plainCode(b);

const CODE_PARTS = /\/\*[\s\S]*?\*\/|"(?:\\[\s\S]|[^"\\\n])*"|'(?:\\[\s\S]|[^'\\\n])*'/g;

function plainCode(text: string): string {
  // Las cadenas y los comentarios, aparte: sus espacios no son formato.
  const kept: string[] = [];
  const rest = text.replace(CODE_PARTS, (part) => {
    kept.push(
      part.startsWith('/*') ? spaces(part).replace(/'/g, '"') : JSON.stringify(unquote(part)),
    );
    return `\u0001${kept.length - 1}\u0002`;
  });
  return (
    spaces(rest)
      .replace(/ ?([{};,]) ?/g, '$1')
      .replace(/([([]) /g, '$1')
      .replace(/ ([)\]])/g, '$1')
      // La de `var(--x,)` no es una coma de más: es un valor vacío.
      .replace(/,(?=[\]}])/g, '')
      .replace(/;(?=})/g, '')
      .replace(/\u0001(\d+)\u0002/g, (_, index: string) => kept[Number(index)])
  );
}

/** El valor de una cadena: `'a\'b'` y `"a'b"` son la misma. */
const unquote = (text: string) => text.slice(1, -1).replace(/\\(["'])/g, '$1');

// ── Plantillas ────────────────────────────────────────────────────────────────────────

/** Atributos cuyo valor es una expresión o una lista de clases: un salto de línea no cambia nada. */
const LOOSE_ATTRIBUTE = /^(?:[[(*@#]|class$|style$)/;
const TAG = /<!--[\s\S]*?-->|<\/?[a-zA-Z][^ \t\r\n\f/>]*(?:"[^"]*"|'[^']*'|[^"'>])*>/g;
const ATTRIBUTE =
  /([^ \t\r\n\f=/>"']+)(?:[ \t\r\n\f]*=[ \t\r\n\f]*("[^"]*"|'[^']*'|[^ \t\r\n\f"'>]+))?/g;

/** Los textos de Angular con plurales, y lo que cambia cómo se leen los espacios de todo el archivo. */
const LITERAL =
  /ngPreserveWhitespaces|ngNonBindable|<(?:script|style|template)\b|\{[^{}]*,\s*(?:plural|select|selectordinal)\s*,/;

export const sameHtml = (a: string, b: string): boolean => plainTemplate(a) === plainTemplate(b);

/** Donde los espacios se ven, cuentan: en todo el archivo o en lo de dentro de ese elemento. */
function plainTemplate(html: string): string {
  if (LITERAL.test(html)) return html;
  const visible = html.match(/>[^<]*<\/textarea>|<pre\b[\s\S]*?<\/pre>/g) ?? [];
  return JSON.stringify([plainHtml(html), ...visible]);
}

/**
 * Con esto también se ve el espacio al empezar o al terminar un bloque: en todo lo de dentro (los
 * de `white-space` se heredan) o en el propio elemento, si está en línea.
 */
const EDGES_SHOW = /whitespace-(?:pre|break)|white-space/;
const INLINE = /(?<![\w-])(?:inline|contents)(?![\w-])/;

function plainHtml(html: string): string {
  const out: string[] = [];
  let last = 0;
  const text = (value: string) => {
    const plain = plainText(value);
    if (plain !== '') out.push(`T${plain}`);
  };
  for (const match of html.matchAll(TAG)) {
    text(html.slice(last, match.index));
    out.push(match[0].startsWith('<!--') ? `C${spaces(match[0])}` : plainTag(match[0]));
    last = match.index + match[0].length;
  }
  text(html.slice(last));
  // Al empezar y al terminar un bloque, un espacio no se ve (y Prettier los pone y los quita).
  const edges = EDGES_SHOW.test(html);
  const open: string[] = [];
  const plain = out.map((part, i) => {
    if (BLOCK_START.test(part) && !part.endsWith('/')) open.push(part);
    if (BLOCK_END.test(part)) open.pop();
    if (edges || !part.startsWith('T') || INLINE.test(open.at(-1) ?? '')) return part;
    const start = BLOCK_START.test(out[i - 1] ?? '') ? part.replace(/^T /, 'T') : part;
    return BLOCK_END.test(out[i + 1] ?? '') ? start.replace(/ $/, '') : start;
  });
  return JSON.stringify(plain.filter((part) => part !== 'T'));
}

const BLOCKS =
  'p|h[1-6]|div|li|ul|ol|dl|dt|dd|section|article|header|footer|main|nav|aside|form|fieldset|legend|' +
  'table|caption|thead|tbody|tfoot|tr|td|th|button|figure|figcaption|details|summary';
const BLOCK_START = new RegExp(`^<(?:${BLOCKS}) `);
const BLOCK_END = new RegExp(`^</(?:${BLOCKS}) `);

/**
 * Un código de la plantilla sin su formato, con las cadenas aparte: sus espacios, sus paréntesis y
 * sus llaves son del usuario. `null` si no se sabe dónde empieza o termina una cadena.
 */
function plainExpression(text: string, format: (code: string) => string): string | null {
  const kept: string[] = [];
  const code = text.replace(/'((?:\\[\s\S]|[^'\\])*)'|"(?:\\[\s\S]|[^"\\])*"/g, (part, inner) => {
    // Las comillas son formato si dentro no hay otras.
    const plain = typeof inner === 'string' && !/["\\]/.test(inner) ? `"${inner}"` : part;
    return `\u0003${kept.push(plain) - 1}\u0004`;
  });
  if (/["'`]|&(?:quot|apos|#)/.test(code)) return null;
  return format(spaces(code)).replace(/\u0003(\d+)\u0004/g, (_, index) => kept[Number(index)]);
}

const plainParens = (code: string) => code.replace(/\( /g, '(').replace(/ \)/g, ')');

/**
 * Un texto de la plantilla: Angular quita los que solo tienen espacios y junta los seguidos. Los
 * de dentro de `{{ }}` y los que rodean las llaves de `@if`, `@for`… son formato, salvo junto a una
 * palabra (se ven). Si alguna expresión no se entiende, el texto tal cual.
 */
function plainText(value: string): string {
  const kept: string[] = [];
  let known = true;
  const keep = (part: string, format: (code: string) => string) => {
    const plain = plainExpression(part, (code) => plainParens(format(code)));
    if (plain === null) known = false;
    return `\u0001${kept.push(plain ?? part) - 1}\u0002`;
  };
  const text = value
    .replace(/\{\{[\s\S]*?\}\}/g, (part) =>
      keep(part, (code) => code.replace(/^\{\{ /, '{{').replace(/ \}\}$/, '}}')),
    )
    // `@if (…) {`: la arroba y la llave quedan a la vista, para los espacios de alrededor.
    .replace(/@([a-zA-Z][^{}]*)\{/g, (_, head: string) => `@${keep(head, (code) => code)}{`);
  if (!known) return value;
  return text
    .replace(SPACES, ' ')
    .replace(/(^|[{}]) (?=[@}]|$)/g, '$1')
    .replace(/\u0001(\d+)\u0002/g, (_, index) => kept[Number(index)]);
}

function plainTag(tag: string): string {
  const name = /^<\/?[a-zA-Z][^ \t\r\n\f/>]*/.exec(tag)![0];
  const closed = tag.endsWith('/>') ? '/' : '';
  const body = tag.slice(name.length, tag.length - 1 - closed.length);
  const attributes = [...body.matchAll(ATTRIBUTE)].map(([, key, raw]) => {
    if (raw === undefined) return key;
    const value = /^["']/.test(raw) ? raw.slice(1, -1) : raw;
    // La coma final de un objeto o una lista; la de una clase (`p-[calc(1px,)]`) es del usuario, y
    // la de una expresión regular (`/[a-z,]/`) también: con una barra, no se toca ninguna.
    const format = (code: string) =>
      /^(?:class|style)$/.test(key) || code.includes('/')
        ? code
        : code.replace(/,(?= ?[}\]])/g, '');
    const plain = LOOSE_ATTRIBUTE.test(key) ? plainExpression(value, format) : null;
    return `${key}=${JSON.stringify(plain ?? value)}`;
  });
  // Lo que no es un atributo (una comilla suelta) también cuenta.
  const rest = spaces(body.replace(ATTRIBUTE, ''));
  return `${name} ${JSON.stringify(attributes)}${rest}${closed}`;
}

// ── TypeScript ────────────────────────────────────────────────────────────────────────

interface TsNode {
  kind: number;
  text?: string;
  rawText?: string;
  parent?: TsNode;
  name?: { text?: string };
  parameters?: readonly unknown[];
  getStart(source: TsNode): number;
  getFullStart(): number;
  getEnd(): number;
  getChildren(source: TsNode): TsNode[];
}
interface TypeScript {
  createSourceFile(name: string, text: string, target: number, parents: boolean): TsNode;
  ScriptTarget: { Latest: number };
  SyntaxKind: Record<string, number>;
}

let typescript: TypeScript | null | undefined;

/** El TypeScript que ya trae `@schematics/angular` (sin dependencias nuevas), solo si hace falta. */
function loadTypeScript(): TypeScript | null {
  if (typescript === undefined) {
    try {
      const from = createRequire(require.resolve('@schematics/angular/package.json'));
      typescript = from('typescript') as TypeScript;
    } catch {
      typescript = null;
    }
  }
  return typescript;
}

function sameTypeScript(a: string, b: string): boolean {
  const ts = loadTypeScript();
  if (!ts) return false;
  const [x, y] = [plainTypeScript(ts, a), plainTypeScript(ts, b)];
  return x !== null && x === y;
}

/** El archivo como la lista de sus símbolos, con el árbol marcado. `null` si no se entiende. */
function plainTypeScript(ts: TypeScript, text: string): string | null {
  const kinds = ts.SyntaxKind;
  const source = ts.createSourceFile('archivo.ts', text, ts.ScriptTarget.Latest, true);
  const errors = (source as unknown as { parseDiagnostics?: unknown[] }).parseDiagnostics;
  if (errors && errors.length > 0) return null;
  const out: string[] = [];

  const visit = (node: TsNode): void => {
    const children = node
      .getChildren(source)
      .filter(
        (child) => child.kind < kinds['FirstJSDocNode'] || child.kind > kinds['LastJSDocNode'],
      );
    if (children.length === 0) {
      leaf(node);
      return;
    }
    // Sin puntos y coma, Prettier escribe `;(a as B).c()`: el primero es una sentencia vacía. La de
    // `if (a);` no es formato.
    const list = [kinds['Block'], kinds['SourceFile']];
    if (node.kind === kinds['EmptyStatement'] && list.includes(node.parent?.kind ?? -1)) {
      comment(node);
      return;
    }
    // Los paréntesis de más: lo que agrupan ya lo dice el árbol, salvo los de `(a?.b).c`.
    const access = [
      'PropertyAccessExpression',
      'ElementAccessExpression',
      'CallExpression',
      'NonNullExpression',
    ].some((kind) => node.parent?.kind === kinds[kind]);
    if (
      node.kind === kinds['ParenthesizedType'] ||
      (node.kind === kinds['ParenthesizedExpression'] &&
        !(access && text.slice(node.getStart(source), node.getEnd()).includes('?.')))
    ) {
      for (const child of children) {
        if (/^[()]$/.test(text.slice(child.getStart(source), child.getEnd()))) comment(child);
        else visit(child);
      }
      return;
    }
    const nested = node.kind !== kinds['SyntaxList'];
    if (nested) out.push(`<${node.kind}`);
    children.forEach(visit);
    if (nested) out.push('>');
  };

  const comment = (node: TsNode): void => {
    const comments = text.slice(node.getFullStart(), node.getStart(source)).replace(EDGES, '');
    if (comments) out.push(`// ${spaces(comments.replace(/[ \t]*\n[ \t\n*]*/g, ' '))}`);
  };

  const leaf = (node: TsNode): void => {
    comment(node);
    const raw = text.slice(node.getStart(source), node.getEnd());
    const parent = node.parent;
    if (raw === '' || (raw === ';' && parent?.kind !== kinds['ForStatement'])) return;
    if (node.kind === kinds['StringLiteral']) {
      out.push(JSON.stringify(node.text));
      return;
    }
    // La barra con la que empieza una unión de varias líneas.
    if (raw === '|' && out.at(-1) === `<${kinds['UnionType']}`) return;
    const single =
      parent?.kind === kinds['ArrowFunction'] && parent.parameters?.length === 1 ? parent : null;
    // `(x) => …` y `x => …`; con un tipo o un valor por defecto, los paréntesis siempre están.
    if (single && (raw === '(' || raw === ')')) return;
    if (/^[)\]}]$/.test(raw)) {
      // La coma final, aunque después haya un comentario.
      let last = out.length - 1;
      while (out[last]?.startsWith('// ')) last--;
      if (out[last] === ',' && !/^[[,]$/.test(out[last - 1] ?? '')) out.splice(last, 1);
    }
    // El `template` y los `styles` de un componente: Prettier también los formatea.
    if (node.kind === kinds['NoSubstitutionTemplateLiteral']) {
      const property = parent?.kind === kinds['ArrayLiteralExpression'] ? parent.parent : parent;
      const name = property?.kind === kinds['PropertyAssignment'] ? property.name?.text : undefined;
      if (name === 'template') {
        out.push(`html ${plainTemplate(raw.slice(1, -1))}`);
        return;
      }
      if (name === 'styles') {
        out.push(`css ${plainCode(raw.slice(1, -1))}`);
        return;
      }
    }
    out.push(raw);
  };

  visit(source);
  return JSON.stringify(out);
}
