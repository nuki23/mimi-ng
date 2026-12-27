import type { SitePreset } from '../../../../core/site-preset.service';
import type { MimiSize } from '@/components/ui/utils/size';
import { type ThemeMode, type ThemeVars, THEME_MODES } from './css-text';
import {
  type Rgb,
  WHITE,
  bestOn,
  mix,
  ratio,
  rawValue,
  readable,
  themeRgb,
  toHex,
  toRgb,
} from './editor-color';
import { type EditorTheme, type LoadedTheme, effectiveValue, withValues } from './editor-model';

/**
 * Qué variables cambia cada control del editor. Solo las que algún componente lee (lo comprueba
 * `editor-model.spec.ts`): un control sin variable no está.
 */
export type Values = Readonly<Record<string, string>>;
export type ModeValues = Readonly<Record<ThemeMode, Values>>;

const both = (values: Values): ModeValues => ({ light: values, dark: values });

// ── Esquinas ──────────────────────────────────────────────────────────────────────────

export const CORNER_LEVELS = ['straight', 'soft', 'medium', 'round', 'pill'] as const;
export type CornerLevel = (typeof CORNER_LEVELS)[number];
export const CORNER_PARTS = ['button', 'field', 'card', 'badge'] as const;
export type CornerPart = (typeof CORNER_PARTS)[number];

/** Botones y campos, tarjetas e insignias, en px (diseño). */
const CORNERS: Readonly<Record<CornerLevel, Readonly<Record<CornerPart, number>>>> = {
  straight: { button: 0, field: 0, card: 0, badge: 4 },
  soft: { button: 6, field: 6, card: 8, badge: 6 },
  medium: { button: 12, field: 12, card: 16, badge: 999 },
  round: { button: 20, field: 20, card: 24, badge: 999 },
  // Los campos, 28 px y no 999: con más, el panel de Select sería un círculo.
  pill: { button: 999, field: 28, card: 28, badge: 999 },
};
/** Los topes al escribir la medida: con más, el panel de un Select o una tarjeta baja serían óvalos. */
const CORNER_MAX: Readonly<Record<CornerPart, number>> = {
  button: 999,
  field: 28,
  card: 48,
  badge: 999,
};
/** El radio general (menús, opciones, Tabs, casillas) y su tope, por nivel. */
const CORNER_ROOT: Readonly<Record<CornerLevel, readonly [radius: number, max: number]>> = {
  straight: [0, 1],
  soft: [6, 1],
  medium: [12, 1],
  round: [16, 1.25],
  pill: [16, 1.6],
};
/** El nivel que más se parece a cada tema, para el deslizador antes de tocarlo. */
export const THEME_CORNER: Readonly<Record<SitePreset, CornerLevel>> = {
  mimi: 'pill',
  mono: 'pill',
  simple: 'medium',
  nube: 'medium',
  tinta: 'straight',
  pop: 'soft',
};

/** Las variables de las esquinas de una parte. */
export function cornerValues(part: CornerPart, value: string): Values {
  switch (part) {
    case 'button':
      return { '--mimi-button-radius': value };
    case 'field':
      // Textarea, Date Picker, Color Picker y los demás leen la de Input.
      return {
        '--mimi-input-radius': value,
        '--mimi-select-radius': value,
        '--mimi-combobox-radius': value,
        '--mimi-number-input-radius': value,
      };
    case 'card':
      // `-table`: Dialog, Popover, Data Table y Accordion. Su cuerpo va por dentro, 6 px menos.
      return {
        '--mimi-radius-card': value,
        '--mimi-radius-table': value,
        '--mimi-radius-table-body': shrink(value, 6),
      };
    case 'badge':
      return { '--mimi-badge-radius': value, '--mimi-chip-radius': value };
  }
}

function shrink(value: string, px: number): string {
  const n = parseFloat(value);
  if (!Number.isFinite(n)) return value;
  const unit = value.endsWith('rem') ? 'rem' : 'px';
  return `${Math.max(0, round(n - (unit === 'rem' ? px / 16 : px)))}${unit}`;
}
const round = (n: number) => Math.round(n * 10000) / 10000;

export const cornerPart = (part: CornerPart, level: CornerLevel): Values =>
  cornerValues(part, `${CORNERS[level][part]}px`);

