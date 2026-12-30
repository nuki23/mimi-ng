import {
  CSP_NONCE,
  DOCUMENT,
  type EnvironmentProviders,
  InjectionToken,
  inject,
  isDevMode,
  makeEnvironmentProviders,
  provideAppInitializer,
} from '@angular/core';
import type { MimiComponentTokens, MimiThemePreset } from './types';

/** id del <style> que genera el tema. */
export const MIMI_THEME_STYLE_ID = 'mimi-theme';

/** Preset registrado con provideMimiTheme(). */
export const MIMI_THEME = new InjectionToken<MimiThemePreset>('MIMI_THEME');

/**
 * Selector de cada modo.
 * - light usa :root:not(.dark): con :root a secas le ganaría al .dark de theme-base.css
 *   (misma especificidad, va después) y el modo oscuro tomaría los colores claros.
 * - dark usa .dark: va después de theme-base.css, así que le gana.
 */
const SELECTORS = {
  any: ':root',
  light: ':root:not(.dark)',
  dark: '.dark',
} as const;

type Scope = keyof typeof SELECTORS;
type TokenValue = string | number | undefined;
type TokenGroup = Partial<Record<string, TokenValue>>;

const kebab = (key: string): string => key.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);

const RADII: Record<string, string> = {
  sm: 'radius-sm',
  card: 'radius-card',
};

/** Las sombras van a --mimi-shadow-*, salvo el glow: glowSuccess → --mimi-glow-success. */
const shadowName = (key: string): string =>
  key.startsWith('glow') ? kebab(key) : `shadow-${kebab(key)}`;

/** Alturas → --mimi-control-*; los demás compartidos, sin prefijo: focusRing → --mimi-focus-ring. */
const CONTROL_SIZES = new Set(['height', 'heightSm', 'heightLg']);
const controlName = (key: string): string =>
  CONTROL_SIZES.has(key) ? `control-${kebab(key)}` : kebab(key);

/** Grupos del preset: en qué modo van y cómo se nombra cada variable (sin el prefijo --mimi-). */
const GROUPS: readonly {
  key: keyof MimiThemePreset;
  scope: Scope;
  name: (key: string) => string;
}[] = [
  { key: 'colors', scope: 'light', name: kebab },
  { key: 'darkColors', scope: 'dark', name: kebab },
  { key: 'shadows', scope: 'light', name: shadowName },
  { key: 'darkShadows', scope: 'dark', name: shadowName },
  { key: 'radii', scope: 'any', name: (k) => RADII[k] ?? `radius-${kebab(k)}` },
  { key: 'fonts', scope: 'any', name: (k) => `font-${kebab(k)}` },
  { key: 'motion', scope: 'any', name: kebab },
  { key: 'effects', scope: 'any', name: (k) => EFFECT_NAMES[k] ?? kebab(k) },
  { key: 'controls', scope: 'any', name: controlName },
];

/** `effects`: las cuatro llaves de la 0.10.0 y su variable; los desenfoques, con su nombre. */
const EFFECT_NAMES: Record<string, string> = {
  glow: 'glow-strength',
  highlightSlide: 'highlight-motion',
  press: 'press-scale',
  motion: 'motion-scale',
};
/** Lo que vale cada llave con `true` y con `false`. */
const EFFECT_SWITCH: Record<string, readonly [on: string, off: string]> = {
  glow: ['1', '0'],
  glowRest: ['1', '0'],
  highlightSlide: ['0.4s', '0s'],
  press: ['0.975', '1'],
  motion: ['1', '0'],
};

/** Tonos cuyo botón sólido tiene su propio color (`--mimi-<tono>-solid`). */
const SOLID_TONES = ['primary', 'success', 'warning', 'info', 'destructive'];

/**
 * Prefijo de las variables de cada componente: button.fontWeight → --mimi-button-font-weight.
 * Desde la 0.9.0, el nombre completo del componente (antes `btn`,
 * `number`, `tags`, `upload`, `date`).
 */
const COMPONENT_PREFIX: Record<keyof MimiComponentTokens, string> = {
  button: 'button',
  input: 'input',
  card: 'card',
  avatar: 'avatar',
  switch: 'switch',
  checkbox: 'checkbox',
  formField: 'field',
  separator: 'separator',
  skeleton: 'skeleton',
  badge: 'badge',
  textarea: 'textarea',
  popover: 'popover',
  tooltip: 'tooltip',
  menu: 'menu',
  select: 'select',
  dialog: 'dialog',
  confirm: 'confirm',
  toast: 'toast',
  tabs: 'tabs',
  toolbar: 'toolbar',
  pagination: 'pagination',
  toggleGroup: 'toggle-group',
  progress: 'progress',
  numberInput: 'number-input',
  password: 'password',
  inputMask: 'mask',
  inputOtp: 'otp',
  chip: 'chip',
  tagsInput: 'tags-input',
  slider: 'slider',
  combobox: 'combobox',
  // La familia de fechas comparte un grupo, pero cada variable es de su componente (DATE_NAMES).
  date: 'calendar',
  fileUpload: 'file-upload',
  colorPicker: 'color-picker',
  tree: 'tree',
  sortable: 'sortable',
  command: 'command',
  sheet: 'sheet',
  accordion: 'accordion',
  stepper: 'stepper',
  dataTable: 'table',
  loading: 'loading',
  empty: 'empty',
  radioGroup: 'radio-group',
  scrollArea: 'scrollbar',
  timePicker: 'time-picker',
  rating: 'rating',
  timeline: 'timeline',
  imagePreview: 'image-preview',
  sidebar: 'sidebar',
};

