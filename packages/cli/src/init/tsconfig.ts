import type { Tree } from '@angular-devkit/schematics';
import { JSONFile } from '@schematics/angular/utility/json-file';
import { dirnameOf, normalizePath, relativePath } from './paths';

/**
 * Dónde va el alias `@/components/ui/*`. En TypeScript, `paths` no se suma: el de un tsconfig
 * reemplaza entero al que hereda con `extends`. Así que el alias va en el archivo que ya define los
 * `paths` que cada tsconfig usa de verdad (un `tsconfig.base.json`, en un monorepo) y, si ninguno
 * los define, en el `tsconfig.json` de la raíz.
 */
export interface AliasTarget {
  /** El tsconfig donde se escribe. */
  file: string;
  /** El valor del alias, relativo a `baseUrl` si lo hay o, si no, al tsconfig. */
  value: string;
  /** Lo que ya tiene ese alias. */
  current: unknown;
}

interface Config {
  file: string;
  json: JSONFile;
}

/** El archivo y los que hereda, del más cercano al más lejano (el que gana va primero). */
function chainOf(tree: Tree, file: string, seen = new Set<string>()): Config[] {
  if (seen.has(file) || !tree.exists(file)) return [];
  seen.add(file);
  let json: JSONFile;
  let parents: unknown;
  try {
    json = new JSONFile(tree, file);
    parents = json.get(['extends']);
  } catch {
    return [];
  }
  // Una lista: gana el último. Lo que no es una ruta es un paquete, que no se edita.
  const paths = (Array.isArray(parents) ? [...parents].reverse() : [parents]).filter(
    (parent): parent is string => typeof parent === 'string' && /^\.\.?[\\/]/.test(parent),
  );
  return [
    { file, json },
    ...paths.flatMap((parent) => {
      const path = normalizePath(`${dirnameOf(file)}/${parent}`);
      return chainOf(tree, path.endsWith('.json') ? path : `${path}.json`, seen);
    }),
  ];
}

export function aliasTargets(
  tree: Tree,
  alias: string,
  componentsDir: string,
  files: readonly string[],
): AliasTarget[] {
  const root = 'tsconfig.json';
  const targets = new Map<string, AliasTarget>();
  for (const file of files) {
    const chain = chainOf(tree, file);
    if (chain.length === 0) continue;
    const has = (key: string) => (config: Config) =>
      config.json.get(['compilerOptions', key]) !== undefined;
    const owner =
      chain.find(has('paths')) ?? chain.find((config) => config.file === root) ?? chain.at(-1)!;
    if (targets.has(owner.file)) continue;
    const base = chain.find(has('baseUrl'));
    const from = base
      ? normalizePath(
          `${dirnameOf(base.file)}/${String(base.json.get(['compilerOptions', 'baseUrl']))}`,
        )
      : dirnameOf(owner.file);
    targets.set(owner.file, {
      file: owner.file,
      value: `${relativePath(from, componentsDir)}/*`,
      current: owner.json.get(['compilerOptions', 'paths', alias]),
    });
  }
  return [...targets.values()];
}

/** ¿El alias que hay apunta ya a la misma carpeta? */
export const sameAlias = (current: unknown, value: string): boolean =>
  Array.isArray(current) &&
  current.length === 1 &&
  typeof current[0] === 'string' &&
  normalizePath(current[0]) === normalizePath(value);
