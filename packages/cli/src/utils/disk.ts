import { createHash } from 'node:crypto';
import {
  accessSync,
  constants,
  existsSync,
  readFileSync,
  unlinkSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { type Rule, SchematicsException, type Tree } from '@angular-devkit/schematics';

/**
 * Lo que el árbol del schematic no puede saber: si otro comando está escribiendo a la vez y si se
 * puede escribir en cada archivo. Angular escribe los cambios al final, archivo por archivo: si uno
 * falla a mitad, el proyecto queda a medias.
 */

/**
 * La carpeta del workspace en el disco, o `null` si el árbol no es de ahí (las pruebas): se busca
 * subiendo desde donde se ejecuta y se comprueba que `angular.json` sea el mismo.
 */
export function workspaceRoot(tree: Tree): string | null {
  const inTree = tree.read('angular.json')?.toString('utf-8');
  if (inTree === undefined) return null;
  for (let dir = process.cwd(); ; dir = dirname(dir)) {
    const file = join(dir, 'angular.json');
    if (existsSync(file)) return readFileSync(file, 'utf8') === inTree ? dir : null;
    if (dirname(dir) === dir) return null;
  }
}

/** El archivo de bloqueo de un proyecto: fuera de él, para no ensuciar su git. */
export const lockPath = (root: string) =>
  join(
    tmpdir(),
    `mimi-ng-${createHash('sha1').update(root.toLowerCase()).digest('hex').slice(0, 16)}.lock`,
  );

/** Un bloqueo más viejo es de un comando que se cortó (su número de proceso puede ser ya de otro). */
const LOCK_MAX_AGE = 60 * 60 * 1000;

/** ¿El comando que tomó el bloqueo sigue corriendo? */
function isAlive([pid, since]: readonly number[]): boolean {
  if (!(Date.now() - since < LOCK_MAX_AGE)) return false;
  try {
    process.kill(pid, 0);
    return true;
  } catch (error) {
    // Existe, pero es de otro usuario.
    return (error as { code?: string }).code === 'EPERM';
  }
}

/** Quién tiene el bloqueo (proceso y hora). Recién creado puede estar vacío: se espera un poco. */
function lockOwner(path: string): number[] {
  for (let attempt = 0; attempt < 10; attempt++) {
    try {
      const owner = readFileSync(path, 'utf8').split(' ').map(Number);
      if (owner.length === 2) return owner;
    } catch {
      return [Number.NaN, 0];
    }
    Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 20);
  }
  return [Number.NaN, 0];
}

/**
 * Toma el bloqueo del proyecto y devuelve cómo soltarlo, o `null` si lo tiene otro comando que
 * sigue corriendo. El de uno que se cortó no cuenta. Si no se puede crear (sin permiso en la
 * carpeta temporal), se sigue sin él.
 */
export function takeLock(root: string): (() => void) | null {
  const path = lockPath(root);
  const release = () => {
    try {
      unlinkSync(path);
    } catch {
      // Ya no está.
    }
  };
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      writeFileSync(path, `${process.pid} ${Date.now()}`, { flag: 'wx' });
      return release;
    } catch (error) {
      if ((error as { code?: string }).code !== 'EEXIST') return () => undefined;
      const owner = lockOwner(path);
      if (owner[0] === process.pid) return () => undefined;
      if (isAlive(owner)) return null;
      release();
    }
  }
  return null;
}

/**
 * Corre las reglas de `plan` como el único comando de Mimi en el proyecto. Dos comandos a la vez leen
 * el mismo `mimi.json`, y el último que escribe borra lo que anotó el otro: por eso el bloqueo se
 * toma antes de leer nada. Se suelta al terminar el proceso, cuando Angular ya escribió los archivos.
 *
 * `plan` recibe la regla que comprueba que se pueda escribir en todo lo que cambia: va después de la
 * última que cambia algo y antes del resumen, que si no diría «actualizado» de lo que no se escribió.
 */
export async function exclusively(
  tree: Tree,
  plan: (writable: Rule) => Rule | Promise<Rule>,
): Promise<Rule> {
  const root = workspaceRoot(tree);
  if (!root) return plan(() => undefined);
  const release = takeLock(root);
  if (!release) {
    throw new SchematicsException(
      'Otro comando de Mimi está escribiendo en este proyecto. Espera a que termine y vuelve a ' +
        'ejecutar este. No se cambió nada. (Para agregar varios componentes, ponlos en un solo ' +
        'comando: ng g mimi button input.)',
    );
  }
  process.once('exit', release);
  return plan((after) => assertWritable(after, root));
}

function assertWritable(tree: Tree, root: string): void {
  const readOnly = tree.actions
    .map((action) => action.path.slice(1))
    .filter((path) => {
      const file = join(root, path);
      if (!existsSync(file)) return false;
      try {
        accessSync(file, constants.W_OK);
        return false;
      } catch {
        return true;
      }
    });
  if (readOnly.length === 0) return;
  const one = readOnly.length === 1;
  throw new SchematicsException(
    `No se puede escribir en ${readOnly.join(', ')}: ${one ? 'es' : 'son'} de solo lectura. ` +
      `Quítale${one ? '' : 's'} esa marca y vuelve a ejecutar el comando. No se cambió nada.`,
  );
}
