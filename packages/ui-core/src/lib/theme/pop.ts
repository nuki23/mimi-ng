import type {
  MimiColorTokens,
  MimiShadowTokens,
  MimiThemePreset,
  MimiThemeVariables,
} from './types';

/** Sin sombra. No `none`: la sombra va en la misma lista que el anillo del foco. */
const NONE = '0 0 transparent';

/** El negro del texto, de los bordes en claro y de lo que va sobre un color. */
const BLACK = 'oklch(0.178 0 0)';

/** Los cinco colores, iguales en claro y en oscuro: encima, siempre texto negro. */
const YELLOW = 'oklch(0.892 0.157 93)';
const YELLOW_HOVER = 'oklch(0.912 0.126 92.8)';
const LILAC = 'oklch(0.81 0.105 301.7)';
const LIME = 'oklch(0.905 0.183 119.1)';
const MINT = 'oklch(0.91 0.074 185.4)';
const PINK = 'oklch(0.804 0.125 357)';
/** El rosa como texto o borde sobre un fondo claro (el error de un campo): el otro no se lee. */
const DEEP_PINK = 'oklch(0.52 0.2 357)';

/** Lo que cambia entre claro y oscuro. */
interface PopMode {
  page: string;
  card: string;
  text: string;
  /** El texto secundario. */
  muted: string;
  /** Un fondo suave: lo resaltado, los chips y las etiquetas. */
  tint: string;
  /** El fondo de las cajas con tarjetas. */
  box: string;
  /** El borde y lo que se dibuja con una línea. */
  line: string;
  /** La sombra dura. */
  drop: string;
  /** El anillo del foco, y el color de los enlaces. */
  focus: string;
  link: string;
}

const LIGHT: PopMode = {
  page: 'oklch(0.966 0.019 302.2)',
  card: 'oklch(1 0 0)',
  text: BLACK,
  muted: 'oklch(0.442 0.025 300.6)',
  tint: 'oklch(0.962 0.062 95.4)',
  box: 'oklch(0.934 0.037 300.8)',
  line: BLACK,
  drop: BLACK,
  focus: 'oklch(0.496 0.238 290.5)',
  link: 'oklch(0.496 0.238 290.5)',
};

const DARK: PopMode = {
  page: 'oklch(0.176 0.027 297.7)',
  card: 'oklch(0.217 0.029 296.1)',
  text: 'oklch(1 0 0)',
  muted: 'oklch(0.806 0.036 300.2)',
  tint: 'oklch(0.35 0.059 295.4)',
  box: 'oklch(0.294 0.049 295.1)',
  line: 'oklch(0.966 0.019 302.2)',
  // Violeta: la negra no se ve sobre un fondo tan oscuro.
  drop: 'oklch(0.516 0.151 292.9)',
  focus: LIME,
  link: LILAC,
};

const colors = ({ page, card, text, muted, tint, box, line, focus }: PopMode): MimiColorTokens => ({
  background: page,
  foreground: text,
  card,
  cardForeground: text,
  popover: card,
  popoverForeground: text,
  primary: YELLOW,
  primaryForeground: BLACK,
  secondary: tint,
  secondaryForeground: text,
  muted: box,
  mutedForeground: muted,
  accent: tint,
  accentForeground: text,
  border: line,
  input: line,
  inputHover: line,
  inputBackground: card,
  ring: focus,
  brandText: focus,
  brandGradient: `linear-gradient(${YELLOW}, ${YELLOW})`,
  overlay: `color-mix(in srgb, ${BLACK} 55%, transparent)`,
  success: LIME,
  successForeground: BLACK,
  warning: YELLOW,
  warningForeground: BLACK,
  info: MINT,
  infoForeground: BLACK,
  destructive: PINK,
  destructiveForeground: BLACK,
  glass: card,
  glassBorder: line,
  rim: line,
  rimHover: line,
  selectedBg: LILAC,
  selectedFg: BLACK,
  selectedBorder: BLACK,
  highlightBg: tint,
  highlightBorder: 'transparent',
  rangeBg: `color-mix(in srgb, ${LILAC} 34%, ${card})`,
});

const shadows = ({ drop }: PopMode): MimiShadowTokens => ({
  card: `4px 4px 0 ${drop}`,
  popover: `4px 4px 0 ${drop}`,
  primary: NONE,
  primaryHover: NONE,
  success: NONE,
  successHover: NONE,
  warning: NONE,
  warningHover: NONE,
  info: NONE,
  infoHover: NONE,
  destructive: NONE,
  destructiveHover: NONE,
  neutral: NONE,
  neutralHover: NONE,
  thumb: NONE,
});