/** Un nivel entero (Fácil): las cuatro partes y el radio general. */
export function cornerLevel(level: CornerLevel, vars: ThemeVars): Values {
  const [radius, max] = CORNER_ROOT[level];
  const values: Record<string, string> = {
    '--mimi-radius': `${radius}px`,
    ...Object.assign({}, ...CORNER_PARTS.map((part) => cornerPart(part, level))),
  };
  // En «Simple» no hay tope: cada componente usa el radio general.
  if ((vars.light.get('--mimi-button-radius-max') ?? 'initial') !== 'initial') {
    values['--mimi-button-radius-max'] = String(max);
  }
  // Paneles y opciones con su propio radio (Nube): vuelven a salir del general.
  for (const name of ['--mimi-radius-panel', '--mimi-radius-option']) {
    if ((vars.light.get(name) ?? 'initial') !== 'initial') values[name] = 'initial';
  }
  // Tinta y Pop dejan recto lo redondo (el Switch, los avatares).
  if (level !== 'straight' && vars.light.has('--mimi-radius-full')) {
    values['--mimi-radius-full'] = '9999px';
  }
  return values;
}

// ── Medidas ───────────────────────────────────────────────────────────────────────────

/** Lo que vale una medida cuando el tema no la pone: el respaldo del componente, en px. */
const FALLBACK_PX: Readonly<Record<string, number>> = {
  '--mimi-control-height': 40,
  '--mimi-control-height-sm': 32,
  '--mimi-control-height-lg': 48,
  '--mimi-control-px': 16,
  '--mimi-control-px-sm': 12,
  '--mimi-control-px-lg': 24,
  '--mimi-control-text': 14,
  '--mimi-control-text-sm': 13,
  '--mimi-control-text-lg': 15,
  '--mimi-card-padding': 24,
  '--mimi-card-gap': 16,
  '--mimi-table-row-height': 42,
};

/** Una medida escrita (`12px`, `0.75rem`) en px. */
export const toPx = (value: string): number =>
  parseFloat(value) * (value.trim().endsWith('rem') ? 16 : 1);

/** Una medida del tema en px. */
export function themePx(vars: ThemeVars, name: string): number {
  const raw = rawValue(vars, 'light', name) ?? '';
  // `var(--mimi-control-height-touch, 2.5rem)` en Simple: vale el respaldo.
  const text = /^var\([^,]+,\s*([^)]+)\)$/.exec(raw)?.[1] ?? raw;
  const n = parseFloat(text);
  if (!Number.isFinite(n)) return FALLBACK_PX[name] ?? 0;
  return text.endsWith('rem') ? n * 16 : n;
}

/** Lo que mide una variable en px con los cambios puestos. */
export function valuePx(theme: EditorTheme, { vars }: LoadedTheme, name: string): number {
  const { [name]: own } = theme.edits.light;
  return own === undefined || own === 'initial' ? themePx(vars, name) : toPx(own);
}

/**
 * Las esquinas de una parte en px. Si no tienen su variable salen del radio general, con las cuentas
 * de `theme-base.css` (`mimi-shape`, `--mimi-radius-card`).
 */
export function cornerPx(theme: EditorTheme, base: LoadedTheme, part: CornerPart): number {
  const name = Object.keys(cornerValues(part, '0px'))[0];
  const raw = effectiveValue(theme, base.vars, 'light', name) ?? 'initial';
  if (/^[\d.]+(px|rem)?$/.test(raw)) return toPx(raw);
  if (part === 'badge') return CORNER_MAX.badge;
  const radius = valuePx(theme, base, '--mimi-radius');
  if (part === 'card') {
    return base.id === 'simple' ? Math.min(radius + 4, 24) : Math.min(radius * 1.625, 32);
  }
  const max = parseFloat(effectiveValue(theme, base.vars, 'light', '--mimi-button-radius-max')!);
  if (!Number.isFinite(max)) return radius;
  const half = valuePx(theme, base, '--mimi-control-height') / 2;
  return Math.max(Math.min(half, radius * max), radius - 8);
}

export const rem = (px: number): string => `${round(px / 16)}rem`;

const SIZES = ['', '-sm', '-lg'];
const scaled = (vars: ThemeVars, names: readonly string[], factor: number, step: number) =>
  Object.fromEntries(
    names.map((name) => [name, rem(Math.round((themePx(vars, name) * factor) / step) * step)]),
  );

export const SPACE_FACTORS = { compact: 0.875, normal: 1, wide: 1.125 } as const;
export type SpaceLevel = keyof typeof SPACE_FACTORS;
const SPACE_VARS = [
  ...SIZES.map((size) => `--mimi-control-height${size}`),
  ...SIZES.map((size) => `--mimi-control-px${size}`),
  '--mimi-card-padding',
  '--mimi-card-gap',
  '--mimi-table-row-height',
];
export const TEXT_FACTORS = { small: 0.93, normal: 1, large: 1.08 } as const;
export type TextLevel = keyof typeof TEXT_FACTORS;
const TEXT_VARS = SIZES.map((size) => `--mimi-control-text${size}`);

// ── Bordes, letra y efectos ───────────────────────────────────────────────────────────

