import type { Tree } from '@angular-devkit/schematics';
import { readJsonOrNull } from './text';

/** Versiones y rangos de npm, para comparar lo que tiene el proyecto con lo que pide Mimi. */
export type Version = [number, number, number];

/**
 * La versión mínima de Angular. Con las anteriores, en los controles propios (Select, Number
 * Input…) `required` y los demás validadores escritos como atributo no validan nada, y `updateOn`
 * se ignora.
 */
export const MIN_ANGULAR: Version = [22, 3, 0];
export const MIN_ANGULAR_TEXT = `${MIN_ANGULAR[0]}.${MIN_ANGULAR[1]}`;

const RANGE = /^\s*(\^|~|>=|=)?\s*v?(\d+)\.(\d+)\.(\d+)\s*$/;

export function parseRange(range: string): { op: string; version: Version } | null {
  const match = RANGE.exec(range);
  if (!match) return null;
  return { op: match[1] ?? '=', version: [+match[2], +match[3], +match[4]] };
}

export function compare(a: Version, b: Version): number {
  return a[0] - b[0] || a[1] - b[1] || a[2] - b[2];
}

/** Una parte de un rango: `^22`, `~22.3`, `>=22.0.0`, `<23`, `22.x`, `=22.3.1`. */
const COMPARATOR = /^(\^|~|>=|<=|>|<|=)?v?(\d+)(?:\.(\d+|x|\*))?(?:\.(\d+|x|\*))?(?:-[\w.-]+)?$/i;

/** El tope de una parte (exclusivo), o `null` si no tiene. `undefined`: no se entiende. */
function upperOf(comparator: string): Version | null | undefined {
  const match = COMPARATOR.exec(comparator);
  if (!match) return undefined;
  const [, op = '=', ...parts] = match;
  const [major, minor, patch] = parts.map((part) =>
    part === undefined || /[x*]/i.test(part) ? null : Number(part),
  ) as [number, number | null, number | null];
  const next: Version =
    minor === null
      ? [major + 1, 0, 0]
      : patch === null
        ? [major, minor + 1, 0]
        : [major, minor, patch + 1];
  switch (op) {
    case '>':
    case '>=':
      return null;
    case '<':
      return [major, minor ?? 0, patch ?? 0];
    case '^':
      return major > 0 || minor === null ? [major + 1, 0, 0] : minor > 0 ? [0, minor + 1, 0] : next;
    case '~':
      return minor === null ? [major + 1, 0, 0] : [major, minor + 1, 0];
    default:
      return next;
  }
}

/**
 * Si un rango puede instalar `required` o una posterior, también con varias partes (`>=21 <23`,
 * `^21 || ^22`, `22.0.0 - 22.2.0`). Lo que no se entiende (`*`, `latest`, `catalog:`,
 * `workspace:`…) cuenta como que sí: el aviso no da falsas alarmas.
 */
export function canReach(range: string, required: Version): boolean {
  return range.split('||').some((option) => {
    const parts = option
      .replace(/\S+\s+-\s+/g, '<=')
      .replace(/(\^|~|>=|<=|>|<|=)\s+/g, '$1')
      .trim()
      .split(/\s+/);
    const uppers = parts.map(upperOf);
    if (uppers.includes(undefined)) return true;
    return uppers.every((upper) => !upper || compare(required, upper) < 0);
  });
}

/** La versión que hay en `node_modules` (el árbol del schematic la lee del disco). */
export function installedVersion(tree: Tree, name: string): string | null {
  const pkg = readJsonOrNull<{ version?: unknown }>(tree, `node_modules/${name}/package.json`);
  return typeof pkg?.version === 'string' ? pkg.version : null;
}

/**
 * La versión de un paquete del proyecto que dice algo: la instalada o, si no lo está, su rango. Con
 * `catalog:`, `workspace:` o `latest` y sin `node_modules`, `null`: no se sabe.
 */
export function knownVersion(
  tree: Tree,
  name: string,
  declared: string | undefined,
): string | null {
  return installedVersion(tree, name) ?? (declared && /\d/.test(declared) ? declared : null);
}

/**
 * Si el proyecto se queda por debajo del mínimo de Angular, la versión que tiene: la instalada o, si
 * no hay `node_modules`, el rango de package.json que no puede llegar. `null` si cumple, o si no se
 * entiende y su mayor es la del mínimo o una posterior.
 */
export function angularBelowMinimum(tree: Tree, range: string): string | null {
  const onDisk = installedVersion(tree, '@angular/core');
  const version = onDisk ? parseRange(onDisk)?.version : null;
  if (version) return compare(version, MIN_ANGULAR) >= 0 ? null : onDisk;
  return canReach(range, MIN_ANGULAR) ? null : range;
}

/** El aviso, con la versión que hay y la que hace falta. */
export function angularMinimumMessage(current: string): string {
  return (
    `Mimi necesita Angular ${MIN_ANGULAR_TEXT} o superior; este proyecto usa Angular ${current}. ` +
    'Actualízalo con "ng update @angular/core @angular/cli" (y con @angular/cdk y @angular/aria, si los tienes).'
  );
}
