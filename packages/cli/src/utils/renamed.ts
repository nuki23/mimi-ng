import type { DirEntry, Tree } from '@angular-devkit/schematics';

/**
 * Nombres de Mimi que cambiaron sin dar error en el proyecto del usuario (P5 de
 * `docs/spec/api-1.0.md`, 0.9.0): una variable CSS vieja en su CSS deja de aplicarse sin aviso, y
 * una salida vieja en una plantilla (`(datePick)`) deja de llamarse. Al actualizar, la CLI los
 * busca en el CSS y las plantillas del usuario y avisa con el nombre nuevo, **sin cambiar sus
 * archivos** (son suyos).
 *
 * Cada regla solo encuentra nombres viejos: ningún nombre nuevo las cumple (lo comprueba
 * `renamed.spec.ts`).
 */
interface Rename {
  readonly pattern: RegExp;
  readonly to: (old: string) => string;
}

/** Las variables de la familia de fechas: cada una pasa a la de su componente. */
const DATE_VARS: Record<string, string> = {
  'cell-hover': 'calendar-cell-hover',
  'cell-radius': 'calendar-cell-radius',
  'cell-size': 'calendar-cell-size',
  range: 'calendar-range',
  'selected-bg': 'calendar-selected-bg',
  'selected-fg': 'calendar-selected-fg',
  'today-ring': 'calendar-today-ring',
  'menu-bg': 'date-picker-menu-bg',
  'menu-shadow': 'date-picker-menu-shadow',
  padding: 'date-picker-padding',
  'presets-width': 'date-range-presets-width',
};
const TAGS_VARS = ['chip-readonly-border', 'full-border', 'gap', 'input-min-width', 'padding'];

const prefix =
  (from: string, to: string) =>
  (old: string): string =>
    to + old.slice(from.length);

export const MIMI_RENAMES: readonly Rename[] = [
  // El relleno de la 0.1.0 (`--mimi-btn-padding…`) se quitó en la 0.8.0: no tiene nombre nuevo.
  {
    pattern: /--mimi-btn-(?!padding)[a-z0-9-]+/g,
    to: prefix('--mimi-btn-', '--mimi-button-'),
  },
  { pattern: /--mimi-cal-[a-z0-9-]+/g, to: prefix('--mimi-cal-', '--mimi-calendar-') },
  {
    pattern: /--mimi-upload-[a-z0-9-]+/g,
    to: prefix('--mimi-upload-', '--mimi-file-upload-'),
  },
  {
    pattern: /--mimi-dropzone(?:-[a-z0-9-]+)?(?![a-z0-9-])/g,
    to: prefix('--mimi-dropzone', '--mimi-file-upload-dropzone'),
  },
  {
    pattern: /--mimi-number-(?!input-)[a-z0-9-]+/g,
    to: prefix('--mimi-number-', '--mimi-number-input-'),
  },
  {
    pattern: new RegExp(`--mimi-tags-(?:${TAGS_VARS.join('|')})(?![a-z0-9-])`, 'g'),
    to: prefix('--mimi-tags-', '--mimi-tags-input-'),
  },
  {
    pattern: /--mimi-toggle-(?!group-)[a-z0-9-]+/g,
    to: prefix('--mimi-toggle-', '--mimi-toggle-group-'),
  },
  {
    pattern: new RegExp(`--mimi-date-(?:${Object.keys(DATE_VARS).join('|')})(?![a-z0-9-])`, 'g'),
    to: (old) => `--mimi-${DATE_VARS[old.slice('--mimi-date-'.length)]}`,
  },
  // Las clases de Tailwind de esos colores (`--color-dropzone*` → `--color-file-upload-dropzone*`).
  {
    pattern:
      /(?<![\w-])(?:bg|border|ring|outline|text|fill|stroke|from|via|to|shadow|divide|accent|caret|decoration)-dropzone(?:-active(?:-border)?)?(?![\w-])/g,
    to: (old) => old.replace('-dropzone', '-file-upload-dropzone'),
  },
  // P3: la salida de Calendar (en una plantilla, Angular la toma por un evento del DOM).
  { pattern: /\(datePick\)/g, to: () => '(selected)' },
];

/** Dónde se busca: el CSS y las plantillas (también las de un `.ts`, en línea). */
const SCANNED = /\.(css|scss|sass|less|html|ts)$/;
const SKIPPED_DIRS = new Set(['node_modules', 'dist', '.angular', '.git', '.mimi', '.nx']);

export interface RenamedUse {
  file: string;
  line: number;
  old: string;
  renamed: string;
}

/** Los nombres viejos de un texto, con su línea (desde 1). */
export function renamedIn(text: string): Omit<RenamedUse, 'file'>[] {
  const found: Omit<RenamedUse, 'file'>[] = [];
  const lines = text.split(/\r?\n/);
  lines.forEach((content, index) => {
    for (const { pattern, to } of MIMI_RENAMES) {
      for (const match of content.matchAll(pattern)) {
        found.push({ line: index + 1, old: match[0], renamed: to(match[0]) });
      }
    }
  });
  return found;
}

/**
 * Los usos de nombres viejos en el proyecto, fuera de `skip` y de `node_modules`, `dist`,
 * `.mimi`… (las copias originales de `.mimi/base/` son de Mimi, no del usuario).
 */
export function findRenamed(tree: Tree, skip: readonly string[]): RenamedUse[] {
  const skipped = skip.map((dir) => `/${dir.replace(/^\/+|\/+$/g, '')}`);
  const found: RenamedUse[] = [];
  const visit = (dir: DirEntry): void => {
    if (skipped.includes(dir.path)) return;
    for (const name of dir.subfiles) {
      if (!SCANNED.test(name)) continue;
      const path = `${dir.path === '/' ? '' : dir.path}/${name}`;
      const text = tree.readText(path);
      for (const use of renamedIn(text)) found.push({ file: path.slice(1), ...use });
    }
    for (const name of dir.subdirs) {
      if (!SKIPPED_DIRS.has(name)) visit(dir.dir(name));
    }
  };
  visit(tree.getDir('/'));
  // Por archivo y línea: el mismo orden en cualquier sistema de archivos.
  return found.sort((a, b) => (a.file < b.file ? -1 : a.file > b.file ? 1 : a.line - b.line));
}

/** Hasta cuántas líneas se listan (el resto se cuenta). */
const MAX_LINES = 30;

/** El aviso, o `null` si no hay nada. */
export function renamedMessage(uses: readonly RenamedUse[]): string | null {
  if (uses.length === 0) return null;
  const lines = uses
    .slice(0, MAX_LINES)
    .map((use) => `  ${use.file}:${use.line}  ${use.old} → ${use.renamed}`);
  const rest = uses.length - MAX_LINES;
  if (rest > 0) lines.push(`  … y ${rest} más`);
  return (
    'Tu proyecto usa nombres de Mimi que cambiaron en la 0.9.0 y que no dan error ' +
    '(una variable CSS vieja deja de aplicarse; una salida vieja deja de llamarse). ' +
    `No se cambió nada en tus archivos; cámbialos tú:\n${lines.join('\n')}`
  );
}
