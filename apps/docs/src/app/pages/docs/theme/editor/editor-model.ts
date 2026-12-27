import { mimiThemeToCss } from '@/components/ui/theme/provider';
import type { MimiThemePreset } from '@/components/ui/theme/types';
import type { SitePreset } from '../../../../core/site-preset.service';
import { type ThemeMode, type ThemeVars, THEME_MODES, cssBlocks, selectorModes } from './css-text';
import { toHex, toRgb } from './editor-color';
import { presetSlot, safeValue } from './safe-value';

/**
 * El tema del editor: un tema de partida y los valores que cambian, por variable y por modo. Lo que
 * no depende del modo (un radio, una letra) está en los dos. Fácil y Avanzado escriben aquí, así que
 * pasar de uno a otro no pierde nada.
 */
export type Edits = Readonly<Record<ThemeMode, Readonly<Record<string, string>>>>;

export interface EditorTheme {
  readonly base: SitePreset;
  readonly edits: Edits;
  /** Las variables que se cambiaron con su propio control: ya no siguen al color principal. */
  readonly own: readonly string[];
}

export const NO_EDITS: Edits = { light: {}, dark: {} };
export const newTheme = (base: SitePreset): EditorTheme => ({ base, edits: NO_EDITS, own: [] });

/** Un tema de Mimi, listo para usar: su preset y lo que declara cada variable (con la base). */
export interface LoadedTheme {
  readonly id: SitePreset;
  readonly preset: MimiThemePreset;
  readonly vars: ThemeVars;
}

/** Cambia valores en uno o en los dos modos. Lo que queda igual que el tema de partida se quita. */
export function withValues(
  edits: Edits,
  vars: ThemeVars,
  changes: Partial<Record<ThemeMode, Readonly<Record<string, string | undefined>>>>,
): Edits {
  const next = { light: { ...edits.light }, dark: { ...edits.dark } };
  for (const mode of THEME_MODES) {
    for (const [name, value] of Object.entries(changes[mode] ?? {})) {
      const same = value === undefined || sameValue(value, vars[mode].get(name));
      if (same) delete next[mode][name];
      else next[mode][name] = value;
    }
  }
  return next;
}

/** El CSS compilado escribe `oklch(54% .239 292)` donde el preset dice `oklch(0.54 0.239 292)`. */
const normal = (text: string) =>
  text
    .replace(/\s*,\s*/g, ',')
    .replace(/(^|[^\d.])\.(\d)/g, '$10.$2')
    .toLowerCase();
function sameValue(a: string, b: string | undefined): boolean {
  // `initial` en una variable es no tenerla.
  if (b === undefined) return a === 'initial';
  if (normal(a) === normal(b)) return true;
  const [x, y] = [toRgb(a), toRgb(b)];
  return x !== null && y !== null && toHex(x) === toHex(y);
}

export const effectiveValue = (
  theme: EditorTheme,
  vars: ThemeVars,
  mode: ThemeMode,
  name: string,
): string | undefined => theme.edits[mode][name] ?? vars[mode].get(name);

// ── El preset ──────────────────────────────────────────────────────────────────────────

type Tree = Record<string, unknown>;

/** `effects` admite `true` y `false`, que se leen mejor que `'1'` y `'0s'`. */
function presetValue(path: readonly string[], value: string): unknown {
  if (path[0] !== 'effects') return value;
  if (path[1] === 'press') return parseFloat(value) === 1 ? false : parseFloat(value);
  if (path[1] === 'highlightSlide')
    return parseFloat(value) === 0 ? false : value === '0.4s' || value;
  const n = parseFloat(value);
  return n === 0 ? false : n === 1 ? true : n;
}

function setPath(target: Tree, path: readonly string[], value: unknown): void {
  let node = target;
  for (const key of path.slice(0, -1)) node = node[key] = { ...((node[key] as Tree) ?? {}) };
  node[path[path.length - 1]] = value;
}

/**
 * Lo que cambia, con las claves del preset (`colors`, `radii`, `components`…). Lo que no tiene clave
 * va en `variables` y `darkVariables`.
 */
export function presetChanges(edits: Edits, base: LoadedTheme): MimiThemePreset {
  const changes: Tree = {};
  const names = new Set([...Object.keys(edits.light), ...Object.keys(edits.dark)]);
  for (const name of names) {
    const { [name]: light } = edits.light;
    const { [name]: dark } = edits.dark;
    const slot = presetSlot(name);
    if (slot?.paired) {
      const [group, key] = slot.path;
      const darkGroup = `dark${group[0].toUpperCase()}${group.slice(1)}`;
      if (light !== undefined) setPath(changes, [group, key], light);
      if (dark !== undefined) setPath(changes, [darkGroup, key], dark);
      continue;
    }
    if (light !== undefined) {
      if (slot) setPath(changes, slot.path, presetValue(slot.path, light));
      else setPath(changes, ['variables', name], light);
    }
    // `variables` vale en los dos modos: si el oscuro no es igual, se dice aparte.
    const inDark = dark ?? base.vars.dark.get(name) ?? 'initial';
    const declared = name in (base.preset.darkVariables ?? {});
    const needed = dark === undefined ? !declared && inDark !== light : declared || dark !== light;
    if (needed) setPath(changes, ['darkVariables', name], inDark);
  }
  return changes as MimiThemePreset;
}

function merge(base: unknown, changes: unknown): unknown {
  if (typeof changes !== 'object' || changes === null) return changes;
  const out: Tree = { ...((base as Tree) ?? {}) };
  for (const [key, value] of Object.entries(changes)) out[key] = merge(out[key], value);
  return out;
}