const variables = ({
  page,
  card,
  muted,
  line,
  drop,
  focus,
  link,
}: PopMode): MimiThemeVariables => ({
  // La sombra dura: 3 px en botones, 4 en tarjetas y paneles, 2 en campos.
  '--mimi-button-solid-shadow': `3px 3px 0 ${drop}`,
  '--mimi-button-outline-shadow': `3px 3px 0 ${drop}`,
  '--mimi-top-light': `3px 3px 0 ${drop}`,
  '--mimi-shadow-field': `2px 2px 0 ${drop}`,
  // Un campo con el foco: su borde del color del foco, y una línea más por fuera.
  '--mimi-input-border-focus': focus,
  '--mimi-input-focus-shadow': `0 0 0 1px ${focus}, 2px 2px 0 ${drop}`,
  '--mimi-panel-field-ring': `0 0 0 1px ${focus}`,
  '--mimi-float-shadow': `4px 4px 0 ${drop}`,
  '--mimi-button-outline-bg': card,
  '--mimi-button-focus-solid': focus,
  '--mimi-secondary-hover': `color-mix(in srgb, ${YELLOW} 45%, ${card})`,
  // El amarillo no se lee como texto ni como línea sobre la página.
  '--mimi-primary-text': link,
  '--mimi-primary-edge': line,
  '--mimi-track-fill': line,
  '--mimi-track-mark': page,
  '--mimi-track': `color-mix(in srgb, ${line} 28%, ${card})`,
  '--mimi-progress-track': card,
  '--mimi-track-edge': `2px 0 0 ${line}, -2px 0 0 ${line}`,
  '--mimi-timeline-done': line,
  '--mimi-timeline-done-foreground': page,
  '--mimi-timeline-line-color': `color-mix(in srgb, ${line} 32%, ${page})`,
  '--mimi-stepper-line-done': line,
  '--mimi-stepper-line': `color-mix(in srgb, ${line} 32%, ${page})`,
  '--mimi-loading-spinner': line,
  '--mimi-highlight-muted': muted,
  '--mimi-panel-glass': card,
  '--mimi-switch-off': card,
  '--mimi-choice-switch-border': line,
  '--mimi-choice-thumb': line,
  '--mimi-toast-tone-border': line,
  '--mimi-badge-border': line,
  // El anillo de una muestra o una miniatura elegida: el amarillo no se ve sobre blanco.
  '--mimi-picked-ring': `0 0 0 2px ${card}, 0 0 0 4px ${line}`,
  '--mimi-primary-solid-border': line,
  '--mimi-success-solid-border': line,
  '--mimi-warning-solid-border': line,
  '--mimi-info-solid-border': line,
  '--mimi-destructive-solid-border': line,
  '--mimi-primary-border': line,
  '--mimi-success-border': line,
  '--mimi-warning-border': line,
  '--mimi-info-border': line,
  '--mimi-destructive-border': line,
});

/** El fondo suave de un tono en oscuro, con su texto del color. */
const softDark = (tone: string) => `color-mix(in srgb, ${tone} 24%, ${DARK.card})`;

const SANS = "'Schibsted Grotesk', ui-sans-serif, system-ui, sans-serif";
const MONO = "'JetBrains Mono', ui-monospace, monospace";
const DISPLAY = "'Unbounded', ui-sans-serif, system-ui, sans-serif";

/**
 * El tema «Pop» (0.12.0): amarillo, borde negro de 2 px y sombra dura. Lo elegido es lila; el éxito,
 * lima; la información, menta, y el peligro, rosa: siempre con texto negro. Al presionarlo, un botón
 * baja sobre su sombra; con movimiento reducido solo desaparece la sombra.
 *
 * ```ts
 * import { MIMI_THEME_POP } from '@/components/ui/theme/pop';
 *
 * provideMimiTheme(MIMI_THEME_POP)
 * ```
 *
 * Sus letras, Schibsted Grotesk, Unbounded y JetBrains Mono, las agrega tu app; sin ellas, las del
 * sistema.
 */
