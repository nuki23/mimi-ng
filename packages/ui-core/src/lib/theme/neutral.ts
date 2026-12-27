import type { MimiThemePreset } from './types';

/**
 * El tema «Mono» (0.12.0): Mimi en blanco y negro. Las mismas formas, la misma luz y el mismo
 * movimiento, sin color de marca; el rojo, el verde, el ámbar y el azul quedan solo para los estados.
 *
 * ```ts
 * provideMimiTheme(MIMI_THEME_MONO)
 * ```
 *
 * Es el preset de siempre, `MIMI_THEME_NEUTRAL`, puesto al día con el estilo de la 0.10.0: los dos
 * nombres son el mismo. Los grises son neutros puros (croma 0), sin el tono malva de Mimi.
 */
export const MIMI_THEME_NEUTRAL: MimiThemePreset = {
  name: 'mono',
  variables: {
    // El botón principal aclara algo más que en Mimi: del negro, un 4 % no se nota.
    '--mimi-primary-solid-hover': 'color-mix(in srgb, var(--mimi-primary-solid) 91%, #fff)',
    '--mimi-primary-solid-border': 'color-mix(in srgb, var(--mimi-primary-solid) 87%, #fff)',
    '--mimi-field-press': 'inset 0 2px 8px oklch(0.191 0 0 / 8%)',
  },
  darkVariables: {
    // El botón principal es blanco: su luz, negra. La de los otros colores sigue blanca.
    '--mimi-primary-solid-glow': 'oklch(0 0 0 / 34%)',
    '--mimi-field-press': 'inset 0 2px 8px oklch(0 0 0 / 45%)',
    '--mimi-track': 'oklch(0.301 0 0)',
  },
  colors: {
    background: 'oklch(1 0 0)',
    foreground: 'oklch(0.191 0 0)',
    card: 'oklch(1 0 0)',
    cardForeground: 'oklch(0.191 0 0)',
    popover: 'oklch(1 0 0)',
    popoverForeground: 'oklch(0.191 0 0)',
    primary: 'oklch(0.191 0 0)',
    primaryForeground: 'oklch(1 0 0)',
    secondary: 'oklch(0.967 0 0)',
    secondaryForeground: 'oklch(0.191 0 0)',
    muted: 'oklch(0.967 0 0)',
    mutedForeground: 'oklch(0.475 0 0)',
    accent: 'oklch(0.967 0 0)',
    accentForeground: 'oklch(0.191 0 0)',
    border: 'oklch(0.913 0 0)',
    // Borde de los campos ≥ 3:1 (WCAG 1.4.11), con la misma transparencia que en Mimi.
    input: 'oklch(0.191 0 0 / 50%)',
    inputBackground: 'oklch(1 0 0)',
    ring: 'oklch(0.191 0 0)',
    brandText: 'oklch(0.191 0 0)',
    brandGradient: 'linear-gradient(135deg, oklch(0.191 0 0), oklch(0.475 0 0))',
    rim: 'oklch(0.191 0 0 / 22%)',
  },
  darkColors: {
    background: 'oklch(0.145 0 0)',
    foreground: 'oklch(0.985 0 0)',
    card: 'oklch(0.191 0 0)',
    cardForeground: 'oklch(0.985 0 0)',
    popover: 'oklch(0.214 0 0)',
    popoverForeground: 'oklch(0.985 0 0)',
    primary: 'oklch(0.985 0 0)',
    primaryForeground: 'oklch(0.178 0 0)',
    secondary: 'oklch(0.265 0 0)',
    secondaryForeground: 'oklch(0.985 0 0)',
    muted: 'oklch(0.235 0 0)',
    mutedForeground: 'oklch(0.732 0 0)',
    accent: 'oklch(0.265 0 0)',
    accentForeground: 'oklch(0.985 0 0)',
    border: 'oklch(1 0 0 / 14%)',
    input: 'oklch(1 0 0 / 35%)',
    inputBackground: 'oklch(1 0 0 / 4.5%)',
    ring: 'oklch(1 0 0)',
    brandText: 'oklch(0.985 0 0)',
    brandGradient: 'linear-gradient(135deg, oklch(0.985 0 0), oklch(0.732 0 0))',
  },
};

/** El tema «Mono»: el mismo preset que `MIMI_THEME_NEUTRAL`, con el nombre con el que se presenta. */
export const MIMI_THEME_MONO = MIMI_THEME_NEUTRAL;