/** `components.date`: el día es de Calendar; el relleno, de Date Picker; los atajos, de Date Range. */
const DATE_NAMES: Record<string, string> = {
  cellSize: 'calendar-cell-size',
  cellRadius: 'calendar-cell-radius',
  padding: 'date-picker-padding',
  presetsWidth: 'date-range-presets-width',
};

/** Caracteres que romperían el CSS o cerrarían la etiqueta <style>. */
const UNSAFE_VALUE = /[;{}<]/;
/** Lo que puede llevar el nombre de una variable. Una clave con `}` metería reglas enteras. */
const SAFE_NAME = /^[-\w\u0080-\uffff]+$/;

/**
 * Lo que se cierra solo: cadenas, `url(…)` sin comillas, comentarios y caracteres escapados. Lo que
 * quede suelto de esos tres (o un paréntesis sin pareja) se tragaría las variables siguientes.
 */
const CLOSED =
  /"(?:[^"\\\n\r\f]|\\[^])*"|'(?:[^'\\\n\r\f]|\\[^])*'|(?<![-\w])url\(\s*(?!["'\s])(?:[^)\\]|\\[^])*\)|\/\*[^]*?\*\/|\\[^]/gi;

/** Las partes de un valor, por sus comas de fuera de paréntesis. `null`: alguno no cierra. */
function topLevelParts(value: string): string[] | null {
  const open: string[] = [];
  const parts: string[] = [];
  let from = 0;
  for (let i = 0; i < value.length; i++) {
    const char = value[i];
    if (char === '(' || char === '[') open.push(char === '(' ? ')' : ']');
    else if (char === ')' || char === ']') {
      if (open.pop() !== char) return null;
    } else if (char === ',' && !open.length) {
      parts.push(value.slice(from, i));
      from = i + 1;
    }
  }
  return open.length ? null : [...parts, value.slice(from)];
}

