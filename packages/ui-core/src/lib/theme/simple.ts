import type { MimiThemePreset, MimiThemeVariables } from './types';

/**
 * Lo que se apaga: con `initial`, cada componente vuelve a su valor de respaldo, que es el de la
 * 0.9.8. Vale en claro y en oscuro (theme-base.css las escribe en los dos).
 */
const OFF = {
  // Bordes, fondos suaves y luz.
  '--mimi-rim': 'initial',
  '--mimi-rim-hover': 'initial',
  '--mimi-top-light': 'initial',
  '--mimi-soft-hover': 'initial',
  '--mimi-soft-bg': 'initial',
  '--mimi-shadow-field': '0 0 transparent',
  '--mimi-field-press': 'initial',
  '--mimi-input-border-focus': 'initial',
  '--mimi-choice-switch-border': 'initial',
  '--mimi-choice-check-shadow': 'initial',
  '--mimi-choice-halo': 'initial',
  '--mimi-glow-color': 'initial',
  '--mimi-glow-edge': 'initial',
  // Selección.
  '--mimi-selected-bg': 'initial',
  '--mimi-selected-fg': 'initial',
  '--mimi-selected-border': 'initial',
  '--mimi-highlight-bg': 'initial',
  '--mimi-highlight-border': 'initial',
  '--mimi-range-bg': 'initial',
  '--mimi-selected-shadow': 'initial',
  '--mimi-highlight-shadow': 'initial',
  '--mimi-highlight-muted': 'initial',
  '--mimi-float-shadow': 'initial',
  '--mimi-mark-bg': 'initial',
  '--mimi-box-bg': 'initial',
  '--mimi-box-card': 'initial',
  '--mimi-box-open-shadow': 'initial',
  '--mimi-box-footer-glass': 'initial',
  '--mimi-box-footer-shadow': 'initial',
  '--mimi-toast-tone-bg': 'initial',
  '--mimi-toast-tone-border': 'initial',
  // Botones sólidos: el color del tono, con su texto, su hover y su sombra.
  '--mimi-primary-solid': 'initial',
  '--mimi-primary-solid-foreground': 'initial',
  '--mimi-primary-solid-hover': 'initial',
  '--mimi-primary-solid-border': 'initial',
  '--mimi-success-solid': 'initial',
  '--mimi-success-solid-foreground': 'initial',
  '--mimi-success-solid-hover': 'initial',
  '--mimi-success-solid-border': 'initial',
  '--mimi-warning-solid': 'initial',
  '--mimi-warning-solid-foreground': 'initial',
  '--mimi-warning-solid-hover': 'initial',
  '--mimi-warning-solid-border': 'initial',
  '--mimi-info-solid': 'initial',
  '--mimi-info-solid-foreground': 'initial',
  '--mimi-info-solid-hover': 'initial',
  '--mimi-info-solid-border': 'initial',
  '--mimi-destructive-solid': 'initial',
  '--mimi-destructive-solid-foreground': 'initial',
  '--mimi-destructive-solid-hover': 'initial',
  '--mimi-destructive-solid-border': 'initial',
} as const satisfies MimiThemeVariables;

/**
 * El tema «Simple» (0.10.0): el aspecto que tenía Mimi hasta la 0.9.9. Sin luz, sin píldoras que se
 * deslizan, con los radios, los altos y los colores de antes.
 *
 * ```ts
 * provideMimiTheme(MIMI_THEME_SIMPLE)
 * ```
 *
 * Para partir de él: `provideMimiTheme({ ...MIMI_THEME_SIMPLE, radius: '0.5rem' })`. Casi todo va en
 * `variables`, que se escribe primero: así `colors`, `controls` o `effects` cambian solo lo que
 * digan y no pisan lo demás.
 */
