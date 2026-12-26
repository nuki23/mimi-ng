import { COMPONENT_TOKENS, TOKEN_PREFIX, type TokenComponent } from './component-tokens';
import { source, themeBase } from './component-tokens.testing';

/**
 * component-tokens.ts es la única fuente de las tablas «Variables CSS»: esta prueba compara sus
 * nombres con el código de ui-core, en los dos sentidos, para que no se desactualice. Los valores
 * por defecto los comprueba component-defaults.spec.ts.
 */

/**
 * Variables que empiezan como un prefijo de componente pero no son suyas: globales del tema y
 * variables internas que el componente escribe solo (la posición de la flecha del Popover).
 */
const GLOBALS = new Set([
  '--mimi-input-background',
  // Global del tema (borde de los campos con hover): respaldo de --mimi-input-border-hover.
  '--mimi-input-hover',
  // Global del tema (fondo de un campo de solo lectura, utils/field-styles.ts).
  '--mimi-input-readonly',
  '--mimi-switch-off',
  '--mimi-card-foreground',
  // Global del Grupo 2 (G2.0b) que el chip lee como respaldo.
  '--mimi-chip-foreground',
  '--mimi-popover-foreground',
  '--mimi-popover-arrow-offset',
  // La parte visible de la pantalla (visualViewport) y lo que tapa el teclado: las escribe la hoja.
  '--mimi-sheet-visible',
  '--mimi-sheet-keyboard',
  '--mimi-sheet-offset',
  // El radio de la hoja de abajo y su entrada en «Mimi» (0.11.1); «Simple» las apaga.
  '--mimi-sheet-bottom-radius',
  '--mimi-sheet-enter',
  '--mimi-tooltip-foreground',
  '--mimi-tooltip-arrow-offset',
  // Dirección de la entrada y la salida del Toast (arriba o abajo), la escribe el componente.
  '--mimi-toast-enter',
  // Cuántas pestañas hay y cuál se pinta: las escribe Tabs para colocar el indicador.
  '--mimi-tabs-count',
  '--mimi-tabs-index',
  '--mimi-tabs-air',
  '--mimi-tabs-side',
  '--mimi-tabs-tap',
  // Derivadas de la escala de tamaños (theme-base.css, `[data-size]`): las resuelve el tema por
  // tamaño a partir de los tokens públicos (`--mimi-button-height`, `-sm`, `-lg`…).
  // R.8: derivadas por tamaño de Chip, Slider, Toolbar, Menú, Command, Tree, Sortable List, Data
  // Table, Tooltip y Popover.
  '--mimi-chip-h',
  '--mimi-chip-text',
  '--mimi-slider-h',
  '--mimi-slider-thumb-s',
  '--mimi-toolbar-item-s',
  '--mimi-toolbar-icon',
  '--mimi-menu-item-h',
  '--mimi-menu-text',
  '--mimi-command-input-h',
  '--mimi-command-item-h',
  '--mimi-command-text',
  // El aspecto de «Mimi» que «Simple» apaga (0.11.1).
  '--mimi-command-icon-box',
  '--mimi-command-icon-svg',
  '--mimi-command-icon-bg',
  '--mimi-command-icon-active',
  '--mimi-command-danger',
  '--mimi-command-current',
  // Para temas, sin valor en «Mimi» (0.12.0; spec 6.8).
  '--mimi-badge-border',
  '--mimi-toolbar-transition',
  '--mimi-button-press-shift',
  '--mimi-button-press-shadow',
  '--mimi-toast-tone-muted',
  // Internas de Button: su sombra, y la de presionado.
  '--mimi-button-lit',
  '--mimi-button-pressed',
  '--mimi-tree-row-h',
  '--mimi-tree-text',
  '--mimi-sortable-item-h',
  '--mimi-sortable-gap-s',
  '--mimi-table-row-h',
  '--mimi-table-head-h',
  '--mimi-tooltip-text',
  '--mimi-tooltip-px',
  '--mimi-popover-w',
  '--mimi-button-h',
  '--mimi-button-text',
  '--mimi-button-gap-s',
  '--mimi-button-px-s',
  '--mimi-input-h',
  '--mimi-input-text',
  '--mimi-input-px-s',
  '--mimi-input-pe-s',
  '--mimi-avatar-s',
  '--mimi-avatar-text',
  '--mimi-switch-w',
  '--mimi-switch-h',
  '--mimi-checkbox-s',
  '--mimi-toast-min-h',
  '--mimi-toast-py',
  '--mimi-toast-pl',
  '--mimi-toast-title',
  '--mimi-toast-desc',
  '--mimi-toast-icon',
  '--mimi-toast-circle',
  '--mimi-toast-w',
  '--mimi-tabs-h-u',
  '--mimi-tabs-h-p',
  '--mimi-tabs-text-p',
  '--mimi-toggle-group-h',
  '--mimi-toggle-group-px',
  '--mimi-badge-h',
  '--mimi-badge-px-s',
  // La letra en sm (M.34): `initial` en md y lg.
  '--mimi-field-text',
  '--mimi-badge-text',
  '--mimi-toggle-group-text',
  // La sombra de la línea del foco (1.0-23), escrita una vez en el campo: no es un token.
  '--mimi-field-line',
  // Card (R.19).
  '--mimi-card-p',
  '--mimi-card-gap-s',
  // Accordion (G4.1): la escala por tamaño.
  '--mimi-accordion-h',
  '--mimi-accordion-px',
  '--mimi-accordion-text',
  '--mimi-accordion-content-text',
  // Stepper (G4.3): la escala por tamaño.
  '--mimi-stepper-s',
  '--mimi-stepper-number',
  '--mimi-stepper-text',
  '--mimi-stepper-hint',
  // Empty (G5.9): la escala por tamaño.
  '--mimi-empty-p',
  '--mimi-empty-icon-s',
  '--mimi-empty-svg',
  '--mimi-empty-title',
  '--mimi-empty-text',
  '--mimi-empty-gap-s',
  // Rating (G5.8): la escala por tamaño.
  '--mimi-rating-s',
  // Input OTP y File Upload (M.27).
  '--mimi-otp-w',
  '--mimi-otp-h',
  '--mimi-otp-text',
  '--mimi-otp-gap-s',
  '--mimi-file-upload-min-h',
  '--mimi-file-upload-p',
  '--mimi-file-upload-icon-s',
  '--mimi-file-upload-svg',
  '--mimi-file-upload-title',
  '--mimi-file-upload-hint',
  // Calendar (R.8): la escala por tamaño (hasta P5, --mimi-cal-*, que no tenía el prefijo).
  '--mimi-calendar-cell',
  '--mimi-calendar-nav',
  // Globales del Grupo 2 (G2.0b) de la zona de File Upload (hasta P5, --mimi-dropzone*).
  '--mimi-file-upload-dropzone',
  '--mimi-file-upload-dropzone-active',
  '--mimi-file-upload-dropzone-active-border',
  // Sidebar en «Mimi» (0.11.1), que «Simple» apaga, y el alto de sus ítems.
  '--mimi-sidebar-item-h',
  '--mimi-sidebar-current-fg',
  '--mimi-sidebar-fold-w',
  '--mimi-sidebar-w',
  '--mimi-sidebar-p',
  '--mimi-sidebar-gap',
  '--mimi-sidebar-fg',
  '--mimi-sidebar-fg-hover',
  '--mimi-sidebar-weight',
  '--mimi-sidebar-badge-h',
  '--mimi-sidebar-badge-text',
  '--mimi-sidebar-motion',
  // Tree (0.11.1): lo mismo; `-level` lo pone cada fila.
  '--mimi-tree-start',
  '--mimi-tree-step',
  '--mimi-tree-guide',
  '--mimi-tree-level',
  '--mimi-tree-caret',
  '--mimi-tree-turn',
  '--mimi-tree-gap',
  '--mimi-tree-pe',
  // Toolbar (0.11.1): lo mismo.
  '--mimi-toolbar-gap',
  '--mimi-toolbar-full',
  '--mimi-toolbar-ring-off',
  '--mimi-toolbar-edge',
  '--mimi-toolbar-on-fg',
  '--mimi-toolbar-pressed-fg',
  '--mimi-toolbar-focus',
  '--mimi-toolbar-focus-on',
  '--mimi-toolbar-glass',
  '--mimi-toolbar-solid',
  '--mimi-toolbar-line',
  '--mimi-toolbar-line-gap',
  // Image Preview (0.11.1): lo mismo.
  '--mimi-image-preview-gap',
  '--mimi-image-preview-bar-p',
  '--mimi-image-preview-px',
  '--mimi-image-preview-line',
  '--mimi-image-preview-disc',
  '--mimi-image-preview-disc-shadow',
  '--mimi-image-preview-thumb',
  '--mimi-image-preview-photo',
  '--mimi-image-preview-strip',
  '--mimi-image-preview-strip-p',
  '--mimi-image-preview-strip-gap',
  '--mimi-image-preview-strip-w',
  '--mimi-image-preview-strip-h',
  '--mimi-image-preview-strip-line',
  '--mimi-image-preview-strip-opacity',
  '--mimi-image-preview-cell',
  // Color Picker (0.11.1): lo mismo.
  '--mimi-color-picker-w',
  '--mimi-color-picker-area-h',
  '--mimi-color-picker-area-edge',
  '--mimi-color-picker-hue-h',
  '--mimi-color-picker-knob',
  '--mimi-color-picker-knob-line',
  '--mimi-color-picker-knob-shadow',
  '--mimi-color-picker-edge',
  '--mimi-color-picker-swatch-room',
  '--mimi-color-picker-row',
  '--mimi-color-picker-touch',
  '--mimi-color-picker-text',
  '--mimi-color-picker-format-w',
  '--mimi-color-picker-format-p',
  '--mimi-color-picker-format-item',
  '--mimi-color-picker-format-on',
  '--mimi-color-picker-format-edge',
  '--mimi-color-picker-pill',
  '--mimi-color-picker-chip',
  '--mimi-color-picker-chevron',
  // File Upload (0.11.1): lo mismo.
  '--mimi-file-upload-line',
  '--mimi-file-upload-over-scale',
  '--mimi-file-upload-over-line',
  '--mimi-file-upload-over-animation',
  '--mimi-file-upload-icon-lift',
  '--mimi-file-upload-icon-grow',
  '--mimi-file-upload-icon-radius',
  '--mimi-file-upload-emblem',
  '--mimi-file-upload-emblem-sm',
  '--mimi-file-upload-emblem-lg',
  '--mimi-file-upload-card',
  '--mimi-file-upload-thumb',
  '--mimi-file-upload-thumb-radius',
  '--mimi-file-upload-bar',
  '--mimi-file-upload-action',
  // Lo mismo en Toggle Group (G2.1).
  '--mimi-toggle-group-count',
  '--mimi-toggle-group-index',
]);

describe('Variables CSS de cada componente (component-tokens.ts)', () => {
  for (const component of Object.keys(COMPONENT_TOKENS) as TokenComponent[]) {
    it(`${component}: la lista coincide con el código de ui-core`, () => {
      const code = source(component);
      const prefix = TOKEN_PREFIX[component];
      const inCode = new Set(
        [...code.matchAll(new RegExp(`--mimi-${prefix}-[a-z0-9-]+`, 'g'))]
          .map((m) => m[0])
          .filter((name) => !GLOBALS.has(name)),
      );
      const listed = COMPONENT_TOKENS[component].map((t) => t.name);
      // Todo lo que usa el código está en la tabla.
      expect([...inCode].filter((name) => !listed.includes(name))).toEqual([]);
      // Todo lo de la tabla existe: en el componente, declarado en el tema (--mimi-badge-radius) o
      // leído por la escala de tamaños del tema (--mimi-button-height-sm: `var(--mimi-button-height-sm, …)`).
      expect(
        listed.filter(
          (name) =>
            !inCode.has(name) &&
            !themeBase.includes(`${name}:`) &&
            !themeBase.includes(`var(${name},`),
        ),
      ).toEqual([]);
    });
  }
});
