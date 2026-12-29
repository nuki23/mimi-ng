import type { MimiColorTokens, MimiThemePreset, MimiThemeVariables } from './types';

/** Sin sombra. No `none`: la sombra va en la misma lista que el anillo del foco. */
const NONE = '0 0 transparent';

/** Todo sale de dos colores, la tinta y el papel, y de dos pasos entre ellos. */
interface TintaPaper {
  ink: string;
  paper: string;
  /** Un papel algo más oscuro (o más claro, en oscuro): lo resaltado y las pistas. */
  shade: string;
  /** La pista de Slider y las líneas de Stepper y Timeline. */
  track: string;
  /** El texto secundario, y el mismo sobre tinta (dentro de lo elegido). */
  muted: string;
  mutedOnInk: string;
}

const LIGHT: TintaPaper = {
  ink: 'oklch(0.218 0.006 91.6)',
  paper: 'oklch(0.985 0.008 91.5)',
  shade: 'oklch(0.945 0.012 91)',
  track: 'color-mix(in srgb, oklch(0.218 0.006 91.6) 28%, oklch(0.985 0.008 91.5))',
  muted: 'oklch(0.461 0.013 89.8)',
  mutedOnInk: 'oklch(0.86 0.012 91)',
};

const DARK: TintaPaper = {
  ink: 'oklch(0.931 0.015 90.2)',
  paper: 'oklch(0.164 0.004 84.6)',
  shade: 'oklch(0.222 0.008 95.4)',
  track: 'oklch(0.344 0.012 93.8)',
  muted: 'oklch(0.735 0.018 91.6)',
  mutedOnInk: 'oklch(0.36 0.012 91)',
};

/** Los estados son de tinta: los distinguen su ícono, su texto y su borde de 2 px, no el color. */
const colors = ({ ink, paper, shade, muted }: TintaPaper): MimiColorTokens => ({
  background: paper,
  foreground: ink,
  card: paper,
  cardForeground: ink,
  popover: paper,
  popoverForeground: ink,
  primary: ink,
  primaryForeground: paper,
  secondary: shade,
  secondaryForeground: ink,
  muted: shade,
  mutedForeground: muted,
  accent: shade,
  accentForeground: ink,
  border: ink,
  input: ink,
  inputBackground: paper,
  ring: ink,
  brandText: ink,
  brandGradient: `linear-gradient(${ink}, ${ink})`,
  success: ink,
  successForeground: paper,
  successSoftForeground: ink,
  warning: ink,
  warningForeground: paper,
  warningSoftForeground: ink,
  info: ink,
  infoForeground: paper,
  infoSoftForeground: ink,
  destructive: ink,
  destructiveForeground: paper,
  destructiveSoftForeground: ink,
  glass: paper,
  glassBorder: ink,
  rim: ink,
  rimHover: ink,
  selectedBg: ink,
  selectedFg: paper,
  selectedBorder: ink,
  highlightBg: shade,
  highlightBorder: 'transparent',
  rangeBg: shade,
});

/** Lo que cambia con el modo y no es un color de la tabla. `dots`: cuánta tinta lleva la trama. */
const variables = (
  { ink, paper, shade, track, mutedOnInk }: TintaPaper,
  dots: string,
): MimiThemeVariables => {
  const pattern = `radial-gradient(color-mix(in srgb, ${ink} ${dots}, transparent) 26%, transparent 30%)`;
  return {
    '--mimi-hover-pattern': pattern,
    '--mimi-track-pattern': pattern,
    '--mimi-progress-track': shade,
    '--mimi-track': track,
    '--mimi-stepper-line': track,
    '--mimi-stepper-line-done': ink,
    '--mimi-timeline-line-color': track,
    // El foco va por fuera del botón, sobre el papel: del color de su texto no se vería.
    '--mimi-button-focus-solid': ink,
    // El borde ya es de tinta: un campo con el foco lo lleva más grueso.
    '--mimi-input-focus-shadow': `0 0 0 1px ${ink}`,
    '--mimi-panel-field-ring': `0 0 0 1px ${ink}`,
    // Un error en Checkbox, Switch, Radio, Slider y File Upload: un recuadro aparte.
    '--mimi-choice-error-shadow': `0 0 0 2px ${paper}, 0 0 0 3px ${ink}`,
    // Los enlaces y Button `link`: sin esto toman el texto de lo elegido, que aquí es de papel.
    '--mimi-primary-text': ink,
    '--mimi-selected-over': ink,
    '--mimi-selected-muted': mutedOnInk,
    '--mimi-highlight-muted': ink,
    '--mimi-mark-bg': ink,
    '--mimi-soft-hover': paper,
    '--mimi-top-light': NONE,
    '--mimi-field-press': NONE,
    '--mimi-panel-glass': paper,
    '--mimi-switch-off': paper,
    '--mimi-choice-switch-border': ink,
    '--mimi-choice-thumb': ink,
    '--mimi-thumb': paper,
    '--mimi-overlay': `color-mix(in srgb, ${LIGHT.ink} 60%, transparent)`,
    '--mimi-toast-tone-bg': paper,
    '--mimi-toast-tone-border': ink,
    '--mimi-toast-icon-bg': shade,
    '--mimi-badge-border': ink,
    // Los botones de color, todos de tinta: con el puntero encima no cambian.
    '--mimi-primary-solid-hover': ink,
    '--mimi-primary-solid-border': ink,
    '--mimi-success-solid-hover': ink,
    '--mimi-success-solid-border': ink,
    '--mimi-warning-solid-hover': ink,
    '--mimi-warning-solid-border': ink,
    '--mimi-info-solid-hover': ink,
    '--mimi-info-solid-border': ink,
    '--mimi-destructive-solid-hover': ink,
    '--mimi-destructive-solid-border': ink,
    // Los demás, con la línea entera (en los otros temas va a media tinta).
    '--mimi-primary-border': ink,
    '--mimi-success-border': ink,
    '--mimi-warning-border': ink,
    '--mimi-info-border': ink,
    '--mimi-destructive-border': ink,
  };
};

