import type { MimiThemePreset } from '@/components/ui/theme/types';
import { mimiThemeToCss } from '@/components/ui/theme/provider';
import { SITE_PRESETS, type SitePreset } from '../../../../core/site-preset.service';
import { THEME_MODES } from './css-text';
import { ACCENT_CONTROLS, COLOR_CONTROLS, EDITOR_FONTS, edit, fontName } from './editor-controls';
import {
  type EditorTheme,
  type Edits,
  type LoadedTheme,
  changesCss,
  composePreset,
  editsFromCss,
  effectiveValue,
  newTheme,
  presetChanges,
} from './editor-model';
import { EDITOR_TEXT } from './editor-text';
import { type Leaf, readObject } from './object-text';

/** Llevarse el tema: el CSS y el preset tipado, y leer los dos de vuelta. */

type Themes = ReadonlyMap<SitePreset, LoadedTheme>;

const CONSTANT = (id: SitePreset) => `MIMI_THEME_${id.toUpperCase()}`;
const nameOf = (id: SitePreset) => SITE_PRESETS.find((theme) => theme.id === id)!.name;
/** Los que no vienen con Mimi: los copia `ng g mimi-theme <nombre>`. */
export const needsCommand = (id: SitePreset): boolean => ['nube', 'tinta', 'pop'].includes(id);

/** Las letras que la app tiene que instalar: las del tema, sin la de Mimi. */
export function themeFonts(theme: EditorTheme, base: LoadedTheme): readonly string[] {
  const used = ['--mimi-font-sans', '--mimi-font-heading', '--mimi-font-label', '--mimi-font-mono']
    .map((name) => fontName(effectiveValue(theme, base.vars, 'light', name)))
    .map((name) => EDITOR_FONTS.find((font) => font.name === name)?.pkg);
  return [...new Set(used)].filter((pkg): pkg is string => !!pkg && pkg !== EDITOR_FONTS[0].pkg);
}

export interface CodeText {
  /** «Tema de Mimi que parte de Nube.» */
  readonly startsFrom: (theme: string) => string;
  readonly first: (command: string) => string;
  readonly cssUse: string;
  readonly cssPreset: (constant: string) => string;
  readonly presetUse: string;
  readonly fonts: (packages: string) => string;
  readonly constant: string;
}

/** Lo que hace falta antes, en el orden en que se hace. */
function steps(theme: EditorTheme, base: LoadedTheme, text: CodeText): string[] {
  const fonts = themeFonts(theme, base);
  return [
    text.startsFrom(nameOf(theme.base)),
    ...(needsCommand(theme.base) ? [text.first(`ng g mimi-theme ${theme.base}`)] : []),
    ...(fonts.length > 0 ? [text.fonts(fonts.join(', '))] : []),
  ];
}

const whole = (theme: EditorTheme, base: LoadedTheme) =>
  composePreset(base.preset, presetChanges(theme.edits, base));

/** El CSS de lo que cambia, con lo que hay que hacer antes. */
export function cssCode(theme: EditorTheme, base: LoadedTheme, text: CodeText): string {
  const lines = steps(theme, base, text);
  if (theme.base !== 'mimi') lines.push(text.cssPreset(CONSTANT(theme.base)));
  lines.push(text.cssUse);
  return `/* ${lines.join('\n   ')} */\n${changesCss(base.preset, whole(theme, base), true)}`;
}

/** El preset tipado: el de partida y, encima, lo que cambia. */
export function presetCode(theme: EditorTheme, base: LoadedTheme, text: CodeText): string {
  const constant = CONSTANT(theme.base);
  const changes = presetChanges(theme.edits, base) as Record<string, unknown>;
  const from = "from '@/components/ui/theme";
  const imports = needsCommand(theme.base)
    ? [
        `import type { MimiThemePreset } ${from}';`,
        `import { ${constant} } ${from}/${theme.base}';`,
      ]
    : theme.base === 'mimi'
      ? [`import type { MimiThemePreset } ${from}';`]
      : [`import { ${constant}, type MimiThemePreset } ${from}';`];
  const lines = [...steps(theme, base, text), text.presetUse].map((line) => `// ${line}`);
  const start = theme.base === 'mimi' ? [] : [`  ...${constant},`];
  const body = [...start, ...entries(changes, base.preset as Record<string, unknown>, constant, 1)];
  return [
    ...lines,
    ...imports,
    '',
    `export const ${text.constant}: MimiThemePreset = {`,
    ...body,
    '};',
    '',
  ].join('\n');
}

function entries(
  values: Record<string, unknown>,
  base: Record<string, unknown> | undefined,
  path: string,
  depth: number,
): string[] {
  const pad = '  '.repeat(depth);
  return Object.entries(values).flatMap(([name, value]) => {
    const key = /^[a-z]\w*$/i.test(name) ? name : quote(name);
    if (typeof value !== 'object' || value === null) {
      return [`${pad}${key}: ${typeof value === 'string' ? quote(value) : String(value)},`];
    }
    const own = base?.[name] as Record<string, unknown> | undefined;
    // `components` puede faltar en el tipo: dentro de él, con `?.`.
    const next = depth === 1 ? `${path}.${name}` : `${path}?.${name}`;
    const spread = own && Object.keys(own).length > 0 ? [`${pad}  ...${next},`] : [];
    const inner = entries(value as Record<string, unknown>, own, next, depth + 1);
    return [`${pad}${key}: {`, ...spread, ...inner, `${pad}},`];
  });
}

