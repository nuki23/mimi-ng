import { SITE_PRESETS, type SitePreset } from '../../../../core/site-preset.service';
import { ACCENT_CONTROLS, COLOR_CONTROLS, changeCount } from './editor-controls';
import { type EditorTheme, type LoadedTheme, newTheme, safeEdits } from './editor-model';

/**
 * El tema en la dirección (`#t=…`) y en el navegador, con el mismo texto. Lo que llega es de fuera:
 * se lee como datos y solo quedan variables conocidas con un valor de su tipo (`safeEdits`).
 */

export const EDITOR_STORAGE_KEY = 'mimi-docs-editor-theme';
const HASH = '#t=';
/** Más largo que esto no es un tema: el que lleva todo cambiado mide unas seis veces menos. */
const MAX_LENGTH = 60_000;
const PREFIX = '--mimi-';

/** Los colores con su propio control: los únicos que pueden ir aparte del principal. */
const OWN = new Set([...COLOR_CONTROLS, ...ACCENT_CONTROLS].map(({ name }) => name));

/** Lo que se guarda: `b`, el tema de partida; `l` y `d`, claro y oscuro; `o`, los colores aparte. */
interface Packed {
  readonly b: string;
  readonly l: Readonly<Record<string, string>>;
  readonly d: Readonly<Record<string, string>>;
  readonly o: readonly string[];
}

const short = (name: string) => name.slice(PREFIX.length);
const pack = (values: Readonly<Record<string, string>>) =>
  Object.fromEntries(Object.entries(values).map(([name, value]) => [short(name), value]));

/** El tema como texto para una dirección; vacío si es Mimi tal como viene. */
export function packTheme(theme: EditorTheme): string {
  if (theme.base === 'mimi' && changeCount(theme) === 0) return '';
  const data: Packed = {
    b: theme.base,
    l: pack(theme.edits.light),
    d: pack(theme.edits.dark),
    o: theme.own.map(short),
  };
  const bytes = new TextEncoder().encode(JSON.stringify(data));
  const binary = Array.from(bytes, (byte) => String.fromCharCode(byte)).join('');
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

/** El tema de un texto de fuera, o `null` si no lo es. Lo que no se conoce, se ignora. */
export function unpackTheme(
  text: string,
  themes: ReadonlyMap<SitePreset, LoadedTheme>,
): EditorTheme | null {
  if (!text || text.length > MAX_LENGTH || !/^[\w-]+$/.test(text)) return null;
  let data: unknown;
  try {
    const binary = atob(text.replace(/-/g, '+').replace(/_/g, '/'));
    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
    data = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes));
  } catch {
    return null;
  }
  if (typeof data !== 'object' || data === null) return null;
  const { b, l, d, o } = data as Record<keyof Packed, unknown>;
  const base = SITE_PRESETS.find((theme) => theme.id === b);
  if (!base) return null;
  const edits = safeEdits({ light: long(l), dark: long(d) }, themes.get(base.id)!.vars);
  const own = Array.isArray(o)
    ? [...new Set(o)]
        .map((name) => (typeof name === 'string' ? PREFIX + name : ''))
        .filter((name) => OWN.has(name))
    : [];
  return { ...newTheme(base.id), edits, own };
}

const long = (values: unknown): Record<string, unknown> =>
  typeof values === 'object' && values !== null && !Array.isArray(values)
    ? Object.fromEntries(Object.entries(values).map(([name, value]) => [`${PREFIX}${name}`, value]))
    : {};

/** Lo que lleva la dirección; `null` si no lleva un tema. */
export const themeInHash = (hash: string): string | null =>
  hash.startsWith(HASH) ? hash.slice(HASH.length) : null;

/** Guarda el tema en el navegador y en la dirección, sin sumar un paso a «Atrás». */
export function saveTheme(window: Window, theme: EditorTheme, inAddress = true): void {
  const text = packTheme(theme);
  const { hash, pathname, search } = window.location;
  // Otra ancla no es de aquí: se deja.
  if (inAddress && (text || themeInHash(hash) !== null)) {
    const next = text ? HASH + text : '';
    if (next !== hash) {
      window.history.replaceState(window.history.state, '', pathname + search + next);
    }
  }
  try {
    if (text) window.localStorage.setItem(EDITOR_STORAGE_KEY, text);
    else window.localStorage.removeItem(EDITOR_STORAGE_KEY);
  } catch {
    // Sin acceso a localStorage: queda en la dirección.
  }
}

export function storedTheme(window: Window): string {
  try {
    return window.localStorage.getItem(EDITOR_STORAGE_KEY) ?? '';
  } catch {
    return '';
  }
}
