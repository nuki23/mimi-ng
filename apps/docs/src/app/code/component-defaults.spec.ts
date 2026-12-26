import { COMPONENT_TOKENS, type CssVariable, type TokenComponent } from './component-tokens';
import { readLib, source, themeBase } from './component-tokens.testing';

/**
 * Los valores por defecto de las tablas «Variables CSS», contra los que da el tema «Mimi»
 * (24/12/2026: los altos seguían siendo los de antes de la 0.10.0). Se resuelve cada `var(…)` del
 * código de ui-core con las variables de `theme-base.css`, en los tres tamaños, y se anota qué vale
 * cada variable de la tabla cuando el usuario no la define. Un valor suelto es el de `md`.
 */

type Env = Readonly<Record<string, string>>;
type Size = 'sm' | 'md' | 'lg';
const SIZES: readonly Size[] = ['sm', 'md', 'lg'];

/** Lo que vale una variable sin definir: el resultado, a qué variable llega y por cuáles pasa. */
interface Found {
  value: string;
  first: string | null;
  through: ReadonlySet<string>;
}

/** Sin valor: la propiedad que la lee no se aplica. */
const NONE = '∅';

const closing = (text: string, open: number): number => {
  let depth = 0;
  for (let i = open; i < text.length; i++) {
    if (text[i] === '(') depth++;
    if (text[i] === ')' && --depth === 0) return i;
  }
  return -1;
};

/** `--x, respaldo` → el nombre y el respaldo (sin partir las comas de dentro de un paréntesis). */
const split = (inner: string): [string, string | undefined] => {
  let depth = 0;
  for (let i = 0; i < inner.length; i++) {
    if (inner[i] === '(') depth++;
    if (inner[i] === ')') depth--;
    if (inner[i] === ',' && !depth) return [inner.slice(0, i).trim(), inner.slice(i + 1).trim()];
  }
  return [inner.trim(), undefined];
};

/** Las reglas de primer nivel de theme-base.css: `:root`, `[data-size=…]`, `.dark` y utilidades. */
const RULES = [
  ...themeBase
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .matchAll(/^([^\s@{}][^{};]*|@utility [\w-]+) \{([\s\S]*?)^\}/gm),
].map(([, selector, body]) => ({
  selectors: selector.split(',').map((s) => s.trim()),
  variables: Object.fromEntries(
    [...body.matchAll(/(--mimi-[a-z0-9-]+):\s*([^;]+);/g)].map((m) => [
      m[1],
      m[2].replace(/\s+/g, ' ').trim(),
    ]),
  ),
}));

/** Las variables que valen en un control de ese tamaño, en claro o en oscuro. */
function environment(size: Size, dark = false): Env {
  const wanted = [
    ':root',
    ...(dark ? ['.dark'] : []),
    `[data-size='${size}']`,
    '@utility mimi-shape',
    '@utility mimi-list-shape',
  ];
  const all = Object.assign(
    {},
    ...wanted.flatMap((selector) =>
      RULES.filter((rule) => rule.selectors.includes(selector)).map((rule) => rule.variables),
    ),
  ) as Record<string, string>;
  return Object.fromEntries(Object.entries(all).filter(([, value]) => value !== 'initial'));
}
const LIGHT = Object.fromEntries(SIZES.map((s) => [s, environment(s)])) as Record<Size, Env>;
const DARK = environment('md', true);

/** Las variables que solo reparten el valor por tamaño o por forma: no son un nombre público. */
const ROOT = new Set(
  RULES.filter((r) => r.selectors.includes(':root') && r.selectors[1] !== "[data-size='md']")
    .map((r) => Object.keys(r.variables))
    .flat(),
);

/** Resuelve los `var(…)` de una expresión. `visit` recibe cada variable leída. */
function resolve(expression: string, env: Env, visit?: (name: string, found: Found) => void) {
  const walk = (text: string, through: Set<string>): string => {
    let out = '';
    let from = 0;
    for (;;) {
      const at = text.indexOf('var(', from);
      const end = at < 0 ? -1 : closing(text, at + 3);
      if (end < 0) return out + text.slice(from);
      const [name, fallback] = split(text.slice(at + 4, end));
      const raw = env[name] ?? fallback;
      const inside = new Set<string>();
      const value = raw === undefined ? NONE : walk(raw, inside);
      visit?.(name, { value, first: raw ? firstName(raw, env) : null, through: inside });
      through.add(name);
      inside.forEach((n) => through.add(n));
      out += text.slice(from, at) + value;
      from = end + 1;
    }
  };
  return walk(expression, new Set());
}