/** El tema entero: el de partida con lo que cambia. */
export const composePreset = (base: MimiThemePreset, changes: MimiThemePreset): MimiThemePreset =>
  merge(base, changes) as MimiThemePreset;

// ── El CSS ─────────────────────────────────────────────────────────────────────────────

type Scope = 'any' | 'light' | 'dark' | 'reduced';
type Declared = Record<Scope, Map<string, string>>;

function declared(css: string): Declared {
  const out: Declared = { any: new Map(), light: new Map(), dark: new Map(), reduced: new Map() };
  for (const { selector, at, declarations } of cssBlocks(css)) {
    const modes = selectorModes(selector) ?? [];
    const scope: Scope = at ? 'reduced' : modes.length === 2 ? 'any' : (modes[0] ?? 'any');
    for (const [name, value] of declarations) out[scope].set(name, value);
  }
  return out;
}

/** Los selectores de lo que se copia: con más peso que el tema de partida, que puede ir después. */
const COPY_SELECTORS = {
  any: ':root:root',
  light: ':root:root:not(.dark)',
  dark: ':root:root.dark',
};
/** Los de siempre, para el lienzo (`scopeThemeCss` los cambia por el suyo). */
const ROOT_SELECTORS = { any: ':root', light: ':root:not(.dark)', dark: '.dark' };

/**
 * El CSS de lo que cambia frente al tema de partida. Sale de comparar los dos temas enteros, tal como
 * los escribe `provideMimiTheme`: así copiar el CSS o el preset da lo mismo.
 */
export function changesCss(
  base: MimiThemePreset,
  whole: MimiThemePreset,
  copy: boolean = false,
): string {
  const before = declared(mimiThemeToCss(base));
  const after = declared(mimiThemeToCss(whole));
  const selectors = copy ? COPY_SELECTORS : ROOT_SELECTORS;
  const changed = (scope: Scope) =>
    new Map([...after[scope]].filter(([name, value]) => before[scope].get(name) !== value));
  const any = changed('any');
  const dark = changed('dark');
  // Lo que vale en los dos modos pasaría por encima del oscuro de siempre: se repite.
  for (const name of any.keys()) {
    const value = after.dark.get(name);
    if (value !== undefined) dark.set(name, value);
  }
  const lines = (vars: ReadonlyMap<string, string>, pad = '  ') =>
    [...vars].map(([name, value]) => `${pad}${name}: ${value};`).join('\n');
  const blocks = (
    [
      ['any', any],
      ['light', changed('light')],
      ['dark', dark],
    ] as const
  )
    .filter(([, vars]) => vars.size > 0)
    .map(([scope, vars]) => `${selectors[scope]} {\n${lines(vars)}\n}`);
  // Movimiento reducido gana siempre: si lo que cambia lo toca, se vuelve a decir.
  const reduced = new Map([...after.reduced].filter(([name]) => any.has(name)));
  if (reduced.size > 0) {
    blocks.push(
      `@media (prefers-reduced-motion: reduce) {\n  ${selectors.any} {\n${lines(reduced, '    ')}\n  }\n}`,
    );
  }
  return blocks.length > 0 ? `${blocks.join('\n')}\n` : '';
}

// ── De vuelta: del CSS a los cambios ───────────────────────────────────────────────────

const SOLID_TONES = ['primary', 'success', 'warning', 'info', 'destructive'];

/** Lo que `provideMimiTheme` agrega solo (el botón sólido sigue a su color) no es un cambio. */
function isDerived(name: string, value: string): boolean {
  return SOLID_TONES.some(
    (tone) =>
      (name === `--mimi-${tone}-solid` && value === `var(--mimi-${tone})`) ||
      (name === `--mimi-${tone}-solid-foreground` && value === `var(--mimi-${tone}-foreground)`),
  );
}

/** Lee un CSS de tema como cambios. Lo que no es una variable conocida o segura va en `unknown`. */
export function editsFromCss(css: string, vars: ThemeVars): { edits: Edits; unknown: string[] } {
  const read: Record<ThemeMode, Record<string, string>> = { light: {}, dark: {} };
  const unknown = new Set<string>();
  const blocks = cssBlocks(css);
  for (const { selector, at, declarations } of blocks) {
    if (at.includes('prefers-reduced-motion')) continue;
    // Las líneas sueltas, sin selector, valen en los dos modos.
    const modes = selector === '' ? THEME_MODES : selectorModes(selector);
    if (at || !modes) {
      unknown.add(clip(at || selector));
      continue;
    }
    for (const [name, raw] of declarations) {
      const value = safeValue(name, raw);
      if (value === null) unknown.add(clip(raw ? `${name}: ${raw}` : name));
      else if (!isDerived(name, value)) for (const mode of modes) read[mode][name] = value;
    }
  }
  return { edits: withValues(NO_EDITS, vars, read), unknown: [...unknown] };
}

const clip = (text: string) => (text.length > 80 ? `${text.slice(0, 77)}…` : text);

/** Los cambios guardados o de una dirección: solo lo conocido y seguro. */
export function safeEdits(raw: unknown, vars?: ThemeVars): Edits {
  const read: Record<ThemeMode, Record<string, string>> = { light: {}, dark: {} };
  for (const mode of THEME_MODES) {
    const values = (raw as Record<string, unknown> | null)?.[mode];
    if (typeof values !== 'object' || values === null) continue;
    for (const [name, value] of Object.entries(values)) {
      const safe = safeValue(name, value);
      if (safe !== null) read[mode][name] = safe;
    }
  }
  return vars ? withValues(NO_EDITS, vars, read) : read;
}
