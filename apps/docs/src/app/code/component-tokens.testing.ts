import type { TokenComponent } from './component-tokens';

/**
 * El código de ui-core que lee cada tabla «Variables CSS», para las dos pruebas que las comparan:
 * los nombres (component-tokens.spec.ts) y los valores por defecto (component-defaults.spec.ts).
 * Las pruebas corren en Node: se leen los archivos con fs, sin importarlo (ver commands.spec.ts).
 */
const tokensNode = (
  globalThis as unknown as { process: { cwd(): string; getBuiltinModule(id: string): unknown } }
).process;
const tokensFs = tokensNode.getBuiltinModule('node:fs') as {
  readdirSync(path: string): string[];
  readFileSync(path: string, encoding: 'utf8'): string;
};
const LIB = `${tokensNode.cwd()}/packages/ui-core/src/lib`;

/** Un archivo de ui-core, por su ruta desde `src/lib`. */
export const readLib = (path: string) => tokensFs.readFileSync(`${LIB}/${path}`, 'utf8');

/** Carpeta del componente; una lista si la tabla es de varios (el calendario y sus campos). */
export const FOLDER: Record<TokenComponent, string | readonly string[]> = {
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
 * Utilidades que llevan los tokens de un componente: los estados de los campos
 * (`utils/field-styles.ts`, 12/11/2026) usan los de Input en todos los campos.
 */
const SHARED_SOURCES: Partial<Record<TokenComponent, readonly string[]>> = {
  input: ['utils/field-styles.ts'],
  // La caja, que comparte con Tree, y el disparador de los campos de fecha y de hora.
  checkbox: ['utils/checkbox-box.ts'],
  date: ['utils/date-field.ts'],
  // Las celdas y encabezados de la Data Table son los de la capa base (R.20).
  dataTable: ['components/table/table.ts', 'components/table/table-styles.ts'],
  // La hoja común (R.34): el Sheet público es una capa fina sobre ella.
  sheet: ['utils/sheet.ts'],
};

/** Código del componente (sin pruebas). */
export function source(component: TokenComponent): string {
  const folders = FOLDER[component];
  const own = (typeof folders === 'string' ? [folders] : folders).flatMap((folder) =>
    tokensFs
      .readdirSync(`${LIB}/components/${folder}`)
      .filter((f) => f.endsWith('.ts') && !f.endsWith('.spec.ts'))
      .map((f) => readLib(`components/${folder}/${f}`)),
  );
  return [...own, ...(SHARED_SOURCES[component] ?? []).map(readLib)].join('\n');
}

export const themeBase = readLib('theme/theme-base.css');
