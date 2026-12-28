import type { Tree } from '@angular-devkit/schematics';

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

/**
 * Si un rango puede instalar `required` o una posterior. Lo que no se entiende (`*`, `latest`,
 * `22.2.x`, `workspace:`…) cuenta como que sí: el aviso no da falsas alarmas.
 */
export function canReach(range: string, required: Version): boolean {
  const parsed = parseRange(range);
  if (!parsed) return true;
  if (parsed.op === '>=' || compare(parsed.version, required) >= 0) return true;
  // Por debajo del mínimo: llega solo si el tope del rango (exclusivo) queda por encima.
  const [major, minor, patch] = parsed.version;
  const upper: Version | null =
    parsed.op === '^'
      ? major > 0
        ? [major + 1, 0, 0]
        : minor > 0
          ? [0, minor + 1, 0]
          : [0, 0, patch + 1]
      : parsed.op === '~'
        ? [major, minor + 1, 0]
        : null;
  return upper !== null && compare(required, upper) < 0;
}

/** La versión que hay en `node_modules` (el árbol del schematic la lee del disco). */
export function installedVersion(tree: Tree, name: string): string | null {
  const file = tree.read(`node_modules/${name}/package.json`);
  if (!file) return null;
  const { version } = JSON.parse(file.toString('utf-8')) as { version?: string };
  return version ?? null;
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
  const major = Number(/\d+/.exec(range)?.[0] ?? MIN_ANGULAR[0]);
  return major >= MIN_ANGULAR[0] && canReach(range, MIN_ANGULAR) ? null : range;
}

/** El aviso, con la versión que hay y la que hace falta. */
export function angularMinimumMessage(current: string): string {
  return (
    `Mimi necesita Angular ${MIN_ANGULAR_TEXT} o superior; este proyecto usa Angular ${current}. ` +
    'Actualízalo con "ng update @angular/core @angular/cli" (y con @angular/cdk y @angular/aria, si los tienes).'
  );
}