export const MIMI_THEME_POP: MimiThemePreset = {
  name: 'pop',
  radius: '4px',
  radii: { sm: '2px', card: '6px' },
  fonts: { sans: SANS, mono: MONO, heading: DISPLAY, number: DISPLAY, label: MONO, button: MONO },
  effects: {
    glow: false,
    glowRest: false,
    highlightSlide: false,
    press: false,
    overlayBlur: '0px',
    glassBlur: '0px',
  },
  motion: {
    transition:
      'transform 0.12s ease, box-shadow 0.12s ease, background-color 0.2s ease, border-color 0.2s ease, color 0.2s ease, scale 0.2s ease, translate 0.2s ease',
    pressScaleSm: 1,
  },
  controls: { focusOffset: '2px' },
  components: {
    button: { fontWeight: 700 },
    formField: { labelWeight: 700 },
    badge: { radius: '4px' },
    avatar: { radius: '4px' },
    checkbox: { radius: '4px' },
  },
  shadows: shadows(LIGHT),
  darkShadows: shadows(DARK),
  variables: {
    ...variables(LIGHT),
    '--mimi-border-width': '2px',
    '--mimi-rim-width': '2px',
    '--mimi-box-edge': '2px',
    '--mimi-panel-field-width': '2px',
    '--mimi-button-radius-max': 1,
    '--mimi-radius-full': '4px',
    '--mimi-heading-weight': 800,
    '--mimi-button-press-shift': '3px, 3px',
    '--mimi-button-press-shadow': NONE,
    // El nombre de la pestaña elegida no toca el borde de 2 px de su píldora.
    '--mimi-tabs-air': '4px',
    '--mimi-field-press': NONE,
    '--mimi-panel-filter': 'none',
    '--mimi-toolbar-solid': 1,
    '--mimi-spring-blur': '0px',
    // Los botones suaves, del color de su tono (sin ellas, cada uno usa el suyo).
    '--mimi-soft-bg': 'initial',
    '--mimi-soft-hover': 'initial',
    '--mimi-primary-solid-hover': YELLOW_HOVER,
    '--mimi-success-solid-hover': `color-mix(in srgb, ${LIME} 75%, #fff)`,
    '--mimi-warning-solid-hover': YELLOW_HOVER,
    '--mimi-info-solid-hover': `color-mix(in srgb, ${MINT} 60%, #fff)`,
    '--mimi-destructive-solid-hover': `color-mix(in srgb, ${PINK} 75%, #fff)`,
    '--mimi-success-soft': LIME,
    '--mimi-warning-soft': YELLOW,
    '--mimi-info-soft': MINT,
    '--mimi-destructive-soft': PINK,
    '--mimi-input-error': DEEP_PINK,
    '--mimi-field-error': DEEP_PINK,
    '--mimi-destructive-text': DEEP_PINK,
    '--mimi-selected-shadow': `inset 0 0 0 2px ${BLACK}`,
    // El foco dentro de lo elegido, más grueso que ese borde.
    '--mimi-selected-ring-width': '4px',
    '--mimi-selected-over': LILAC,
    '--mimi-selected-muted': 'oklch(0.36 0.026 300.4)',
    '--mimi-mark-bg': LILAC,
    // Casilla y Switch encendidos, amarillos con borde y marca negros.
    '--mimi-choice-tint': '100%',
    '--mimi-choice-dot-mix': '0%',
    '--mimi-choice-dot-size': '45%',
    '--mimi-choice-check-shadow': NONE,
    '--mimi-choice-halo': NONE,
    '--mimi-thumb-inset': '2px',
    '--mimi-thumb-radius': '2px',
    '--mimi-thumb': YELLOW,
    '--mimi-track-line': '2px',
    '--mimi-track-fill-radius': '0px',
    '--mimi-track-arc': BLACK,
    '--mimi-toast-tone-bg': 'initial',
    '--mimi-toast-tone-muted': BLACK,
    '--mimi-toast-icon-bg': 'transparent',
  },
  darkVariables: {
    ...variables(DARK),
    '--mimi-success-soft': softDark(LIME),
    '--mimi-warning-soft': softDark(YELLOW),
    '--mimi-info-soft': softDark(MINT),
    '--mimi-destructive-soft': softDark(PINK),
    '--mimi-input-error': PINK,
    '--mimi-field-error': PINK,
    '--mimi-destructive-text': PINK,
    '--mimi-toast-tone-muted': 'initial',
  },
  colors: {
    ...colors(LIGHT),
    successSoftForeground: BLACK,
    warningSoftForeground: BLACK,
    infoSoftForeground: BLACK,
    destructiveSoftForeground: BLACK,
  },
  darkColors: {
    ...colors(DARK),
    successSoftForeground: LIME,
    warningSoftForeground: YELLOW,
    infoSoftForeground: MINT,
    destructiveSoftForeground: PINK,
  },
};
