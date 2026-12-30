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
  return rest
    .replace(/\s+/g, ' ')
    .replace(/ ?([{};,]) ?/g, '$1')
    .replace(/([([]) /g, '$1')
    .replace(/ ([)\]])/g, '$1')
    .replace(/,(?=[)\]}])/g, '')
    .replace(/;(?=})/g, '')
    .replace(/\u0001(\d+)\u0002/g, (_, index: string) => kept[Number(index)])
    .trim();
}

const spaces = (text: string) => text.replace(/\s+/g, ' ').trim();

/** El valor de una cadena: `'a\'b'` y `"a'b"` son la misma. */
const unquote = (text: string) => text.slice(1, -1).replace(/\\(["'])/g, '$1');

// ── Plantillas ────────────────────────────────────────────────────────────────────────

/** Atributos cuyo valor es una expresión o una lista de clases: un salto de línea no cambia nada. */
const LOOSE_ATTRIBUTE = /^(?:[[(*@#]|class$|style$)/;
const TAG = /<!--[\s\S]*?-->|<\/?[a-zA-Z][^\s/>]*(?:"[^"]*"|'[^']*'|[^"'>])*>/g;
const ATTRIBUTE = /([^\s=/>"']+)(?:\s*=\s*("[^"]*"|'[^']*'|[^\s"'>]+))?/g;

export const sameHtml = (a: string, b: string): boolean => plainTemplate(a) === plainTemplate(b);

/** Donde los espacios se ven, cuentan: en todo el archivo o en lo de dentro de ese elemento. */
function plainTemplate(html: string): string {
  if (/ngPreserveWhitespaces|ngNonBindable/.test(html)) return html;
  const visible = html.match(/>[^<]*<\/textarea>|<pre\b[\s\S]*?<\/pre>/g) ?? [];
  return JSON.stringify([plainHtml(html), ...visible]);
}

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
  const plain = out.map((part, i) => {
    if (!part.startsWith('T')) return part;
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

/** Una expresión de la plantilla: las comillas y los espacios junto a los paréntesis son formato. */
const plainExpression = (text: string) =>
  text
    .replace(/'([^'"\\]*)'/g, '"$1"')
    .replace(/\( /g, '(')
    .replace(/ \)/g, ')');

/**
 * Un texto de la plantilla: Angular quita los que solo tienen espacios y junta los seguidos. Los
 * de dentro de `{{ }}` y los que rodean las llaves de `@if`, `@for`… son formato, salvo junto a una
 * palabra (se ven). Con una cadena con espacios seguidos, tal cual: ahí cuentan.
 */
function plainText(value: string): string {
  if (/"[^"\n]* {2,}[^"\n]*"|'[^'\n]* {2,}[^'\n]*'/.test(value)) return value;
  return value
    .replace(/\s+/g, ' ')
    .replace(/\{\{ ?/g, '\u0001')
    .replace(/ ?\}\}/g, '\u0002')
    .replace(/ \{/g, '{')
    .replace(/(^|[{}]) (?=[@}]|$)/g, '$1')
    .replace(/\u0001[^\u0002]*\u0002|@[a-z][^{}]*\{/g, plainExpression);
}

function plainTag(tag: string): string {
  const name = /^<\/?[a-zA-Z][^\s/>]*/.exec(tag)![0];
  const closed = tag.endsWith('/>') ? '/' : '';
  const body = tag.slice(name.length, tag.length - 1 - closed.length);
  const attributes = [...body.matchAll(ATTRIBUTE)].map(([, key, raw]) => {
    if (raw === undefined) return key;
    const value = /^["']/.test(raw) ? raw.slice(1, -1) : raw;
    const quoted = /["']/.test(value);
    const loose = LOOSE_ATTRIBUTE.test(key);
    // En una expresión, los espacios de una cadena cuentan: ahí solo se juntan los saltos de línea.
    const plain = !loose ? value : quoted ? value.trim().replace(/\s*\n\s*/g, ' ') : spaces(value);
    return `${key}=${JSON.stringify(plain)}`;
  });
  return `${name} ${JSON.stringify(attributes)}${closed}`;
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
    const comments = text.slice(node.getFullStart(), node.getStart(source)).trim();
    if (comments) out.push(`// ${comments.replace(/\s*\n[\s*]*/g, ' ').replace(/\s+/g, ' ')}`);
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
