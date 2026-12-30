import type { DirEntry, Tree } from '@angular-devkit/schematics';
import { workspaceProjects } from './workspace';

/** Carpetas que no son código del usuario: lo instalado, lo generado y las copias de Mimi. */
const SKIPPED_DIRS = new Set([
  'node_modules',
  'dist',
  'coverage',
  'tmp',
  '.angular',
  '.git',
  '.mimi',
  '.nx',
  '.cache',
]);

/** Topes: un enlace a una carpeta de arriba no termina nunca, y un aviso no puede tardar minutos. */
const MAX_DEPTH = 25;
const MAX_FILES = 20_000;

/**
 * Los archivos del código del usuario: los de las carpetas `sourceRoot` de `angular.json` y las de
 * `extra` (los componentes pueden estar fuera); si no hay ninguna, los de todo el workspace.
 */
export function* projectFiles(tree: Tree, extra: readonly string[] = []): Generator<string> {
  const candidates = [...workspaceProjects(tree).map((project) => project.sourceRoot), ...extra];
  const dirs = [...new Set(candidates)].filter((dir) => hasContent(tree, dir));
  // Sin las que están dentro de otra.
  const roots = dirs.filter(
    (dir) => !dirs.some((other) => other !== dir && (!other || `${dir}/`.startsWith(`${other}/`))),
  );
  let left = MAX_FILES;
  const visit = function* (dir: DirEntry, depth: number): Generator<string> {
    for (const name of dir.subfiles) {
      if (left-- <= 0) return;
      yield `${dir.path === '/' ? '' : dir.path}/${name}`.slice(1);
    }
    if (depth >= MAX_DEPTH) return;
    for (const name of dir.subdirs) {
      if (left-- <= 0) return;
      if (!SKIPPED_DIRS.has(name)) yield* visit(dir.dir(name), depth + 1);
    }
  };
  for (const root of roots.length > 0 ? roots : ['']) yield* visit(tree.getDir(`/${root}`), 0);
}

/** ¿La carpeta existe y tiene algo dentro? (Un árbol de schematics no tiene carpetas vacías.) */
export function hasContent(tree: Tree, dir: string): boolean {
  const entry = tree.getDir(`/${dir}`);
  return entry.subfiles.length + entry.subdirs.length > 0;
}
