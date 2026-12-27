import type {
  MimiColorTokens,
  MimiRadiusTokens,
  MimiShadowTokens,
} from '@/components/ui/theme/types';
import { splitTop } from './css-text';

/**
 * Lo que puede entrar al editor desde fuera (una dirección compartida, lo guardado en el navegador o
 * «Pegar tema»): solo variables de esta lista, cada una con un valor del tipo que le toca. Todo lo
 * demás se ignora. Es una lista de lo permitido, no de lo prohibido: un `url(…)`, un `;` o una llave
 * no encajan en ningún tipo.
 */

export type ValueKind =
  'color' | 'shadow' | 'length' | 'percent' | 'number' | 'time' | 'font' | 'gradient' | 'edges';

const kebab = (key: string): string => key.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);

/** Las claves de `colors` del preset. El tipo obliga a que estén todas. */
export const COLOR_KEYS: Readonly<Record<keyof MimiColorTokens, ValueKind>> = {
  background: 'color',
  foreground: 'color',
  card: 'color',
  cardForeground: 'color',
  popover: 'color',
  popoverForeground: 'color',
  primary: 'color',
  primaryForeground: 'color',
  secondary: 'color',
  secondaryForeground: 'color',
  muted: 'color',
  mutedForeground: 'color',
  accent: 'color',
  accentForeground: 'color',
  destructive: 'color',
  destructiveForeground: 'color',
  border: 'color',
  input: 'color',
  inputBackground: 'color',
  inputHover: 'color',
  inputReadonly: 'color',
  ring: 'color',
  brandText: 'color',
  brandGradient: 'gradient',
  overlay: 'color',
  success: 'color',
  successForeground: 'color',
  successSoftForeground: 'color',
  warning: 'color',
  warningForeground: 'color',
  warningSoftForeground: 'color',
  info: 'color',
  infoForeground: 'color',
  infoSoftForeground: 'color',
  destructiveSoftForeground: 'color',
  softMix: 'percent',
  tooltip: 'color',
  tooltipForeground: 'color',
  glass: 'color',
  glassBorder: 'color',
  primarySolid: 'color',
  primarySolidForeground: 'color',
  successSolid: 'color',
  successSolidForeground: 'color',
  warningSolid: 'color',
  warningSolidForeground: 'color',
  infoSolid: 'color',
  infoSolidForeground: 'color',
  destructiveSolid: 'color',
  destructiveSolidForeground: 'color',
  rim: 'color',
  rimHover: 'color',
  glowColor: 'color',
  glowEdge: 'color',
  selectedBg: 'color',
  selectedFg: 'color',
  selectedBorder: 'color',
  highlightBg: 'color',
  highlightBorder: 'color',
  rangeBg: 'color',
};

/** Las de `shadows`. `glow…` son brillos: van sin el prefijo `shadow-`, como en el proveedor. */
export const SHADOW_KEYS: Readonly<Record<keyof MimiShadowTokens, 'shadow'>> = {
  card: 'shadow',
  primary: 'shadow',
  primaryHover: 'shadow',
  destructive: 'shadow',
  destructiveHover: 'shadow',
  neutral: 'shadow',
  neutralHover: 'shadow',
  thumb: 'shadow',
  success: 'shadow',
  successHover: 'shadow',
  warning: 'shadow',
  warningHover: 'shadow',
  info: 'shadow',
  infoHover: 'shadow',
  popover: 'shadow',
  glow: 'shadow',
  glowPrimary: 'shadow',
  glowSuccess: 'shadow',
  glowWarning: 'shadow',
  glowInfo: 'shadow',
  glowDestructive: 'shadow',
};

export const RADIUS_KEYS: Readonly<Record<keyof MimiRadiusTokens, 'length'>> = {
  sm: 'length',
  card: 'length',
};

/** Dónde va cada variable en el preset tipado. `paired`: tiene una clave para claro y otra para oscuro. */
export interface PresetSlot {
  readonly path: readonly [group: string, ...keys: string[]];
  readonly paired?: boolean;
}

interface KnownVar {
  readonly kind: ValueKind;
  readonly slot?: PresetSlot;
}

const KNOWN = new Map<string, KnownVar>();
const know = (name: string, kind: ValueKind, slot?: PresetSlot) =>
  KNOWN.set(`--mimi-${name}`, slot ? { kind, slot } : { kind });

for (const [key, kind] of Object.entries(COLOR_KEYS)) {
  know(kebab(key), kind, { path: ['colors', key], paired: true });
}
for (const key of Object.keys(SHADOW_KEYS)) {
  know(key.startsWith('glow') ? kebab(key) : `shadow-${kebab(key)}`, 'shadow', {
    path: ['shadows', key],
    paired: true,
  });
}
know('radius', 'length', { path: ['radius'] });
for (const key of Object.keys(RADIUS_KEYS))
  know(`radius-${key}`, 'length', { path: ['radii', key] });
