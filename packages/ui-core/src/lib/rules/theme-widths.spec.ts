/**
 * Grosores y sombras por el tema (spec 6, «Grosores y sombra de los campos»): para que un archivo
 * de tema cambie todo el aspecto, ningún archivo que copia la CLI (components, blocks, utils y
 * theme) fija un grosor de borde, una sombra o el ancho de un anillo o un contorno sin pasar por
 * una variable `--mimi-*`:
 *
 * - Bordes: `border`, `border-t`, `border-2`… → `border-[length:var(--mimi-border-width,1px)]`
 *   (los de 2 px, `calc(var(--mimi-border-width,1px)*2)`).
 * - Anillos: `ring-3` → `ring-[length:var(--mimi-focus-ring-width,3px)]`.
 * - Contornos de foco: `outline-2` → un píxel menos que `--mimi-focus-ring-width`.
 * - Sombras: `shadow-sm` o `shadow-[0_0_0_4px_…]` → una variable `--mimi-shadow-*` o una por
 *   componente (`--mimi-<componente>-…-shadow`) con el valor de hoy como respaldo.
 *
 * `border-0`, `ring-0`, `outline-0` y `shadow-none` no cuentan (no fijan un grosor). Lee los
 * archivos con fs, como imports.spec.ts.
 */
interface WidthsDirent {
  name: string;
  isDirectory(): boolean;
}
const widthsNode = (
  globalThis as unknown as { process: { cwd(): string; getBuiltinModule(id: string): unknown } }
).process;
const widthsFs = widthsNode.getBuiltinModule('node:fs') as {
  readFileSync(p: string, e: 'utf8'): string;
  readdirSync(p: string, o: { withFileTypes: true }): WidthsDirent[];
};
const WIDTHS_LIB = `${widthsNode.cwd()}/packages/ui-core/src/lib`;
const widthsRead = (p: string) => widthsFs.readFileSync(`${WIDTHS_LIB}/${p}`, 'utf8');

/**
 * Excepciones escritas, con su motivo: `archivo:clase`. Hoy no hay ninguna; una nueva tiene que
 * explicar por qué ese grosor no puede salir del tema.
 */
const WIDTHS_EXCEPTIONS: Record<string, string> = {};

function widthsFiles(dir: string): string[] {
  return widthsFs.readdirSync(`${WIDTHS_LIB}/${dir}`, { withFileTypes: true }).flatMap((e) => {
    const rel = `${dir}/${e.name}`;
    if (e.isDirectory()) return widthsFiles(rel);
    return /\.(ts|html|css)$/.test(e.name) && !e.name.endsWith('.spec.ts') ? [rel] : [];
  });
}

/** La última parte de una clase, sin sus variantes (`hover:`, `data-[x]:`, `[&_a]:`…). */
function widthsUtility(token: string): string {
  let depth = 0;
  let start = 0;
  for (let i = 0; i < token.length; i++) {
    const ch = token[i];
    if (ch === '[' || ch === '(') depth++;
    else if (ch === ']' || ch === ')') depth--;
    else if (ch === ':' && depth === 0) start = i + 1;
  }
  return token.slice(start).replace(/^!|!$/g, '');
}

