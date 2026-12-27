import type {
  MimiColorTokens,
  MimiShadowTokens,
  MimiThemePreset,
  MimiThemeVariables,
} from './types';

/** Lo que cambia entre claro y oscuro. */
interface NubeMode {
  page: string;
  card: string;
  text: string;
  /** El texto secundario. */
  muted: string;
  /** Un fondo suave: lo resaltado, los chips y las etiquetas. */
  tint: string;
  /** El relleno de los campos, y la línea de abajo (3:1 sobre la página y las tarjetas). */
  field: string;
  line: string;
  /** El borde de las tarjetas y las líneas que separan (Table, Accordion): apenas se ven. */
  hairline: string;
  blue: string;
  blueHover: string;
  onBlue: string;
  /** El azul cuando es texto o anillo del foco. */
  blueText: string;
  focus: string;
  /** Cuánto azul lleva lo elegido. */
  selected: string;
  switchOff: string;
  track: string;
  /** La sombra neutra de botones, tarjetas y paneles, y cuánto color llevan las de los sólidos. */
  drop: string;
  float: string;
  tone: string;
}

const LIGHT: NubeMode = {
  page: 'oklch(1 0 0)',
  card: 'oklch(1 0 0)',
  text: 'oklch(0.315 0.048 258.3)',
  muted: 'oklch(0.502 0.037 255.7)',
  tint: 'oklch(0.945 0.014 256.7)',
  field: 'oklch(0.966 0.009 258.3)',
  line: 'oklch(0.611 0.037 255.3)',
  hairline: 'oklch(0.934 0.014 254.6)',
  blue: 'oklch(0.546 0.251 263.5)',
  blueHover: 'oklch(0.578 0.23 263.9)',
  onBlue: 'oklch(1 0 0)',
  blueText: 'oklch(0.466 0.209 263.5)',
  focus: 'oklch(0.546 0.251 263.5)',
  selected: '12%',
  switchOff: 'oklch(0.872 0.023 254.4)',
  track: 'oklch(0.894 0.021 254.9)',
  drop: '0 4px 15px oklch(0.315 0.048 258.3 / 10%)',
  float: '0 10px 32px -4px oklch(0.315 0.048 258.3 / 22%)',
  tone: '60%',
};

const DARK: NubeMode = {
  page: 'oklch(0.163 0.014 264.1)',
  card: 'oklch(0.214 0.023 265.5)',
  text: 'oklch(0.969 0.009 258.3)',
  muted: 'oklch(0.75 0.028 257)',
  tint: 'oklch(0.28 0.03 263)',
  field: 'oklch(0.256 0.028 263.9)',
  line: 'oklch(0.621 0.042 255.7)',
  hairline: 'oklch(0.969 0.009 258.3 / 10%)',
  blue: 'oklch(0.625 0.201 265)',
  blueHover: 'oklch(0.659 0.181 265.6)',
  onBlue: 'oklch(0.177 0.034 269.6)',
  blueText: 'oklch(0.791 0.105 267.2)',
  focus: 'oklch(0.726 0.141 267.2)',
  selected: '18%',
  switchOff: 'oklch(1 0 0 / 8%)',
  track: 'oklch(0.327 0.033 260.9)',
  drop: '0 4px 15px oklch(0 0 0 / 35%)',
  float: '0 10px 32px -4px oklch(0 0 0 / 60%)',
  tone: '70%',
};

const colors = (m: NubeMode): MimiColorTokens => ({
  background: m.page,
  foreground: m.text,
  card: m.card,
  cardForeground: m.text,
  popover: m.card,
  popoverForeground: m.text,
  primary: m.blue,
  primaryForeground: m.onBlue,
  secondary: m.tint,
  secondaryForeground: m.text,
  muted: m.field,
  mutedForeground: m.muted,
  accent: m.tint,
  accentForeground: m.text,
  border: m.hairline,
  input: m.line,
  inputHover: m.text,
  inputBackground: m.field,
  ring: m.focus,
  brandText: m.blueText,
  brandGradient: `linear-gradient(135deg, ${m.blue}, ${m.focus})`,
  rim: 'transparent',
  rimHover: 'transparent',
  selectedBg: `color-mix(in srgb, ${m.blue} ${m.selected}, transparent)`,
  selectedFg: m.blueText,
  highlightBg: m.tint,
  highlightBorder: 'transparent',
});

/** La sombra de un botón sólido, de su color; con el puntero encima, más abajo y más grande. */
const toneShadow = (tone: string, m: NubeMode, over = false) =>
  `${over ? '0 12px 26px' : '0 8px 20px'} -6px color-mix(in srgb, var(--mimi-${tone}-solid) ${m.tone}, transparent)`;

