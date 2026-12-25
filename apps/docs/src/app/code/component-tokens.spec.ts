import { COMPONENT_TOKENS, TOKEN_PREFIX, type TokenComponent } from './component-tokens';

/**
 * component-tokens.ts es la única fuente de las tablas «Variables CSS»: esta prueba la compara
 * con el código de ui-core, en los dos sentidos, para que no se desactualice. Las pruebas corren
 * en Node: se leen los archivos con fs, sin importarlo (ver commands.spec.ts).
 */
const tokensNode = (
  globalThis as unknown as { process: { cwd(): string; getBuiltinModule(id: string): unknown } }
).process;
const tokensFs = tokensNode.getBuiltinModule('node:fs') as {
  readdirSync(path: string): string[];
  readFileSync(path: string, encoding: 'utf8'): string;
};
const LIB = `${tokensNode.cwd()}/packages/ui-core/src/lib`;

/** Carpeta del componente; una lista si la tabla es de varios (el calendario y sus campos). */
const FOLDER: Record<TokenComponent, string | readonly string[]> = {
  avatar: 'avatar',
  badge: 'badge',
  button: 'button',
  card: 'card',
  checkbox: 'checkbox',
  formField: 'form-field',
  input: 'input',
  separator: 'separator',
  skeleton: 'skeleton',
  switch: 'switch',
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
  inputMask: 'input-mask',
  inputOtp: 'input-otp',
  chip: 'chip',
  tagsInput: 'tags-input',
  slider: 'slider',
  combobox: 'combobox',
  date: ['calendar', 'date-picker', 'date-range'],
  fileUpload: 'file-upload',
  colorPicker: 'color-picker',
  tree: 'tree',
  sortable: 'sortable-list',
  command: 'command',
  dataTable: 'data-table',
  loading: 'loading',
  sheet: 'sheet',
  accordion: 'accordion',
  stepper: 'stepper',
  empty: 'empty',
  radioGroup: 'radio-group',
  scrollArea: 'scroll-area',
  timePicker: 'time-picker',
  rating: 'rating',
  timeline: 'timeline',
  imagePreview: 'image-preview',
  sidebar: 'sidebar',
};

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
  '--mimi-tooltip-foreground',
  '--mimi-tooltip-arrow-offset',
  // Dirección de la entrada y la salida del Toast (arriba o abajo), la escribe el componente.
  '--mimi-toast-enter',
  // Cuántas pestañas hay y cuál se pinta: las escribe Tabs para colocar el indicador.
  '--mimi-tabs-count',
  '--mimi-tabs-index',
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
  // Lo mismo en Toggle Group (G2.1).
  '--mimi-toggle-group-count',
  '--mimi-toggle-group-index',
]);

/**
 * Utilidades que llevan los tokens de un componente: los estados de los campos
 * (`utils/field-styles.ts`, 12/11/2026) usan los de Input en todos los campos.
 */
const SHARED_SOURCES: Partial<Record<TokenComponent, readonly string[]>> = {
  input: ['utils/field-styles.ts'],
  // Las celdas y encabezados de la Data Table son los de la capa base (R.20).
  dataTable: ['components/table/table.ts'],
  // La hoja común (R.34): el Sheet público es una capa fina sobre ella.
  sheet: ['utils/sheet.ts'],
};

/** Código del componente (sin pruebas). */
function source(component: TokenComponent): string {
  const folders = FOLDER[component];
  const own = (typeof folders === 'string' ? [folders] : folders).flatMap((folder) => {
    const dir = `${LIB}/components/${folder}`;
    return tokensFs
      .readdirSync(dir)
      .filter((f) => f.endsWith('.ts') && !f.endsWith('.spec.ts'))
      .map((f) => tokensFs.readFileSync(`${dir}/${f}`, 'utf8'));
  });
  const shared = (SHARED_SOURCES[component] ?? []).map((file) =>
    tokensFs.readFileSync(`${LIB}/${file}`, 'utf8'),
  );
  return [...own, ...shared].join('\n');
}
const themeBase = tokensFs.readFileSync(`${LIB}/theme/theme-base.css`, 'utf8');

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