/** Como lo escribe Prettier: comillas simples, salvo que el texto las lleve. */
const quote = (text: string): string =>
  text.includes("'") && !text.includes('"')
    ? `"${text}"`
    : `'${text.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;

// ── Pegar ─────────────────────────────────────────────────────────────────────────────

export interface Pasted {
  readonly theme: EditorTheme;
  /** Cuántos valores se leyeron. */
  readonly read: number;
  /** Lo que no se entendió, para decirlo. */
  readonly unknown: readonly string[];
}

/** Más que esto no es un tema. */
const MAX_TEXT = 200_000;

/**
 * Lee un tema pegado, en CSS o como preset, siempre como texto: nada se ejecuta ni llega a la página
 * sin pasar por `safeValue`. Con el tema de partida escrito, empieza de él; las variables sueltas se
 * suman a lo que hay. `null` si no hay nada que leer.
 */
export function readThemeCode(raw: string, current: EditorTheme, themes: Themes): Pasted | null {
  const text = raw.slice(0, MAX_TEXT);
  const code = text.replace(/\/\*[\s\S]*?(?:\*\/|$)/g, ' ').replace(/(^|\s)\/\/.*$/gm, ' ');
  const isPreset =
    /MIMI_THEME_|MimiThemePreset|provideMimiTheme/.test(code) || /^\s*[({]/.test(code);
  return isPreset ? readPreset(code, current, themes) : readCss(text, current, themes);
}

/** El tema de partida que dice el comentario de lo copiado. */
function baseInComment(text: string): SitePreset | null {
  const comment = /\/\*([\s\S]*?)(?:\*\/|$)/.exec(text)?.[1] ?? '';
  const isMimi = [EDITOR_TEXT.es, EDITOR_TEXT.en].some(({ code }) =>
    comment.includes(code.startsFrom('Mimi')),
  );
  const id =
    /MIMI_THEME_([A-Z]+)/.exec(comment)?.[1].toLowerCase() ?? (isMimi ? 'mimi' : undefined);
  return SITE_PRESETS.find((theme) => theme.id === id)?.id ?? null;
}

function readCss(text: string, current: EditorTheme, themes: Themes): Pasted | null {
  const named = baseInComment(text);
  const base = themes.get(named ?? current.base)!;
  const { edits, unknown } = editsFromCss(text, base.vars);
  const read = count(edits);
  if (read === 0 && unknown.length === 0 && !named) return null;
  const start = named ? newTheme(named) : current;
  return { theme: withOwn(join(start.edits, edits), base), read, unknown };
}

function readPreset(code: string, current: EditorTheme, themes: Themes): Pasted | null {
  const parsed = readObject(code);
  if (!parsed) return null;
  const unknown = [...parsed.unknown];
  const found = SITE_PRESETS.find((theme) => parsed.spreads.includes(CONSTANT(theme.id)));
  const other = parsed.spreads.filter((name) => !found || name !== CONSTANT(found.id));
  unknown.push(...other.map((name) => `...${name}`));
  const base = themes.get(found?.id ?? 'mimi')!;

  // Cada valor por su cuenta: así se sabe cuál no se entendió. El tema usa los que sí.
  let preset: MimiThemePreset = {};
  let read = 0;
  for (const leaf of parsed.leaves) {
    const one = nest(leaf);
    const css = mimiThemeToCss(one);
    const result = editsFromCss(css, NOTHING);
    if (!css || result.unknown.length > 0) {
      unknown.push(`${leaf.path.join('.')}: ${String(leaf.value)}`.slice(0, 80));
      continue;
    }
    read++;
    preset = composePreset(preset, one);
  }
  if (read === 0 && unknown.length === 0 && !found) return null;
  const css = changesCss(base.preset, composePreset(base.preset, preset));
  return { theme: withOwn(editsFromCss(css, base.vars).edits, base), read, unknown };
}
const NOTHING = { light: new Map<string, string>(), dark: new Map<string, string>() };

const nest = ({ path, value }: Leaf): MimiThemePreset =>
  path.reduceRight<unknown>((inner, key) => ({ [key]: inner }), value) as MimiThemePreset;

const join = (a: Edits, b: Edits): Edits => ({
  light: { ...a.light, ...b.light },
  dark: { ...a.dark, ...b.dark },
});
const count = (edits: Edits) =>
  new Set([...Object.keys(edits.light), ...Object.keys(edits.dark)]).size;

/**
 * Los colores cambiados aparte: los que no son los que daría el principal. Así siguen quietos cuando
 * después se cambia el principal.
 */
export function withOwn(edits: Edits, base: LoadedTheme): EditorTheme {
  const start = newTheme(base.id);
  const color = (mode: 'light' | 'dark') => edits[mode]['--mimi-primary'] ?? null;
  const followed = edit.primary(start, base, { light: color('light'), dark: color('dark') });
  const own = [...COLOR_CONTROLS, ...ACCENT_CONTROLS]
    .map(({ name }) => name)
    .filter(
      (name) =>
        name !== '--mimi-primary' &&
        THEME_MODES.some((mode) => edits[mode][name] !== followed.edits[mode][name]),
    );
  return { ...start, edits, own };
}
