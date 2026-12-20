/**
 * Las traducciones de las páginas (1.0-22): la configuración en español (`button.page.ts`) es la
 * fuente, y la de otro idioma (`button.page.en.ts`) tiene **la misma forma, pero solo con los
 * textos**: el código, los componentes, los ids y los nombres de las entradas no se repiten. Los
 * arreglos van por posición y los objetos por clave. `translate()` los junta; lo que falte en la
 * traducción queda en español, y `missingTranslations()` (la usan las pruebas) dice qué falta.
 */

/** La forma de una traducción: los mismos campos que `T`, opcionales, con solo los textos. */
export type Translation<T> = T extends string
  ? string
  : T extends (...args: never[]) => unknown
    ? never
    : T extends readonly (infer U)[]
      ? readonly (Translation<U> | undefined)[]
      : T extends object
        ? { readonly [K in keyof T]?: Translation<T[K]> }
        : never;

const isPlain = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' &&
  value !== null &&
  (Object.getPrototypeOf(value) === Object.prototype || Object.getPrototypeOf(value) === null);

/** La configuración con los textos de `en` donde los haya. */
export function translate<T>(es: T, en: Translation<T> | undefined): T {
  if (en === undefined || en === null) return es;
  if (typeof es === 'string') return (typeof en === 'string' ? en : es) as T;
  if (Array.isArray(es)) {
    const list = en as readonly unknown[];
    return es.map((item, i) => translate(item, list[i] as never)) as T;
  }
  if (isPlain(es)) {
    const out: Record<string, unknown> = { ...es };
    for (const [key, value] of Object.entries(en as Record<string, unknown>)) {
      if (key in es) out[key] = translate(es[key], value as never);
    }
    return out as T;
  }
  return es;
}

/**
 * Las claves cuyo texto se traduce. El resto (`code`, `source`, `name` de una entrada, `type`,
 * `selector`, `path`, `id`, `install`…) es código o un nombre propio y queda igual.
 */
export const TRANSLATED_KEYS: ReadonlySet<string> = new Set([
  'lead',
  'title',
  'sentence',
  'note',
  'description',
  'text',
  'points',
  'more',
  'items',
  'summary',
  'label',
  'columns',
  'rows',
  'accessibility',
  'step',
  // Los cuatro campos de una pieza (`doc-page/piece-guide.ts`); `use` son ids y queda igual.
  'purpose',
  'whenToUse',
  'when',
  'keywords',
]);

/** Palabras del español que no aparecen en un valor ni en un tipo de TypeScript. */
const SPANISH_WORDS =
  /[áéíóúñ¿¡]|\b(el|la|los|las|del|de|en|con|sin|para|por|un|una|o|y|su|tono|natural|métodos|opciones)\b/i;

/**
 * Un `name`, un `type` o un `default` de la API que lleva prosa en español (`la del campo`,
 * `'md' (o el del contenedor)`, `label (en la pestaña)`), no solo un valor o un tipo (`'md'`,
 * `false`, `T | null`). Lo que va entre comillas no cuenta: es código.
 */
export function isProseValue(value: string): boolean {
  return SPANISH_WORDS.test(value.replace(/'[^']*'|`[^`]*`|"[^"]*"/g, ''));
}

/** Las claves que son código salvo cuando llevan prosa (`isProseValue`). */
const MIXED_KEYS: ReadonlySet<string> = new Set(['name', 'type', 'default']);

/**
 * Las rutas de los textos de `es` que `en` no traduce (`examples.sizes.0.sentence`). `root`: las
 * claves de la raíz que también se traducen (el `name` de una guía es su título).
 */
export function missingTranslations(
  es: unknown,
  en: unknown,
  { root = [] as readonly string[] } = {},
): string[] {
  const missing: string[] = [];
  const walk = (a: unknown, b: unknown, path: string, translated: boolean): void => {
    if (typeof a === 'string') {
      if (translated && a.trim() && typeof b !== 'string') missing.push(path);
      return;
    }
    if (Array.isArray(a)) {
      const list = Array.isArray(b) ? b : [];
      a.forEach((item, i) => walk(item, list[i], `${path}.${i}`, translated));
      return;
    }
    if (!isPlain(a)) return;
    // Dentro de un objeto, cada clave decide por sí misma (el `more` de un ejemplo es un ejemplo
    // entero: se traducen su título y su frase, no su código).
    const other = isPlain(b) ? b : {};
    for (const [key, value] of Object.entries(a)) {
      const here = path ? `${path}.${key}` : key;
      const prose =
        TRANSLATED_KEYS.has(key) ||
        (!path && root.includes(key)) ||
        (MIXED_KEYS.has(key) && typeof value === 'string' && isProseValue(value));
      walk(value, other[key], here, prose);
    }
  };
  walk(es, en, '', false);
  return missing;
}