/** La primera variable del tema a la que llega una cadena de respaldos (`secondary`, `radius-card`…). */
function firstName(raw: string, env: Env): string | null {
  if (!raw.startsWith('var(') || closing(raw, 3) !== raw.length - 1) return null;
  const [name, fallback] = split(raw.slice(4, -1));
  if (name in env) return ROOT.has(name) ? name : (firstName(env[name], env) ?? name);
  return fallback ? firstName(fallback, env) : null;
}

/**
 * Las expresiones `var(…)` de un código, las de fuera, con los `_` de Tailwind como espacios. Sin la
 * segunda mitad de una mezcla al 100 %: solo sirve para saber si esa variable está puesta.
 */
function expressions(source: string): string[] {
  const code = source.replace(/_100%,var\(--mimi-[a-z-]+\)\)/g, ')');
  const out: string[] = [];
  let from = 0;
  for (;;) {
    const at = code.indexOf('var(--mimi', from);
    if (at < 0) return out;
    const end = closing(code, at + 3);
    if (end > 0)
      out.push(
        code
          .slice(at, end + 1)
          .replace(/_/g, ' ')
          .replace(/\s+/g, ' '),
      );
    from = end > 0 ? end + 1 : at + 4;
  }
}

/** Un número en px (`rem` × 16, con `calc`, `min` y `max`), o `null` si no es solo una medida. */
function pixels(text: string): number | null {
  const math = text
    .replace(/infinity\s*\*\s*1px/g, '99999')
    .replace(/(\d*\.?\d+)rem/g, (_, n: string) => String(Number(n) * 16))
    .replace(/(\d*\.?\d+)px/g, '$1')
    .replace(/\bcalc\(/g, '(');
  if (!/^(?:min\(|max\(|[\d.()+\-*/, ])+$/.test(math) || !/\d/.test(math)) return null;
  // Varios valores seguidos (un relleno: «5px 10px 5px 6px») no son una medida.
  if (/\d\s+[\d.]/.test(math)) return null;
  const compute = new Function('min', 'max', `return ${math}`) as (
    min: typeof Math.min,
    max: typeof Math.max,
  ) => number;
  return Math.round(compute(Math.min, Math.max) * 1000) / 1000;
}

const canonical = (text: string) => text.replace(/\s+/g, '').replace(/\b0\./g, '.');

/** Una medida en px, o el texto sin espacios. */
const normal = (text: string) => String(pixels(text) ?? canonical(text));

/** Los valores que la tabla dice con palabras: su valor en `sm`, `md` y `lg`. */
const WORDS: Readonly<Record<string, readonly (readonly (string | number)[])[]>> = {
  círculo: [[99999, 99999, 99999]],
  '— (la mitad del alto)': [
    [17, 22, 25],
    [17, 20, 23],
    // Los paneles de Select y Combobox: el radio de su opción + 7.
    [24, 27, 30],
  ],
  '— (el de Input en su tamaño)': [[17, 22, 25]],
  '— (el del campo − 5px)': [[12, 17, 20]],
  '— (el alto del campo − 10px)': [[24, 34, 40]],
  '(alto mínimo − interlineado − 2 bordes) / 2': [[6, 11, 14]],
  '— (no sube)': [[NONE, NONE, NONE]],
  '— (sin línea)': [[NONE, NONE, NONE]],
  'el de Dialog en su size (sm: 360px)': [[420, 420, 420]],
  'el de la densidad': [[0, 0, 0]],
};

/** Los que la tabla abrevia: la expresión entera. */
const SHORT: Readonly<Record<string, readonly string[]>> = {
  '8px (máximo, 36,4 % del lado)': ['min(calc(var(--mimi-radius) * 0.5), 36.4%)'],
  'la del campo': ['var(--mimi-shadow-field)'],
  'el del borde elegido': [
    'color-mix(in srgb, var(--mimi-primary) 100%, var(--mimi-primary-foreground))',
  ],
  // Toolbar: los anillos de «Simple», sin color; el usuario los enciende con `--mimi-toolbar-ring`.
  '— (sin anillo)': [
    '0 0 0 2px color-mix(in oklch, transparent 60%, transparent), 0 0 transparent',
    '0 0 0 2px transparent, 0 0 0 4px transparent, 0 0 transparent',
  ],
  '0 0 0 6px ring-soft + sombra del pulgar': [
    '0 0 0 6px var(--mimi-ring-soft), var(--mimi-shadow-neutral)',
  ],
  '0 0 0 8px ring-soft + sombra del pulgar': [
    '0 0 0 8px var(--mimi-ring-soft), var(--mimi-shadow-neutral)',
  ],
  'shadow-popover, 0 0 0 2px drop': ['var(--mimi-shadow-popover), 0 0 0 2px var(--mimi-ring)'],
  'warning 70 % sobre input': ['color-mix(in oklab, var(--mimi-warning) 70%, var(--mimi-input))'],
  // El 22 %, donde el navegador no deja dar estilo a la barra por partes (Firefox).
  'foreground al 18 %': [
    'color-mix(in oklab, var(--mimi-foreground) 18%, transparent)',
    'color-mix(in oklab, var(--mimi-foreground) 22%, transparent)',
  ],
  'foreground al 32 %': ['color-mix(in oklab, var(--mimi-foreground) 32%, transparent)'],
  'foreground al 16 %': ['color-mix(in oklab, var(--mimi-foreground) 16%, transparent)'],
  '0 1px 3px rgb(0 0 0 / .1), 0 1px 2px -1px rgb(0 0 0 / .1)': [
    '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)',
  ],
  '6px 0 10px -6px oklch(0 0 0 / .25)': [
    'calc(6px * var(--sticky-dir, 1)) 0 10px -6px oklch(0 0 0 / 0.25)',
  ],
};

/** Las que no salen de un `var(…)` con respaldo: cada una, con su propia comprobación abajo. */
const ELSEWHERE = new Set([
  '--mimi-tooltip-delay',
  '--mimi-tabs-spring',
  '--mimi-toggle-group-spring',
]);

const NAMES = new Set(
  Object.values(COMPONENT_TOKENS)
    .flat()
    .map((token) => token.name),
);

/** Por qué el valor de la tabla no es el del tema, o `null` si lo es. */
function problem(
  token: CssVariable,
  found: Readonly<Record<Size, readonly Found[]>>,
  dark: readonly Found[],
): string | null {
  const reached = SIZES.filter((size) => found[size].length);
  const main = reached.includes('md') ? 'md' : reached[0];
  if (!main) return 'nadie la lee';
  const values = [...new Set(found[main].map((f) => normal(f.value)))];
  const real = values.join(' | ');
  const text = token.default;

  const inherits = token.inherits?.split(' ')[0];
  const through = new Set(found[main].flatMap((f) => [...f.through]));
  // Un radio «la mitad del alto» sale también de `--mimi-radius`, por la forma compartida.
  if (inherits && !through.has(inherits)) return `no hereda de ${inherits} (vale ${real})`;

  const words = WORDS[text];
  if (words) {
    const ok = reached.every((size) =>
      found[size].every((f) =>
        words.some((row) => String(row[SIZES.indexOf(size)]) === normal(f.value)),
      ),
    );
    return ok ? null : real;
  }

  const triple = /(\d+) \/ (\d+) \/ (\d+)px/.exec(text);
  if (triple) {
    const wrong = reached.filter((size) =>
      found[size].some(
        (f) => Math.round(pixels(f.value) ?? -1) !== +triple[SIZES.indexOf(size) + 1],
      ),
    );
    return wrong.length ? wrong.map((size) => `${size}: ${found[size][0].value}`).join(', ') : null;
  }

  const expected = (SHORT[text] ?? []).map((css) => normal(resolve(css, LIGHT[main])));
  if (expected.length) {
    return values.every((v) => expected.includes(v)) ? null : real;
  }

  // «24rem (sm: 20rem, lg: 32rem)» o «soft-bg (floating: glass)»: todos los valores, y ninguno más.
  const listed = text
    .replace(/\)$/, '')
    .split(/ \(|, (?=\w+: )/)
    .map((part, i) => (i ? part.slice(part.indexOf(': ') + 2) : part));
  const parts = / \([^)]*: /.test(text) ? listed : [text];
  if (parts.every((part) => /^[a-z][a-z-]*$/.test(part) && `--mimi-${part}` in LIGHT[main])) {
    const firsts = new Set([...found[main], ...dark].map((f) => f.first?.replace('--mimi-', '')));
    const same = firsts.size === parts.length && parts.every((part) => firsts.has(part));
    return same ? null : `${[...firsts].join(' | ')} (${real})`;
  }
  // Una variable de otro componente («input-placeholder»): basta con heredar de ella.
  if (NAMES.has(`--mimi-${text}`) || through.has(`--mimi-${text}`)) {
    return token.inherits === `--mimi-${text}` ? null : real;
  }
  // Un valor escrito, con nombres del tema dentro («0 0 0 4px ring-soft»).
  const css = parts.map((part) =>
    normal(
      resolve(
        part.replace(/(?<![\w-])[a-z][a-z-]+(?![\w(-])/g, (word) =>
          `--mimi-${word}` in LIGHT[main] ? `var(--mimi-${word})` : word,
        ),
        LIGHT[main],
      ),
    ),
  );
  return values.length === css.length && css.every((v) => values.includes(v)) ? null : real;
}

describe('Valores por defecto de las tablas «Variables CSS»', () => {
  it('lee bien el tema: los altos de un control en los tres tamaños', () => {
    const height = SIZES.map((size) => pixels(resolve('var(--mimi-size-height)', LIGHT[size])));
    expect(height).toEqual([34, 44, 50]);
    expect(resolve('var(--mimi-no-existe, var(--mimi-radius))', LIGHT.md)).toBe('1rem');
  });

  for (const component of Object.keys(COMPONENT_TOKENS) as TokenComponent[]) {
    it(`${component}: son los que da el tema «Mimi»`, () => {
      const code = expressions(source(component));
      // El relleno que declara el propio panel (Color Picker): su radio sale de él.
      const padding = /\[--mimi-panel-p:([^\]]+)\]/.exec(source(component))?.[1];
      const own: Env = padding ? { '--mimi-panel-p': padding } : {};
      const found = new Map<string, Record<Size | 'dark', Found[]>>();
      const read = (key: Size | 'dark', env: Env) => {
        const visit = (name: string, value: Found) => {
          if (!found.has(name)) found.set(name, { sm: [], md: [], lg: [], dark: [] });
          found.get(name)![key].push(value);
        };
        // Una variable con valor en el tema que el componente lee sin `var(…)`: `rounded-(--x)`.
        const short = COMPONENT_TOKENS[component].map((t) => t.name).filter((n) => n in env);
        for (const css of [...code, ...short.map((n) => `var(${n})`)]) resolve(css, env, visit);
      };
      for (const size of SIZES) read(size, { ...LIGHT[size], ...own });
      read('dark', { ...DARK, ...own });

      const wrong = COMPONENT_TOKENS[component]
        .filter((token) => !ELSEWHERE.has(token.name))
        .map((token) => {
          const at = found.get(token.name) ?? { sm: [], md: [], lg: [], dark: [] };
          const why = problem(token, at, at.dark);
          return why && `${token.name}: la tabla dice «${token.default}»; en el tema, ${why}`;
        })
        .filter(Boolean);
      expect(wrong).toEqual([]);
    });
  }

  it('Tooltip: el retraso es el del código', () => {
    const token = COMPONENT_TOKENS.tooltip.find((t) => t.name === '--mimi-tooltip-delay')!;
    const delay = /const DEFAULT_DELAY = (\d+)/.exec(source('tooltip'))?.[1];
    expect(token.default).toBe(`${delay}ms`);
  });

  it('Tabs y Toggle Group: sin su curva, la píldora usa la del tema', () => {
    expect(readLib('utils/pill.ts')).toContain('var(--mimi-pill-ease,var(--mimi-ease-glide,');
    for (const component of ['tabs', 'toggleGroup'] as const) {
      const token = COMPONENT_TOKENS[component].find((t) => t.name.endsWith('-spring'))!;
      expect(source(component)).toContain(`[--mimi-pill-ease:var(${token.name})]`);
      expect(token).toMatchObject({ default: 'ease-glide', inherits: '--mimi-ease-glide' });
    }
  });
});