export const BORDER_LEVELS = ['0px', '1px', '2px'] as const;
const BORDER_VARS = [
  '--mimi-border-width',
  '--mimi-rim-width',
  '--mimi-box-edge',
  '--mimi-panel-field-width',
];
export const THEME_BORDER: Readonly<Record<SitePreset, string>> = {
  mimi: '1px',
  mono: '1px',
  simple: '1px',
  nube: '1px',
  tinta: '1px',
  pop: '2px',
};

export interface EditorFont {
  readonly name: string;
  readonly stack: string;
  /** El tema del sitio que trae su hoja (`theme-<id>.css`); Outfit es la del sitio. */
  readonly sheet?: SitePreset;
  readonly pkg: string;
}
const SANS = 'ui-sans-serif, system-ui, sans-serif';
const MONO = 'ui-monospace, monospace';
export const EDITOR_FONTS: readonly EditorFont[] = [
  { name: 'Outfit', stack: `'Outfit', ${SANS}`, pkg: '@fontsource/outfit' },
  { name: 'Poppins', stack: `'Poppins', ${SANS}`, sheet: 'nube', pkg: '@fontsource/poppins' },
  {
    name: 'Schibsted Grotesk',
    stack: `'Schibsted Grotesk', ${SANS}`,
    sheet: 'tinta',
    pkg: '@fontsource/schibsted-grotesk',
  },
  { name: 'Unbounded', stack: `'Unbounded', ${SANS}`, sheet: 'pop', pkg: '@fontsource/unbounded' },
  {
    name: 'JetBrains Mono',
    stack: `'JetBrains Mono', ${MONO}`,
    sheet: 'pop',
    pkg: '@fontsource/jetbrains-mono',
  },
  {
    name: 'Spline Sans Mono',
    stack: `'Spline Sans Mono', ${MONO}`,
    sheet: 'tinta',
    pkg: '@fontsource/spline-sans-mono',
  },
];
export const fontName = (stack: string | undefined): string =>
  /^['"]?([^'",]+)/.exec(stack ?? '')?.[1] ?? '';

/** La letra del texto; la de etiquetas, números y botones la sigue si el tema le da otra. */
export function textFont(stack: string, vars: ThemeVars): Values {
  const values: Record<string, string> = { '--mimi-font-sans': stack };
  for (const name of ['--mimi-font-label', '--mimi-font-number', '--mimi-font-button']) {
    if (vars.light.has(name)) values[name] = stack;
  }
  return values;
}

export const EFFECTS = ['glow', 'highlight', 'press', 'motion'] as const;
export type EffectName = (typeof EFFECTS)[number];
/** La variable que dice si el efecto está puesto, y su valor con Sí y con No. */
const EFFECT_VARS: Readonly<Record<EffectName, readonly [name: string, on: string, off: string]>> =
  {
    glow: ['--mimi-glow-strength', '1', '0'],
    highlight: ['--mimi-highlight-motion', '0.4s', '0s'],
    press: ['--mimi-press-scale', '0.975', '1'],
    motion: ['--mimi-motion-scale', '1', '0'],
  };
const GLOW_COLORS = [
  '--mimi-glow-color',
  '--mimi-glow-edge',
  '--mimi-glow-solid',
  '--mimi-glow-solid-edge',
];

function effectValues(effect: EffectName, on: boolean, vars: ThemeVars, mimi: ThemeVars): Values {
  const [name, yes, no] = EFFECT_VARS[effect];
  const values: Record<string, string> = { [name]: on ? yes : no };
  if (effect !== 'glow') return values;
  // «Luz» en No apaga también la de reposo de los botones sólidos.
  values['--mimi-glow-rest'] = on ? '1' : '0';
  // Simple no trae los colores de la luz: los de Mimi.
  for (const color of on ? GLOW_COLORS : []) {
    const own = mimi.light.get(color);
    if (vars.light.get(color) === 'initial' && own) values[color] = own;
  }
  return values;
}

export function effectOn(theme: EditorTheme, vars: ThemeVars, effect: EffectName): boolean {
  const [name, , off] = EFFECT_VARS[effect];
  const value = effectiveValue(theme, vars, 'light', name);
  return value !== undefined && parseFloat(value) !== parseFloat(off);
}

export const EFFECT_LEVELS = ['all', 'few', 'none'] as const;
export type EffectLevel = (typeof EFFECT_LEVELS)[number];
const levelHas = (level: EffectLevel, effect: EffectName) =>
  level === 'all' || (level === 'few' && effect === 'press');

// ── Sombras ───────────────────────────────────────────────────────────────────────────

/** Cada opción es la de un tema de verdad: se copia de su preset. */
export const SHADOW_SOURCES = { soft: 'mimi', color: 'nube', hard: 'pop', none: 'tinta' } as const;
export type ShadowLevel = keyof typeof SHADOW_SOURCES;
const THEME_SHADOW: Readonly<Record<SitePreset, ShadowLevel>> = {
  mimi: 'soft',
  mono: 'soft',
  simple: 'soft',
  nube: 'color',
  tinta: 'none',
  pop: 'hard',
};
const TONES = ['primary', 'success', 'warning', 'info', 'destructive', 'neutral'];
const SHADOW_VARS = [
  '--mimi-shadow-card',
  '--mimi-shadow-popover',
  ...TONES.flatMap((tone) => [`--mimi-shadow-${tone}`, `--mimi-shadow-${tone}-hover`]),
  '--mimi-button-solid-shadow',
  '--mimi-button-outline-shadow',
  '--mimi-top-light',
  '--mimi-shadow-field',
  '--mimi-float-shadow',
];

function shadowValues(source: ThemeVars): ModeValues {
  const pick = (mode: ThemeMode) =>
    Object.fromEntries(SHADOW_VARS.map((name) => [name, source[mode].get(name) ?? 'initial']));
  return { light: pick('light'), dark: pick('dark') };
}

// ── Colores ───────────────────────────────────────────────────────────────────────────

/** Las muestras de Fácil (diseño); en oscuro, un 38 % hacia el blanco. */
export const EASY_COLORS = [
  { id: 'violet', hex: '#793eea' },
  { id: 'blue', hex: '#195bff' },
  { id: 'teal', hex: '#0e7490' },
  { id: 'green', hex: '#15803d' },
  { id: 'orange', hex: '#c2410c' },
  { id: 'red', hex: '#dc2626' },
  { id: 'pink', hex: '#db2777' },
] as const;
export const forDark = (hex: string): string => toHex(mix(WHITE, toRgb(hex)!, 0.38));

export interface ColorControl {
  readonly id: string;
  readonly name: string;
  /** Sobre qué se mira su contraste, y el mínimo. `on`: el color es el fondo y esto va encima. */
  readonly against?: readonly string[];
  readonly min?: 3 | 4.5;
}
/** «Colores» y «Acento y estados» (Avanzado), en el orden del diseño. */
export const COLOR_CONTROLS: readonly ColorControl[] = [
  { id: 'background', name: '--mimi-background' },
  {
    id: 'foreground',
    name: '--mimi-foreground',
    against: ['--mimi-background', '--mimi-card', '--mimi-muted'],
    min: 4.5,
  },
  { id: 'card', name: '--mimi-card' },
  { id: 'muted', name: '--mimi-muted' },
  {
    id: 'mutedForeground',
    name: '--mimi-muted-foreground',
    against: ['--mimi-background', '--mimi-card', '--mimi-muted'],
    min: 4.5,
  },
  { id: 'border', name: '--mimi-border' },
  { id: 'input', name: '--mimi-input', against: ['--mimi-background', '--mimi-card'], min: 3 },
  { id: 'ring', name: '--mimi-ring', against: ['--mimi-background', '--mimi-card'], min: 3 },
];
export const ACCENT_CONTROLS: readonly ColorControl[] = [
  { id: 'primary', name: '--mimi-primary' },
  {
    id: 'primaryForeground',
    name: '--mimi-primary-foreground',
    against: ['--mimi-primary'],
    min: 4.5,
  },
  {
    id: 'brandText',
    name: '--mimi-brand-text',
    against: ['--mimi-background', '--mimi-card'],
    min: 4.5,
  },
  { id: 'destructive', name: '--mimi-destructive' },
  {
    id: 'destructiveText',
    name: '--mimi-destructive-soft-foreground',
    against: ['--mimi-destructive-soft'],
    min: 4.5,
  },
  {
    id: 'successText',
    name: '--mimi-success-soft-foreground',
    against: ['--mimi-success-soft'],
    min: 4.5,
  },
];

/**
 * Las que siguen a un color. Los temas escriben el mismo valor en varias variables (la tarjeta de
 * Nube es también el vidrio de los paneles): cambian las que hoy valen lo mismo, y dentro de una
 * mezcla o una sombra se cambia solo ese color.
 */
const FOLLOWERS: Readonly<Record<string, readonly string[]>> = {
  '--mimi-foreground': [
    '--mimi-card-foreground',
    '--mimi-popover-foreground',
    '--mimi-secondary-foreground',
    '--mimi-accent-foreground',
  ],
  '--mimi-card': [
    '--mimi-popover',
    '--mimi-panel-glass',
    '--mimi-button-outline-bg',
    '--mimi-glass',
    '--mimi-input-background',
    '--mimi-switch-off',
    '--mimi-progress-track',
    '--mimi-toast-tone-bg',
  ],
  '--mimi-muted': ['--mimi-secondary', '--mimi-accent', '--mimi-highlight-bg'],
  '--mimi-border': [
    '--mimi-rim',
    '--mimi-rim-hover',
    '--mimi-glass-border',
    '--mimi-badge-border',
    '--mimi-toast-tone-border',
  ],
  '--mimi-input': [
    '--mimi-input-border',
    '--mimi-panel-field',
    '--mimi-choice-switch-border',
    '--mimi-file-upload-border',
  ],
  '--mimi-ring': [
    '--mimi-input-focus-shadow',
    '--mimi-panel-field-ring',
    '--mimi-input-border-focus',
    '--mimi-button-focus-solid',
  ],
};

/** El hover y el borde de los sólidos, calculados del color (los temas los traen escritos). */
const solidOf = (tone: string): Values => ({
  [`--mimi-${tone}-solid-hover`]: `color-mix(in srgb, var(--mimi-${tone}) 96%, #fff)`,
});

/** Todo lo que cambia con el color principal en un modo. */
export function primaryValues(
  color: Rgb,
  mode: ThemeMode,
  { id, vars, preset }: LoadedTheme,
): Values {
  const at = (name: string) => themeRgb(vars, mode, name) ?? (mode === 'light' ? WHITE : INKY);
  const backs = [at('--mimi-background'), at('--mimi-card')];
  const own = themeRgb(vars, mode, '--mimi-primary-foreground');
  const over = own && ratio(own, color) >= 4.6 ? own : bestOn(color);
  const text = toHex(over);
  const values: Record<string, string> = {
    '--mimi-primary': toHex(color),
    '--mimi-primary-foreground': own === over ? vars[mode].get('--mimi-primary-foreground')! : text,
  };
  const presetHas = (name: string) =>
    name in (preset.variables ?? {}) || name in (preset.darkVariables ?? {});
  if (presetHas('--mimi-primary-solid-hover')) Object.assign(values, solidOf('primary'));

  // El amarillo de Pop no es su color de texto, de foco ni de lo elegido: ahí no cambia nada más.
  if (id === 'pop') {
    const yellow = vars[mode].get('--mimi-primary')!;
    for (const name of ['--mimi-thumb', '--mimi-secondary-hover']) {
      const value = vars[mode].get(name);
      if (value) values[name] = value.replaceAll(yellow, 'var(--mimi-primary)');
    }
    return values;
  }

  const ring = toHex(readable(color, backs, 3));
  values['--mimi-ring'] = ring;
  values['--mimi-brand-text'] = toHex(readable(color, [...backs, at('--mimi-muted')], 4.5));
  // Como texto (lo elegido, Tree, Button link): sobre la página, la tarjeta y su fondo suave.
  const tinted = [...backs, ...backs.map((back) => mix(color, back, 0.2))];
  const readableText = toHex(readable(color, tinted, 4.5));
  if (id === 'tinta') {
    // En Tinta lo elegido va relleno.
    Object.assign(values, {
      '--mimi-selected-bg': toHex(color),
      '--mimi-selected-border': toHex(color),
      '--mimi-selected-over': toHex(color),
      '--mimi-mark-bg': toHex(color),
      '--mimi-selected-fg': text,
      '--mimi-selected-muted': text,
      '--mimi-primary-text': readableText,
      '--mimi-primary-solid-hover': toHex(color),
      '--mimi-primary-solid-border': toHex(color),
      '--mimi-primary-edge': ring,
    });
    return values;
  }
  values['--mimi-selected-fg'] = readableText;
  values['--mimi-primary-text'] = readableText;
  // Lo elegido lleva un borde de 3:1: con un color muy claro (o muy oscuro), el del foco.
  if (Math.min(...tinted.map((back) => ratio(color, back))) < 4.6) {
    values['--mimi-selected-border'] = ring;
    values['--mimi-primary-edge'] = ring;
  }
  if (id === 'nube') {
    const amount = mode === 'light' ? '12%' : '18%';
    values['--mimi-selected-bg'] = `color-mix(in srgb, var(--mimi-primary) ${amount}, transparent)`;
    values['--mimi-primary-hover'] = 'color-mix(in srgb, var(--mimi-primary) 96%, #fff)';
    values['--mimi-input-focus-shadow'] = `0 0 0 1px ${ring}`;
  }
  return values;
}
const INKY: Rgb = [20, 18, 26];

/** Todas las que puede tocar el color principal: al volver al del tema, se quitan. */
const PRIMARY_VARS = [
  '--mimi-primary',
  '--mimi-primary-foreground',
  '--mimi-primary-hover',
  '--mimi-primary-solid-hover',
  '--mimi-primary-solid-border',
  '--mimi-primary-text',
  '--mimi-primary-edge',
  '--mimi-ring',
  '--mimi-brand-text',
  '--mimi-selected-bg',
  '--mimi-selected-fg',
  '--mimi-selected-border',
  '--mimi-selected-over',
  '--mimi-selected-muted',
  '--mimi-mark-bg',
  '--mimi-input-focus-shadow',
  '--mimi-thumb',
  '--mimi-secondary-hover',
];

// ── Cambiar el tema ───────────────────────────────────────────────────────────────────

/** Deja un grupo de variables con estos valores (sin valores: el del tema de partida). */
function put(
  theme: EditorTheme,
  { vars }: LoadedTheme,
  names: readonly string[],
  values: Partial<ModeValues>,
  own?: { add?: readonly string[]; drop?: readonly string[] },
): EditorTheme {
  const changes = Object.fromEntries(
    THEME_MODES.filter((mode) => values[mode]).map((mode) => [
      mode,
      { ...Object.fromEntries(names.map((name) => [name, undefined])), ...values[mode] },
    ]),
  );
  const owned = new Set([...theme.own, ...(own?.add ?? [])]);
  own?.drop?.forEach((name) => owned.delete(name));
  return { ...theme, edits: withValues(theme.edits, vars, changes), own: [...owned] };
}

const CORNER_VARS = [
  '--mimi-radius',
  '--mimi-button-radius-max',
  '--mimi-radius-panel',
  '--mimi-radius-option',
  '--mimi-radius-full',
  ...CORNER_PARTS.flatMap((part) => Object.keys(cornerValues(part, '0px'))),
];

/** Los cambios que hace cada control. Cada función devuelve el tema nuevo; no guarda nada. */
export const edit = {
  corners: (theme: EditorTheme, base: LoadedTheme, level: CornerLevel | null): EditorTheme =>
    put(theme, base, CORNER_VARS, both(level ? cornerLevel(level, base.vars) : {})),

  corner: (
    theme: EditorTheme,
    base: LoadedTheme,
    part: CornerPart,
    value: string | null,
  ): EditorTheme =>
    put(
      theme,
      base,
      Object.keys(cornerValues(part, '0px')),
      both(value === null ? {} : cornerValues(part, value)),
    ),

  /** Una medida para las cuatro partes a la vez (Fácil). `null`: las del tema. */
  allCorners: (theme: EditorTheme, base: LoadedTheme, value: string | null): EditorTheme => {
    if (value === null) return edit.corners(theme, base, null);
    const px = toPx(value);
    // Los paneles de los campos y las tarjetas no pasan de su tope: con más, serían un círculo.
    const capped = (max: number) => (px > max ? `${max}px` : value);
    const root = both({ '--mimi-radius': capped(16) });
    return CORNER_PARTS.reduce(
      (next, part) => edit.corner(next, base, part, capped(CORNER_MAX[part])),
      put(theme, base, CORNER_VARS, root),
    );
  },

  space: (theme: EditorTheme, base: LoadedTheme, level: SpaceLevel): EditorTheme =>
    put(
      theme,
      base,
      SPACE_VARS,
      both(level === 'normal' ? {} : scaled(base.vars, SPACE_VARS, SPACE_FACTORS[level], 1)),
    ),

  text: (theme: EditorTheme, base: LoadedTheme, level: TextLevel): EditorTheme =>
    put(
      theme,
      base,
      TEXT_VARS,
      both(level === 'normal' ? {} : scaled(base.vars, TEXT_VARS, TEXT_FACTORS[level], 0.5)),
    ),

  borders: (theme: EditorTheme, base: LoadedTheme, width: string | null): EditorTheme => {
    // En «Simple» algunas cajas no llevan borde: siguen sin él.
    const used = BORDER_VARS.filter((n) => (base.vars.light.get(n) ?? 'initial') !== 'initial');
    const values = width === null ? {} : Object.fromEntries(used.map((name) => [name, width]));
    return put(theme, base, BORDER_VARS, both(values));
  },

  shadows: (
    theme: EditorTheme,
    base: LoadedTheme,
    source: LoadedTheme,
    level: ShadowLevel,
  ): EditorTheme =>
    put(
      theme,
      base,
      SHADOW_VARS,
      THEME_SHADOW[base.id] === level ? both({}) : shadowValues(source.vars),
    ),

  effect: (
    theme: EditorTheme,
    base: LoadedTheme,
    mimi: LoadedTheme,
    effect: EffectName,
    on: boolean,
  ): EditorTheme => {
    const names = [EFFECT_VARS[effect][0]];
    if (effect === 'glow') names.push('--mimi-glow-rest', ...GLOW_COLORS);
    return put(theme, base, names, both(effectValues(effect, on, base.vars, mimi.vars)));
  },

  effects: (
    theme: EditorTheme,
    base: LoadedTheme,
    mimi: LoadedTheme,
    level: EffectLevel,
  ): EditorTheme =>
    EFFECTS.reduce((t, name) => edit.effect(t, base, mimi, name, levelHas(level, name)), theme),

  /** La letra de todo (Fácil). */
  font: (theme: EditorTheme, base: LoadedTheme, stack: string): EditorTheme =>
    edit.titleFont(edit.textFont(theme, base, stack), base, stack),

  textFont: (theme: EditorTheme, base: LoadedTheme, stack: string): EditorTheme =>
    put(theme, base, [], both(textFont(stack, base.vars))),

  titleFont: (theme: EditorTheme, base: LoadedTheme, stack: string): EditorTheme => {
    // Si el tema no tiene letra de títulos y es la del texto, no hace falta decirla.
    const text = effectiveValue(theme, base.vars, 'light', '--mimi-font-sans');
    const plain = !base.vars.light.has('--mimi-font-heading') && text === stack;
    return put(
      theme,
      base,
      ['--mimi-font-heading'],
      both(plain ? {} : { '--mimi-font-heading': stack }),
    );
  },

  /** El color principal en los modos que se digan; lo que lo sigue, salvo lo cambiado aparte. */
  primary: (
    theme: EditorTheme,
    base: LoadedTheme,
    colors: Partial<Record<ThemeMode, string | null>>,
  ): EditorTheme => {
    const free = PRIMARY_VARS.filter((name) => !theme.own.includes(name));
    const values: Partial<Record<ThemeMode, Values>> = {};
    for (const mode of THEME_MODES) {
      if (!(mode in colors)) continue;
      const rgb = colors[mode] ? toRgb(colors[mode]) : null;
      const all = rgb ? primaryValues(rgb, mode, base) : {};
      values[mode] = Object.fromEntries(
        Object.entries(all).filter(([name]) => free.includes(name)),
      );
    }
    return put(theme, base, free, values);
  },

  /** Un color de Avanzado, en un modo. `null`: el del tema. */
  color: (
    theme: EditorTheme,
    base: LoadedTheme,
    name: string,
    mode: ThemeMode,
    value: string | null,
  ): EditorTheme => {
    if (name === '--mimi-primary') return edit.primary(theme, base, { [mode]: value });
    const followers = (FOLLOWERS[name] ?? []).filter((n) => !theme.own.includes(n));
    const names = [name, ...followers];
    if (name === '--mimi-destructive') names.push('--mimi-destructive-foreground');
    if (value === null) return put(theme, base, names, { [mode]: {} }, { drop: [name] });
    const values: Record<string, string> = { [name]: value };
    const before = base.vars[mode].get(name);
    for (const follower of followers) {
      const own = base.vars[mode].get(follower);
      if (before && own?.includes(before)) values[follower] = own.replaceAll(before, value);
    }
    const rgb = toRgb(value);
    if (name === '--mimi-destructive' && rgb) {
      values['--mimi-destructive-foreground'] = toHex(bestOn(rgb));
    }
    return put(theme, base, names, { [mode]: values }, { add: [name] });
  },

  measure: (
    theme: EditorTheme,
    base: LoadedTheme,
    names: readonly string[],
    value: string | null,
  ): EditorTheme =>
    put(
      theme,
      base,
      names,
      both(value === null ? {} : Object.fromEntries(names.map((name) => [name, value]))),
    ),
};

// ── Leer el tema ──────────────────────────────────────────────────────────────────────

/** Si aplicar un nivel no cambiaría nada, ese es el que está puesto. */
const isAt = (theme: EditorTheme, next: EditorTheme) =>
  THEME_MODES.every((mode) => {
    const [a, b] = [theme.edits[mode], next.edits[mode]];
    const names = Object.keys(a);
    return names.length === Object.keys(b).length && names.every((name) => a[name] === b[name]);
  });

export const current = {
  corners: (theme: EditorTheme, base: LoadedTheme): CornerLevel | null =>
    isAt(theme, edit.corners(theme, base, null))
      ? THEME_CORNER[base.id]
      : (CORNER_LEVELS.find((level) => isAt(theme, edit.corners(theme, base, level))) ?? null),
  /** La medida escrita para las cuatro partes a la vez, si es lo que hay puesto. */
  allCorners: (theme: EditorTheme, base: LoadedTheme): string | null => {
    const { '--mimi-button-radius': value } = theme.edits.light;
    return value && isAt(theme, edit.allCorners(theme, base, value)) ? value : null;
  },
  corner: (theme: EditorTheme, base: LoadedTheme, part: CornerPart): CornerLevel | null =>
    isAt(theme, edit.corner(theme, base, part, null))
      ? null
      : (CORNER_LEVELS.find((level) =>
          isAt(theme, put(theme, base, [], both(cornerPart(part, level)))),
        ) ?? null),
  space: (theme: EditorTheme, base: LoadedTheme): SpaceLevel | null =>
    (Object.keys(SPACE_FACTORS) as SpaceLevel[]).find((level) =>
      isAt(theme, edit.space(theme, base, level)),
    ) ?? null,
  text: (theme: EditorTheme, base: LoadedTheme): TextLevel | null =>
    (Object.keys(TEXT_FACTORS) as TextLevel[]).find((level) =>
      isAt(theme, edit.text(theme, base, level)),
    ) ?? null,
  borders: (theme: EditorTheme, base: LoadedTheme): string | null =>
    isAt(theme, edit.borders(theme, base, null))
      ? THEME_BORDER[base.id]
      : (BORDER_LEVELS.find((width) => isAt(theme, edit.borders(theme, base, width))) ?? null),
  effects: (theme: EditorTheme, base: LoadedTheme): EffectLevel | null =>
    EFFECT_LEVELS.find((level) =>
      EFFECTS.every((name) => effectOn(theme, base.vars, name) === levelHas(level, name)),
    ) ?? null,
  /** Sin comparar con los otros temas: hay que tenerlos cargados. */
  shadows: (
    theme: EditorTheme,
    base: LoadedTheme,
    loaded: ReadonlyMap<SitePreset, LoadedTheme>,
  ): ShadowLevel | null =>
    (Object.keys(SHADOW_SOURCES) as ShadowLevel[]).find((level) => {
      const source = loaded.get(SHADOW_SOURCES[level]);
      return source && isAt(theme, edit.shadows(theme, base, source, level));
    }) ?? null,
};

// ── Medidas exactas ───────────────────────────────────────────────────────────────────

export interface MeasureControl {
  readonly id: string;
  /** Las variables, según el tamaño del lienzo. */
  readonly names: (size: MimiSize) => readonly string[];
  /** Las esquinas de una parte: además de su variable cambian las de lo que lleva dentro. */
  readonly part?: CornerPart;
  /** Solo en `md`: en los demás tamaños el tema trae la suya fija. */
  readonly mdOnly?: boolean;
  /** En px. */
  readonly max: number;
}
const bySize = (name: string) => (size: MimiSize) => [size === 'md' ? name : `${name}-${size}`];
export const MEASURES: readonly MeasureControl[] = [
  ...CORNER_PARTS.map((part) => ({
    id: `radius-${part}`,
    names: () => Object.keys(cornerValues(part, '0px')),
    part,
    max: CORNER_MAX[part],
  })),
  { id: 'border', names: () => BORDER_VARS, max: 8 },
  { id: 'height', names: bySize('--mimi-control-height'), max: 120 },
  { id: 'px', names: bySize('--mimi-control-px'), max: 80 },
  { id: 'text', names: bySize('--mimi-control-text'), max: 40 },
  { id: 'cardPadding', names: () => ['--mimi-card-padding'], mdOnly: true, max: 96 },
  { id: 'cardGap', names: () => ['--mimi-card-gap'], mdOnly: true, max: 96 },
  { id: 'rowHeight', names: () => ['--mimi-table-row-height'], mdOnly: true, max: 160 },
];

/** Las variables que escribe el editor, para comprobar que algún componente las lee. */
export const EDITOR_VARS: readonly string[] = [
  ...new Set([
    ...CORNER_VARS,
    ...SPACE_VARS,
    ...TEXT_VARS,
    ...BORDER_VARS,
    ...SHADOW_VARS,
    ...PRIMARY_VARS,
    ...GLOW_COLORS,
    '--mimi-glow-rest',
    ...EFFECTS.map((name) => EFFECT_VARS[name][0]),
    ...['sans', 'label', 'number', 'button', 'heading'].map((name) => `--mimi-font-${name}`),
    ...[...COLOR_CONTROLS, ...ACCENT_CONTROLS].map((control) => control.name),
    ...Object.values(FOLLOWERS).flat(),
    '--mimi-destructive-foreground',
  ]),
];

/** Cuántos controles hay cambiados («Restablecer · 3»): una elección puede tocar varias variables. */
export function changeCount(theme: EditorTheme): number {
  const names = new Set([...Object.keys(theme.edits.light), ...Object.keys(theme.edits.dark)]);
  let count = 0;
  const take = (group: readonly string[]) => {
    const found = group.filter((name) => names.has(name));
    found.forEach((name) => names.delete(name));
    if (found.length > 0) count++;
  };
  for (const name of theme.own) take([name, ...(FOLLOWERS[name] ?? [])]);
  take(PRIMARY_VARS);
  take(CORNER_VARS);
  take([...SPACE_VARS]);
  take(TEXT_VARS);
  take(BORDER_VARS);
  take(SHADOW_VARS);
  for (const effect of EFFECTS) take([EFFECT_VARS[effect][0]]);
  take(['--mimi-glow-rest', ...GLOW_COLORS]);
  take(['sans', 'label', 'number', 'button', 'heading'].map((name) => `--mimi-font-${name}`));
  return count + names.size;
}