const shadows = (m: NubeMode): MimiShadowTokens => ({
  card: m.drop,
  popover: m.float,
  neutral: m.drop,
  neutralHover: m.float,
  primary: toneShadow('primary', m),
  primaryHover: toneShadow('primary', m, true),
  success: toneShadow('success', m),
  successHover: toneShadow('success', m, true),
  warning: toneShadow('warning', m),
  warningHover: toneShadow('warning', m, true),
  info: toneShadow('info', m),
  infoHover: toneShadow('info', m, true),
  destructive: toneShadow('destructive', m),
  destructiveHover: toneShadow('destructive', m, true),
});

const variables = (m: NubeMode): MimiThemeVariables => ({
  '--mimi-soft-hover': m.tint,
  '--mimi-button-outline-bg': m.card,
  // También con el puntero encima, que cambia el borde: el foco no puede quedar solo en el halo.
  '--mimi-input-focus-shadow': `0 0 0 1px ${m.focus}`,
  // Un campo es su relleno y una línea abajo; con el foco o con un error, el borde entero.
  '--mimi-input-border': `transparent transparent ${m.line} transparent`,
  '--mimi-input-border-hover': `transparent transparent ${m.text} transparent`,
  // La casilla, el Radio y la zona de File Upload conservan su borde entero.
  '--mimi-choice-border-hover': m.text,
  '--mimi-file-upload-border': m.line,
  '--mimi-primary-hover': m.blueHover,
  '--mimi-primary-solid-hover': m.blueHover,
  '--mimi-primary-text': m.blueText,
  '--mimi-switch-off': m.switchOff,
  '--mimi-choice-switch-border': m.line,
  '--mimi-track': m.track,
  '--mimi-panel-field': `transparent transparent ${m.line} transparent`,
  '--mimi-panel-glass': m.card,
});

const SANS = "'Poppins', ui-sans-serif, system-ui, sans-serif";

/**
 * El tema «Nube» (0.12.0): azul, esquinas de 14 px y sombras de color en lugar de bordes. Los campos
 * van rellenos, con una sola línea abajo; los botones suben 3 px con el puntero encima. La píldora
 * de lo elegido se desliza y los botones se hunden, como en Mimi; sin la luz.
 *
 * ```ts
 * import { MIMI_THEME_NUBE } from '@/components/ui/theme/nube';
 *
 * provideMimiTheme(MIMI_THEME_NUBE)
 * ```
 *
 * Su letra, Poppins, la agrega tu app; sin ella, la del sistema.
 */
export const MIMI_THEME_NUBE: MimiThemePreset = {
  name: 'nube',
  radius: '14px',
  radii: { card: '20px' },
  fonts: { sans: SANS },
  effects: { glow: false, glowRest: false },
  components: { button: { hoverLift: '3px' } },
  shadows: shadows(LIGHT),
  darkShadows: shadows(DARK),
  variables: {
    ...variables(LIGHT),
    '--mimi-button-radius-max': 1,
    '--mimi-radius-panel': '16px',
    '--mimi-radius-option': '10px',
    '--mimi-radius-table': '20px',
    '--mimi-radius-table-body': '14px',
    // Sobre el relleno de los campos y lo resaltado, el rojo de Mimi no llega a 4,5:1 como texto.
    '--mimi-field-error': 'oklch(0.52 0.2 27)',
    '--mimi-destructive-text': 'oklch(0.52 0.2 27)',
    // Sin línea de luz: cada botón lleva la sombra de su color (o la neutra).
    '--mimi-top-light': 'initial',
    '--mimi-button-solid-shadow': 'initial',
    '--mimi-button-outline-shadow': 'initial',
    '--mimi-shadow-field': '0 0 transparent',
    '--mimi-float-shadow': 'var(--mimi-shadow-popover)',
    '--mimi-primary-solid-border': 'transparent',
    '--mimi-success-solid-border': 'transparent',
    '--mimi-warning-solid-border': 'transparent',
    '--mimi-info-solid-border': 'transparent',
    '--mimi-destructive-solid-border': 'transparent',
    // Checkbox y Switch encendidos, azules con la marca blanca.
    '--mimi-choice-tint': '100%',
    '--mimi-choice-dot-mix': '0%',
    '--mimi-choice-dot-size': '45%',
    '--mimi-choice-check-shadow': '0 0 transparent',
  },
  darkVariables: {
    ...variables(DARK),
    '--mimi-field-error': 'initial',
    '--mimi-destructive-text': 'initial',
    '--mimi-choice-thumb': DARK.muted,
  },
  colors: colors(LIGHT),
  // En oscuro la sombra no separa la burbuja de la tarjeta: va un paso más clara.
  darkColors: { ...colors(DARK), tooltip: DARK.tint },
};