for (const key of ['sans', 'mono', 'heading', 'label', 'number', 'button']) {
  know(`font-${key}`, 'font', { path: ['fonts', key] });
}
know('glow-strength', 'number', { path: ['effects', 'glow'] });
know('glow-rest', 'number', { path: ['effects', 'glowRest'] });
know('highlight-motion', 'time', { path: ['effects', 'highlightSlide'] });
know('press-scale', 'number', { path: ['effects', 'press'] });
know('motion-scale', 'number', { path: ['effects', 'motion'] });
know('control-height', 'length', { path: ['controls', 'height'] });
know('control-height-sm', 'length', { path: ['controls', 'heightSm'] });
know('control-height-lg', 'length', { path: ['controls', 'heightLg'] });

/** Los tokens de un componente que tocan el editor o un tema de Mimi: variable, tipo y clave. */
const COMPONENT_VARS: readonly [string, ValueKind, string, string][] = [
  ['button-radius', 'length', 'button', 'radius'],
  ['button-px', 'length', 'button', 'px'],
  ['button-font-size', 'length', 'button', 'fontSize'],
  ['button-font-weight', 'number', 'button', 'fontWeight'],
  ['button-border-width', 'length', 'button', 'borderWidth'],
  ['button-hover-lift', 'length', 'button', 'hoverLift'],
  ['input-radius', 'length', 'input', 'radius'],
  ['input-px', 'length', 'input', 'px'],
  ['input-font-size', 'length', 'input', 'fontSize'],
  ['input-border-width', 'length', 'input', 'borderWidth'],
  ['input-focus-shadow', 'shadow', 'input', 'focusShadow'],
  ['select-radius', 'length', 'select', 'radius'],
  ['combobox-radius', 'length', 'combobox', 'radius'],
  ['number-input-radius', 'length', 'numberInput', 'radius'],
  ['card-radius', 'length', 'card', 'radius'],
  ['card-padding', 'length', 'card', 'padding'],
  ['card-gap', 'length', 'card', 'gap'],
  ['badge-radius', 'length', 'badge', 'radius'],
  ['chip-radius', 'length', 'chip', 'radius'],
  ['avatar-radius', 'length', 'avatar', 'radius'],
  ['checkbox-radius', 'length', 'checkbox', 'radius'],
  ['field-label-weight', 'number', 'formField', 'labelWeight'],
  ['field-label-size', 'length', 'formField', 'labelSize'],
  ['table-row-height', 'length', 'dataTable', 'rowHeight'],
];
for (const [name, kind, component, key] of COMPONENT_VARS) {
  know(name, kind, { path: ['components', component, key] });
}

/** Sin clave en el preset: van en `variables` y `darkVariables`. */
const LOOSE: Readonly<Record<ValueKind, readonly string[]>> = {
  color: [
    'primary-hover',
    'primary-text',
    'primary-edge',
    'primary-solid-hover',
    'primary-solid-border',
    'secondary-hover',
    'destructive-hover',
    'destructive-text',
    'destructive-soft',
    'destructive-solid-hover',
    'destructive-solid-border',
    'success-soft',
    'success-solid-hover',
    'success-solid-border',
    'field-error',
    'input-error',
    'input-border-focus',
    'soft-hover',
    'soft-bg',
    'button-outline-bg',
    'button-focus-solid',
    'choice-switch-border',
    'choice-border-hover',
    'choice-thumb',
    'file-upload-border',
    'panel-glass',
    'mark-bg',
    'selected-over',
    'selected-muted',
    'highlight-muted',
    'switch-off',
    'track',
    'track-fill',
    'progress-track',
    'thumb',
    'glow-solid',
    'glow-solid-edge',
    'badge-border',
    'toast-tone-bg',
    'toast-tone-border',
  ],
  shadow: [
    'button-solid-shadow',
    'button-outline-shadow',
    'top-light',
    'shadow-field',
    'float-shadow',
    'panel-field-ring',
    'selected-shadow',
    'highlight-shadow',
  ],
  length: [
    'radius-panel',
    'radius-option',
    'radius-table',
    'radius-table-body',
    'radius-group-item',
    'radius-mark',
    'radius-full',
    'border-width',
    'rim-width',
    'box-edge',
    'panel-field-width',
    'focus-ring-width',
    'control-text',
    'control-text-sm',
    'control-text-lg',
    'control-px',
    'control-px-sm',
    'control-px-lg',
  ],
  number: ['button-radius-ratio', 'button-radius-max', 'heading-weight'],
  edges: ['input-border', 'input-border-hover', 'panel-field'],
  percent: [],
  time: [],
  font: [],
  gradient: [],
};
for (const [kind, names] of Object.entries(LOOSE)) {
  for (const name of names) know(name, kind as ValueKind);
}

/** La clave del preset de una variable, si la tiene. */
export const presetSlot = (name: string): PresetSlot | undefined => KNOWN.get(name)?.slot;
export const isKnownVar = (name: string): boolean => KNOWN.has(name);
export const KNOWN_VARS: readonly string[] = [...KNOWN.keys()];