const SHADOWS = {
  card: NONE,
  primary: NONE,
  primaryHover: NONE,
  destructive: NONE,
  destructiveHover: NONE,
  neutral: NONE,
  neutralHover: NONE,
  thumb: NONE,
  success: NONE,
  successHover: NONE,
  warning: NONE,
  warningHover: NONE,
  info: NONE,
  infoHover: NONE,
  popover: NONE,
};

const MONO = "'Spline Sans Mono', ui-monospace, monospace";
const SANS = "'Schibsted Grotesk', ui-sans-serif, system-ui, sans-serif";

/**
 * El tema «Tinta» (0.12.0): papel electrónico. Papel crema y tinta, líneas de 1 px, todo recto y sin
 * sombras, luz ni movimiento. Lo elegido va en tinta sólida; lo que está bajo el puntero y la pista
 * de Progress, con una trama de puntos.
 *
 * ```ts
 * import { MIMI_THEME_TINTA } from '@/components/ui/theme/tinta';
 *
 * provideMimiTheme(MIMI_THEME_TINTA)
 * ```
 *
 * Sus letras, Schibsted Grotesk y Spline Sans Mono, las agrega tu app; sin ellas, las del sistema.
 * Radio sigue redondo, para que no se confunda con Checkbox. Lo que gira o cruza mientras algo carga
 * también se mueve: es lo que dice que la app sigue trabajando.
 */
export const MIMI_THEME_TINTA: MimiThemePreset = {
  name: 'tinta',
  radius: '0px',
  fonts: { sans: SANS, mono: MONO, heading: SANS, label: MONO, number: MONO },
  effects: {
    glow: false,
    glowRest: false,
    highlightSlide: false,
    press: false,
    motion: false,
    overlayBlur: '0px',
    glassBlur: '0px',
  },
  motion: { transition: 'none', pressScaleSm: 1 },
  controls: { focusOffset: '2px' },
  components: {
    formField: { labelSize: '0.75rem', labelWeight: 500 },
    badge: { radius: '0px' },
    avatar: { radius: '0px' },
  },
  shadows: SHADOWS,
  darkShadows: SHADOWS,
  variables: {
    ...variables(LIGHT, '48%'),
    '--mimi-radius-full': '0px',
    '--mimi-pattern-size': '4px 4px',
    '--mimi-hover-pattern-on': 1,
    '--mimi-track-line': '1px',
    '--mimi-tone-border-width': '2px',
    '--mimi-tone-inset-width': '0px',
    '--mimi-heading-weight': 500,
    '--mimi-label-case': 'uppercase',
    '--mimi-label-tracking': '0.02em',
    '--mimi-section-case': 'uppercase',
    '--mimi-section-tracking': '0.02em',
    '--mimi-panel-filter': 'none',
    '--mimi-toolbar-solid': 1,
    '--mimi-toolbar-transition': 'none',
    '--mimi-toolbar-focus': '2px',
    '--mimi-toolbar-focus-on': '2px',
    '--mimi-spring-from': '1',
    '--mimi-spring-blur': '0px',
    '--mimi-row-enter-from': '0 0',
    // Casilla y Switch encendidos, de tinta sólida con la marca de papel.
    '--mimi-choice-tint': '100%',
    '--mimi-choice-edge': '100%',
    '--mimi-choice-dot-mix': '0%',
    '--mimi-choice-dot-size': '45%',
    // El pulgar, separado de la pista: recto y pegado, no se sabría de qué lado está encendido.
    '--mimi-thumb-inset': '3px',
    '--mimi-choice-check-shadow': NONE,
    '--mimi-choice-halo': NONE,
  },
  darkVariables: variables(DARK, '33%'),
  colors: colors(LIGHT),
  darkColors: colors(DARK),
};