function isSafeValue(value: string): boolean {
  if (UNSAFE_VALUE.test(value)) return false;
  const rest = value.replace(CLOSED, ' ');
  return !/["'\\]|\/\*/.test(rest) && topLevelParts(rest) !== null;
}

/** Lo que una transición puede seguir animando con movimiento reducido: no mueve ni escala nada. */
const STILL_PROPERTY =
  /^(color|background|background-color|border|border-color|box-shadow|opacity|outline|outline-color|fill|stroke)\s/;

/** La transición del preset sin lo que mueve o escala. */
const stillTransition = (value: string): string =>
  (topLevelParts(value.replace(CLOSED, ' ')) ?? [])
    .map((part) => part.trim())
    .filter((part) => STILL_PROPERTY.test(part))
    .join(', ') || 'none';

/** Convierte el preset en CSS. Devuelve '' si no hay nada que aplicar. Función pura. */
export function mimiThemeToCss(preset: MimiThemePreset): string {
  const declarations: Record<Scope, string[]> = { any: [], light: [], dark: [] };
  /** La última `--mimi-transition` del preset: la que vale. */
  let transition = '';

  const add = (scope: Scope, name: string, value: TokenValue): void => {
    if (value === undefined) return;
    const text = String(value).trim();
    if (text === '') return;
    const problem = !SAFE_NAME.test(name)
      ? 'el nombre no es válido'
      : !isSafeValue(text)
        ? `el valor "${text}" no es seguro`
        : '';
    if (problem) {
      if (isDevMode()) console.warn(`[Mimi] Theme: se ignora --mimi-${name}: ${problem}.`);
      return;
    }
    if (name === 'transition') transition = text;
    declarations[scope].push(`  --mimi-${name}: ${text};`);
  };

  // Las variables sueltas van primero: las propiedades del preset les ganan.
  for (const [name, value] of Object.entries(preset.variables ?? {})) {
    add('any', name.replace(/^--mimi-/, ''), value);
  }
  for (const [name, value] of Object.entries(preset.darkVariables ?? {})) {
    add('dark', name.replace(/^--mimi-/, ''), value);
  }

  add('any', 'radius', preset.radius);

  for (const group of GROUPS) {
    const tokens = preset[group.key] as Record<string, TokenValue | boolean> | undefined;
    for (const [key, value] of Object.entries(tokens ?? {})) {
      const text = typeof value === 'boolean' ? EFFECT_SWITCH[key]?.[value ? 0 : 1] : value;
      add(group.scope, group.name(key), text);
    }
  }

  // Un preset que cambia el color de un tono y no el de su botón sólido: el botón lo sigue.
  for (const [colors, scope] of [
    [preset.colors, 'light'],
    [preset.darkColors, 'dark'],
  ] as const) {
    const tokens = (colors ?? {}) as TokenGroup;
    for (const tone of SOLID_TONES) {
      const own = declarations[scope].some((d) => d.startsWith(`  --mimi-${tone}:`));
      if (!own || tokens[`${tone}Solid`]) continue;
      add(scope, `${tone}-solid`, `var(--mimi-${tone})`);
      add(scope, `${tone}-solid-foreground`, `var(--mimi-${tone}-foreground)`);
    }
  }

  const components = preset.components ?? {};
  for (const component of Object.keys(components) as (keyof MimiComponentTokens)[]) {
    if (!Object.hasOwn(COMPONENT_PREFIX, component)) {
      if (isDevMode())
        console.warn(`[Mimi] Theme: se ignora components.${component}: no es un componente.`);
      continue;
    }
    const tokens = components[component] as TokenGroup | undefined;
    for (const [key, value] of Object.entries(tokens ?? {})) {
      const name =
        (component === 'date' && DATE_NAMES[key]) || `${COMPONENT_PREFIX[component]}-${kebab(key)}`;
      add('any', name, value);
    }
  }

  const blocks = (Object.keys(SELECTORS) as Scope[])
    .filter((scope) => declarations[scope].length > 0)
    .map((scope) => `${SELECTORS[scope]} {\n${declarations[scope].join('\n')}\n}`);

  // El :root del preset le ganaría al prefers-reduced-motion de theme-base.css.
  const hasMotion = declarations.any.some((d) =>
    /--mimi-(press-scale|press-scale-sm|lift|transition|button-press-scale):/.test(d),
  );
  // Lo mismo con cada efecto que ponga el preset (el deslizamiento, la escala del tiempo). La luz no
  // hace falta: `MimiLight` no sigue al puntero, y la de un botón sólido se ve quieta.
  const has = (name: string) => declarations.any.some((d) => d.startsWith(`  --mimi-${name}:`));
  const reduced = [
    ...(hasMotion ? ['press-scale: 1', 'press-scale-sm: 1', 'lift: 0'] : []),
    ...(transition ? [`transition: ${stillTransition(transition)}`] : []),
    ...(has('button-press-scale') ? ['button-press-scale: 1'] : []),
    ...(has('highlight-motion') ? ['highlight-motion: 0s'] : []),
    ...(has('motion-scale') ? ['motion-scale: 0'] : []),
  ];
  if (reduced.length > 0) {
    const lines = reduced.map((line) => `    --mimi-${line};`).join('\n');
    blocks.push(`@media (prefers-reduced-motion: reduce) {\n  :root {\n${lines}\n  }\n}`);
  }

  return blocks.length > 0 ? `${blocks.join('\n')}\n` : '';
}

/**
 * Aplica el preset en un <style id="mimi-theme"> al final del <head>, después del CSS global,
 * para ganarle a theme-base.css. Reutiliza el <style> si ya existe y lo vuelve a mover al
 * final. Un preset vacío lo elimina. Nunca usa estilos en línea: le ganarían a .dark.
 * `nonce`: el de tu política de contenido (CSP), si la tienes; `provideMimiTheme` ya lo pasa.
 */
export function applyMimiTheme(
  document: Document,
  preset: MimiThemePreset | null | undefined,
  nonce?: string | null,
): void {
  const css = mimiThemeToCss(preset ?? {});
  let style = document.getElementById(MIMI_THEME_STYLE_ID);

  if (css === '') {
    style?.remove();
    return;
  }

  if (!style) {
    style = document.createElement('style');
    style.id = MIMI_THEME_STYLE_ID;
  }
  // Antes del contenido: el navegador lo comprueba al insertarlo.
  if (nonce) style.setAttribute('nonce', nonce);
  style.textContent = css;
  document.head.appendChild(style);
}

/** Registra un preset del tema. Opcional: sin él, se usa theme-base.css tal cual. */
export function provideMimiTheme(preset: MimiThemePreset): EnvironmentProviders {
  return makeEnvironmentProviders([
    { provide: MIMI_THEME, useValue: preset },
    provideAppInitializer(() =>
      applyMimiTheme(inject(DOCUMENT), inject(MIMI_THEME), inject(CSP_NONCE, { optional: true })),
    ),
  ]);
}