/** Quita los grupos `var(--mimi-…)` y `calc(…)` que usan una variable de Mimi. */
function widthsStripMimi(value: string): string {
  let out = value;
  for (;;) {
    const m = /(var|calc)\(/g;
    let changed = false;
    for (let hit = m.exec(out); hit; hit = m.exec(out)) {
      let depth = 0;
      let end = hit.index + hit[0].length - 1;
      for (; end < out.length; end++) {
        if (out[end] === '(') depth++;
        if (out[end] === ')' && --depth === 0) break;
      }
      const group = out.slice(hit.index, end + 1);
      if (group.includes('--mimi-')) {
        out = out.slice(0, hit.index) + '_' + out.slice(end + 1);
        changed = true;
        break;
      }
    }
    if (!changed) return out;
  }
}

/** Una longitud que no es cero (`4px`, `1.5px`, `0.5rem`), sola o separada por `_` o `,`. */
const WIDTHS_FIXED_LENGTH = /(^|[^a-zA-Z0-9.-])(\d*\.?\d*[1-9]\d*)(px|rem|em)(?![a-zA-Z0-9])/;

/** El tipo de clase fija que es (`borde`, `sombra`, `anillo`, `contorno`) o null. */
function widthsKind(c: string): string | null {
  if (/^border(-[trblxyse])?(-\d+)?$/.test(c)) return /-0$/.test(c) ? null : 'borde';
  if (/^shadow(-(2xs|xs|sm|md|lg|xl|2xl))?$/.test(c)) return 'sombra';
  if (/^(inset-)?ring(-\d+)?$/.test(c)) return /ring-0$/.test(c) ? null : 'anillo';
  if (/^ring-offset-\d+$/.test(c)) return c === 'ring-offset-0' ? null : 'anillo';
  if (/^outline(-\d+)?$/.test(c)) return c === 'outline-0' ? null : 'contorno';
  const arb = /^(border(?:-[trblxyse])?|shadow|(?:inset-)?ring|outline)-\[(.*)\]$/.exec(c);
  if (!arb || /^color:/.test(arb[2])) return null;
  const [, util, value] = arb;
  if (util !== 'shadow' && !/^(length:)?[\d.]+(px|rem|em)$|^length:/.test(value)) return null;
  if (!WIDTHS_FIXED_LENGTH.test(widthsStripMimi(value))) return null;
  return util === 'shadow'
    ? 'sombra'
    : util.startsWith('border')
      ? 'borde'
      : util.includes('ring')
        ? 'anillo'
        : 'contorno';
}

/** Las clases fijas de un texto, sin mirar las líneas de comentario. */
function widthsFixed(src: string): string[] {
  const found: string[] = [];
  for (const line of src.split('\n')) {
    if (/^\s*(\*|\/\/|\/\*|<!--)/.test(line)) continue;
    // `'outline'` o `variant="outline"` solos son el nombre de una variante, no la clase.
    for (const raw of line.replace(/(['"`])outline\1/g, '').split(/[\s'"`{}]+/)) {
      const token = raw.replace(/,$/, '');
      if (!token) continue;
      const kind = widthsKind(widthsUtility(token));
      if (kind) found.push(`${kind}: ${token}`);
    }
  }
  return found;
}

/** Variables --mimi-* del bloque `selector {` de theme-base.css (sin saltos de línea). */
function widthsVars(css: string, selector: string): Map<string, string> {
  const start = css.indexOf(`\n${selector} {`);
  const body = css.slice(start, css.indexOf('\n}', start + 1));
  const vars = new Map<string, string>();
  for (const m of body.matchAll(/--mimi-([a-z0-9-]+):\s*([^;]+);/g)) {
    vars.set(m[1], m[2].replace(/\s+/g, ' ').trim());
  }
  return vars;
}

describe('Grosores y sombras por el tema: ninguna clase fija en lo que copia la CLI', () => {
  const files = ['components', 'blocks', 'utils', 'theme'].flatMap(widthsFiles);

  it('el detector reconoce las clases fijas y deja pasar las del tema', () => {
    const fixed = widthsFixed(
      `'border border-t-2 sm:border-e hover:shadow-sm shadow-[0_0_0_4px_var(--mimi-ring-soft)] focus-visible:ring-3 aria-invalid:ring-1 inset-ring-2 focus-visible:outline-2 border-[1.5px] ring-[2px]'`,
    ).map((f) => f.split(': ')[1]);
    expect(fixed).toEqual([
      'border',
      'border-t-2',
      'sm:border-e',
      'hover:shadow-sm',
      'shadow-[0_0_0_4px_var(--mimi-ring-soft)]',
      'focus-visible:ring-3',
      'aria-invalid:ring-1',
      'inset-ring-2',
      'focus-visible:outline-2',
      'border-[1.5px]',
      'ring-[2px]',
    ]);
    const ok = widthsFixed(
      `'border-0 ring-0 inset-ring-0 shadow-none outline-none border-border border-dashed ring-ring-soft outline-ring shadow-card border-[length:var(--mimi-border-width,1px)] border-[length:calc(var(--mimi-border-width,1px)*2)] ring-[length:var(--mimi-focus-ring-width,3px)] outline-[length:calc(var(--mimi-focus-ring-width,3px)_-_1px)] shadow-[shadow:var(--mimi-x-shadow,0_0_0_4px_var(--mimi-ring-soft))] shadow-[shadow:inset_0_0_0_var(--mimi-border-width,1px)_var(--mimi-border)] border-[color:var(--mimi-border)] variant="outline"'`,
    );
    expect(ok).toEqual([]);
  });

  it('encuentra los archivos de los componentes y los blocks', () => {
    expect(files).toContain('components/button/button.variants.ts');
    expect(files.some((f) => f.startsWith('blocks/'))).toBe(true);
  });

  it('ningún archivo fija un grosor de borde, una sombra o un anillo sin variable', () => {
    const found = files.flatMap((f) =>
      widthsFixed(widthsRead(f))
        .filter((hit) => !(`${f}:${hit.split(': ')[1]}` in WIDTHS_EXCEPTIONS))
        .map((hit) => `${f}: ${hit}`),
    );
    expect(found).toEqual([]);
  });

  it('los tokens de grosor de cada componente heredan de los globales (sin respaldo fijo)', () => {
    const fixedFallback = /var\(--mimi-[a-z0-9-]+-(border-width|focus-ring-width),\s*\d/g;
    const found = files.flatMap((f) =>
      [...widthsRead(f).matchAll(fixedFallback)].map((m) => `${f}: ${m[0]}`),
    );
    expect(found).toEqual([]);
  });

  it('cada excepción tiene su motivo y sigue haciendo falta', () => {
    for (const [key, why] of Object.entries(WIDTHS_EXCEPTIONS)) {
      expect(why.length, key).toBeGreaterThan(20);
      const [file, cls] = [key.slice(0, key.lastIndexOf(':')), key.slice(key.lastIndexOf(':') + 1)];
      expect(widthsRead(file), key).toContain(cls);
    }
  });
});

describe('theme-base.css: grosores y sombra de los campos', () => {
  const css = widthsRead('theme/theme-base.css');
  const light = widthsVars(css, ':root');

  it('los valores por defecto no cambian el aspecto', () => {
    expect(light.get('border-width')).toBe('1px');
    expect(light.get('focus-ring-width')).toBe('3px');
    // La línea de luz (0.10.0), escrita una sola vez: la 0.12.0 tenía además un valor sin efecto.
    // Nunca `none`: el anillo de foco va en el mismo `box-shadow` y dejaría de pintarse.
    const shadows = [...css.matchAll(/^ {2}--mimi-shadow-field:\s*([^;]+);/gm)].map((m) => m[1]);
    expect(shadows).toEqual(['var(--mimi-top-light)']);
    expect(css).not.toMatch(/--mimi-top-light:\s*none/);
  });

  it('el oscuro no los cambia (son grosores, no colores)', () => {
    const dark = widthsVars(css, '.dark');
    for (const name of ['border-width', 'focus-ring-width', 'shadow-field']) {
      expect(dark.has(name), name).toBe(false);
    }
  });

  it('el halo y el contorno de foco compartidos salen del mismo ancho', () => {
    expect(light.get('focus-ring')).toBe(
      '0 0 0 var(--mimi-focus-ring-width) var(--mimi-ring-soft)',
    );
    expect(light.get('focus-outline')).toBe(
      'calc(var(--mimi-focus-ring-width) - 1px) solid var(--mimi-ring)',
    );
  });

  it('los tokens de Input heredan de los globales (en las clases, no en :root)', () => {
    expect(light.has('input-border-width')).toBe(false);
    expect(light.has('input-focus-ring-width')).toBe(false);
    const fields = widthsRead('utils/field-styles.ts');
    expect(fields).toContain('var(--mimi-input-border-width,var(--mimi-border-width,1px))');
    expect(fields).toContain('var(--mimi-input-focus-ring-width,var(--mimi-focus-ring-width,3px))');
    expect(fields).not.toMatch(/--mimi-input-(border|focus-ring)-width,\d/);
  });

  it('los campos aplican --mimi-shadow-field', () => {
    const uses = [
      'utils/field-styles.ts',
      'components/input/input.variants.ts',
      'components/textarea/textarea.variants.ts',
      'components/input-otp/input-otp.ts',
    ];
    for (const file of uses) {
      expect(widthsRead(file), file).toContain(
        'shadow-[shadow:var(--mimi-shadow-field,0_0_transparent)]',
      );
    }
  });
});
