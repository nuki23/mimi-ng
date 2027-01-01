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

/** Las tablas cuya carpeta no se llama como ellas (el calendario y sus campos comparten una). */
const FOLDERS: Partial<Record<TokenComponent, readonly string[]>> = {
  date: ['calendar', 'date-picker', 'date-range'],
  sortable: ['sortable-list'],
};

/** Las carpetas de una tabla: su nombre con guiones (`inputOtp` → `input-otp`), si no dice otra. */
const foldersOf = (component: TokenComponent) =>
  FOLDERS[component] ?? [component.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)];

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
  const own = foldersOf(component).flatMap((folder) =>
    tokensFs
      .readdirSync(`${LIB}/components/${folder}`)
      .filter((f) => f.endsWith('.ts') && !f.endsWith('.spec.ts'))
      .map((f) => readLib(`components/${folder}/${f}`)),
  );
  return [...own, ...(SHARED_SOURCES[component] ?? []).map(readLib)].join('\n');
}

export const themeBase = readLib('theme/theme-base.css');