export const MIMI_THEME_SIMPLE: MimiThemePreset = {
  name: 'simple',
  variables: {
    ...OFF,
    '--mimi-glow-strength': '0',
    '--mimi-highlight-motion': '0s',
    '--mimi-group-overflow': 'initial',
    '--mimi-input': 'oklch(0.65 0.014 292)',
    // Con el dedo, los controles `md` ya medían 44 px.
    '--mimi-control-height': 'var(--mimi-control-height-touch, 2.5rem)',
    '--mimi-control-height-sm': '2rem',
    '--mimi-control-height-lg': '3rem',
    '--mimi-focus-offset': '2px',
    '--mimi-glow-solid': 'initial',
    '--mimi-glow-solid-edge': 'initial',
    '--mimi-button-solid-shadow': 'initial',
    '--mimi-button-outline-bg': 'initial',
    '--mimi-button-outline-shadow': 'initial',
    '--mimi-button-font-weight': 'initial',
    '--mimi-button-press-ring': 'initial',
    '--mimi-button-focus-solid': 'initial',
    // Radios.
    '--mimi-radius-card': 'min(calc(var(--mimi-radius) + 4px), 24px)',
    '--mimi-radius-panel': 'initial',
    '--mimi-radius-mark': 'initial',
    '--mimi-mark-edge': 'initial',
    '--mimi-code-width': 'initial',
    '--mimi-code-height': 'initial',
    '--mimi-code-text': 'initial',
    '--mimi-radius-option': 'initial',
    '--mimi-radius-group-item': 'initial',
    '--mimi-radius-table': 'initial',
    '--mimi-radius-table-body': 'initial',
    '--mimi-checkbox-radius': 'initial',
    '--mimi-button-radius-ratio': 'initial',
    '--mimi-button-radius-max': 'initial',
    // Letra, relleno y tamaños.
    '--mimi-control-text': 'initial',
    '--mimi-control-text-sm': 'initial',
    '--mimi-control-text-lg': 'initial',
    '--mimi-control-px': 'initial',
    '--mimi-control-px-sm': 'initial',
    '--mimi-control-px-lg': 'initial',
    '--mimi-input-px': 'initial',
    '--mimi-choice-size': 'initial',
    '--mimi-choice-size-sm': 'initial',
    '--mimi-choice-size-lg': 'initial',
    '--mimi-choice-switch-width': 'initial',
    '--mimi-choice-switch-width-sm': 'initial',
    '--mimi-choice-switch-width-lg': 'initial',
    '--mimi-choice-tint': 'initial',
    '--mimi-choice-edge': 'initial',
    '--mimi-choice-dot-mix': 'initial',
    '--mimi-choice-dot-size': 'initial',
    '--mimi-choice-on-shadow': 'initial',
    '--mimi-choice-thumb': 'initial',
    // Movimiento: todos se hundían igual y sin resorte.
    '--mimi-press-scale-field': 'var(--mimi-press-scale)',
    '--mimi-move': '0.15s cubic-bezier(0.2, 0.8, 0.2, 1)',
    '--mimi-ease-glide': 'initial',
    '--mimi-ease-spring': 'initial',
    '--mimi-spring-from': 'initial',
    '--mimi-spring-blur': 'initial',
    '--mimi-spring': 'initial',
    // Listas, menús y Accordion.
    '--mimi-list-item-height': 'initial',
    '--mimi-list-item-height-sm': 'initial',
    '--mimi-list-item-height-lg': 'initial',
    '--mimi-list-item-px': 'initial',
    '--mimi-list-padding': 'initial',
    '--mimi-list-check': 'initial',
    '--mimi-selected-font-weight': 'initial',
    '--mimi-box-gap': 'initial',
    '--mimi-box-edge': 'initial',
    '--mimi-box-line': 'initial',
    '--mimi-box-icon-px': 'initial',
    '--mimi-box-footer': 'initial',
    '--mimi-box-footer-justify': 'initial',
    '--mimi-box-footer-px': 'initial',
    '--mimi-box-footer-room': 'initial',
    '--mimi-box-range-px': 'initial',
    // Grupos, Tooltip, Toast y Slider.
    '--mimi-rim-width': 'initial',
    '--mimi-toggle-group-padding': 'initial',
    '--mimi-group-item-height': 'initial',
    '--mimi-group-font-weight': 'initial',
    '--mimi-group-hover': 'initial',
    '--mimi-group-inset': 'initial',
    '--mimi-tooltip': 'oklch(0.205 0 0)',
    '--mimi-tooltip-foreground': 'oklch(0.985 0 0)',
    '--mimi-tooltip-radius': 'initial',
    '--mimi-tooltip-arrow': 'initial',
    '--mimi-tooltip-font-weight': 'initial',
    '--mimi-toast-radius': 'initial',
    '--mimi-toast-icon-box': 'initial',
    '--mimi-toast-icon-bg': 'initial',
    '--mimi-slider-height': 'initial',
    '--mimi-slider-thumb-size': 'initial',
  },
  darkVariables: {
    ...OFF,
    // El mismo del tema base: `variables` pone el de claro en los dos modos.
    '--mimi-input': 'oklch(1 0.007 292 / 35%)',
    '--mimi-tooltip': 'oklch(0.922 0 0)',
    '--mimi-tooltip-foreground': 'oklch(0.205 0 0)',
    // La píldora de Tabs y de Toggle Group, más clara que su contenedor y con una sombra corta que
    // no sale de sus 3 a 4 px de margen.
    '--mimi-tabs-pill-active': 'color-mix(in oklab, var(--mimi-foreground) 12%, var(--mimi-muted))',
    '--mimi-tabs-pill-shadow': 'inset 0 1px 0 oklch(1 0 0 / 0.07), 0 1px 1px oklch(0 0 0 / 0.4)',
    '--mimi-toggle-group-indicator': 'var(--mimi-tabs-pill-active)',
    '--mimi-toggle-group-indicator-shadow': 'var(--mimi-tabs-pill-shadow)',
  },
  radius: '0.75rem',
};