// Una sola manera de leer cada número: con dos, un valor largo hecho a propósito cuelga la página.
const NUM = String.raw`[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e-?\d+)?`;
const LENGTH = new RegExp(`^(?:0|${NUM}(?:px|rem|em))$`, 'i');
const PERCENT = new RegExp(`^${NUM}%$`);
const NUMBER = new RegExp(`^${NUM}$`);
const TIME = new RegExp(`^${NUM}m?s$`);
const CHANNEL = String.raw`(?:none|${NUM}(?:%|deg)?)`;
const COLOR_FN = new RegExp(
  String.raw`^(?:oklch|oklab|lch|lab|rgba?|hsla?)\(\s*${CHANNEL}(?:\s*[\s,/]\s*${CHANNEL}){2,3}\s*\)$`,
  'i',
);
const HEX = /^#(?:[\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})$/i;
const COLOR_WORDS = ['transparent', 'currentcolor', 'black', 'white', 'initial'];
const FAMILY = /^(?:'[\w -]+'|"[\w -]+"|[a-z][\w-]*(?: [a-z][\w-]*)*)$/i;

const within = (text: string, min: number, max: number) => {
  const n = parseFloat(text);
  return n >= min && n <= max;
};

function isColor(text: string, depth = 0): boolean {
  if (HEX.test(text) || COLOR_FN.test(text) || COLOR_WORDS.includes(text.toLowerCase())) {
    return true;
  }
  const ref = /^var\((--mimi-[\w-]+)\)$/.exec(text);
  if (ref) return isKnownVar(ref[1]) || /^--mimi-brand-\d+$/.test(ref[1]);
  const mix = /^color-mix\(\s*in (?:srgb|oklab|oklch)\s*,(.*)\)$/i.exec(text);
  if (!mix || depth > 2) return false;
  const parts = splitTop(mix[1], ',');
  return (
    parts.length === 2 &&
    parts.every((part) => {
      const tokens = splitTop(part, ' ');
      const percent = tokens.findIndex((token) => PERCENT.test(token));
      if (percent >= 0) tokens.splice(percent, 1);
      return tokens.length === 1 && isColor(tokens[0], depth + 1);
    })
  );
}

function isShadow(text: string): boolean {
  if (text === 'initial' || text === 'none') return true;
  const layers = splitTop(text, ',');
  return (
    layers.length > 0 &&
    layers.length <= 8 &&
    layers.every((layer) => {
      const ref = /^var\((--mimi-[\w-]+)\)$/.exec(layer);
      if (ref) return isKnownVar(ref[1]);
      const tokens = splitTop(layer, ' ');
      const lengths = tokens.filter((t) => LENGTH.test(t));
      const rest = tokens.filter((t) => !LENGTH.test(t) && t !== 'inset');
      return lengths.length >= 2 && lengths.length <= 4 && rest.length <= 1 && rest.every(isTint);
    })
  );
}
const isTint = (text: string) => text !== 'initial' && isColor(text);

const CHECKS: Readonly<Record<ValueKind, (text: string) => boolean>> = {
  color: (text) => isColor(text),
  shadow: isShadow,
  length: (text) => text === 'initial' || (LENGTH.test(text) && within(text, -100, 9999)),
  percent: (text) => PERCENT.test(text) && within(text, 0, 100),
  number: (text) => text === 'initial' || (NUMBER.test(text) && within(text, 0, 1000)),
  time: (text) => TIME.test(text) && within(text, 0, 5000),
  font: (text) => {
    const families = splitTop(text, ',');
    return families.length > 0 && families.length <= 10 && families.every((f) => FAMILY.test(f));
  },
  gradient: (text) => {
    const inner = /^linear-gradient\((.*)\)$/i.exec(text);
    if (!inner) return false;
    const parts = splitTop(inner[1], ',');
    if (new RegExp(`^${NUM}deg$`).test(parts[0] ?? '')) parts.shift();
    return parts.length >= 2 && parts.length <= 6 && parts.every((part) => isColor(part));
  },
  edges: (text) => {
    const colors = splitTop(text, ' ');
    return colors.length >= 1 && colors.length <= 4 && colors.every((c) => isColor(c));
  },
};

/** Un valor más largo que esto no sale de ningún tema. */
const MAX_LENGTH = 900;

/** El valor, si la variable es conocida y es de su tipo; si no, `null`. */
export function safeValue(name: string, raw: unknown): string | null {
  const known = KNOWN.get(name);
  if (!known || (typeof raw !== 'string' && typeof raw !== 'number')) return null;
  const text = String(raw).replace(/\s+/g, ' ').trim();
  if (text === '' || text.length > MAX_LENGTH) return null;
  // En el preset, un efecto es un número.
  if (text === 'initial' && known.slot?.path[0] === 'effects') return null;
  return CHECKS[known.kind](text) ? text : null;
}
