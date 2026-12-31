import type { Tree } from '@angular-devkit/schematics';
import { withEolOf, withLf } from './format';

const BOM = '\uFEFF';

/**
 * El texto de un archivo, sin su marca BOM, o `null` si no está o no es UTF-8: un archivo ajeno con
 * otra codificación no detiene el comando.
 */
export function readTextOrNull(tree: Tree, path: string): string | null {
  if (!tree.exists(path)) return null;
  try {
    return tree.readText(path);
  } catch {
    return null;
  }
}

/** `package.json`, `angular.json`…: `null` si no está o no se entiende. Acepta la marca BOM. */
export function readJsonOrNull<T>(tree: Tree, path: string): T | null {
  const text = readTextOrNull(tree, path);
  if (text === null) return null;
  try {
    return JSON.parse(text.replace(BOM, '')) as T;
  } catch {
    return null;
  }
}

/**
 * Escribe un archivo que quizá ya estaba, con sus finales de línea y su marca BOM. Si lo único que
 * cambiaría es eso, no lo toca. Devuelve si escribió.
 */
export function writeText(tree: Tree, path: string, content: string): boolean {
  if (!tree.exists(path)) {
    tree.create(path, content);
    return true;
  }
  const current = readTextOrNull(tree, path);
  if (current === null) {
    tree.overwrite(path, content);
    return true;
  }
  if (withLf(current) === withLf(content)) return false;
  const bytes = tree.read(path)!;
  const bom = bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf ? BOM : '';
  tree.overwrite(path, bom + withEolOf(content, current));
  return true;
}
