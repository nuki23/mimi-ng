import type { Tree } from '@angular-devkit/schematics';
import { normalizePath } from '../init/paths';
import { registry } from '../registry';
import type { MimiConfig } from './project';
import { hasContent, projectFiles } from './walk';
import { BASE_DIR, MANIFEST, readManifest, writeManifest } from './write-files';

/**
 * Quitar un componente es borrar su carpeta. Lo que queda es lo anotado: su versión en `mimi.json`
 * y sus copias originales en `.mimi/`. La CLI lo limpia la próxima vez que se ejecuta.
 */
export interface Removed {
  /** Por su nombre del registro. */
  components: string[];
  blocks: string[];
  /** Por su nombre corto (`nube`). */
  themes: string[];
  /** Páginas que no están en su carpeta pero sí en otra: se movieron, no se borraron. */
  moved: { item: string; from: string; to: string }[];
}

export interface RemovedDirs {
  componentsDir: string;
  blocksDir: string;
}

/**
 * Lo anotado en `mimi.json` que ya no tiene ningún archivo en el proyecto, sin lo de `requested`
 * (se vuelve a copiar). Si falta la carpeta de componentes entera, nada: es más fácil que
 * `aliases.components` esté mal que haberlos borrado todos.
 */
export function findRemoved(
  tree: Tree,
  config: MimiConfig,
  { componentsDir, blocksDir }: RemovedDirs,
  requested: readonly string[],
): Removed {
  const removed: Removed = { components: [], blocks: [], themes: [], moved: [] };
  if (!hasContent(tree, componentsDir)) return removed;
  removed.components = Object.keys(config.components ?? {}).filter(
    (name) => !requested.includes(name) && !hasContent(tree, `${componentsDir}/${name}`),
  );
  removed.themes = Object.keys(config.themes ?? {}).filter((name) => {
    const files = registry.items[`theme/${name}`]?.files ?? [`theme/${name}.ts`];
    return (
      !requested.includes(`theme/${name}`) &&
      !files.some((file) => tree.exists(`${componentsDir}/${file}`))
    );
  });
  for (const [item, entry] of Object.entries(config.blocks ?? {})) {
    if (requested.includes(item)) continue;
    const dir = entry?.path ? normalizePath(entry.path) : `${blocksDir}/${item}`;
    if (hasContent(tree, dir)) continue;
    // Las rutas de una página llevan su nombre; una sección, el del Block.
    const main = entry?.path ? `${entry.name ?? item}.routes.ts` : `${item}.ts`;
    const found = [...projectFiles(tree)].find((file) => file.endsWith(`/${main}`));
    if (found) removed.moved.push({ item, from: dir, to: found.slice(0, -main.length - 1) });
    else removed.blocks.push(item);
  }
  return removed;
}

export const hasRemoved = (removed: Removed) =>
  removed.components.length + removed.blocks.length + removed.themes.length > 0;

const without = <T>(entries: Record<string, T> | undefined, names: readonly string[]) =>
  entries && Object.fromEntries(Object.entries(entries).filter(([name]) => !names.includes(name)));

/** `mimi.json` sin lo que se quitó. */
export function withoutRemoved(config: MimiConfig, removed: Removed): MimiConfig {
  const next = { ...config };
  for (const key of ['components', 'blocks', 'themes'] as const) {
    if (removed[key].length === 0) continue;
    // Los tres tienen la misma forma: un objeto por nombre.
    (next as Record<string, unknown>)[key] = without<unknown>(config[key], removed[key]);
  }
  return next;
}

/** Borra las copias originales y las versiones de lo que se quitó. */
export function forgetRemoved(tree: Tree, removed: Removed): void {
  const prefixes = [
    ...removed.components.map((name) => `${name}/`),
    ...removed.blocks.flatMap((name) => [`blocks/${name}/`, `pages/${name}/`]),
  ];
  const themes = removed.themes.flatMap((name) =>
    (registry.items[`theme/${name}`]?.files ?? [`theme/${name}.ts`]).flatMap((file) => [
      file,
      `${file}.modificado`,
    ]),
  );
  const gone = (key: string) => themes.includes(key) || prefixes.some((p) => key.startsWith(p));

  tree.getDir(`/${BASE_DIR}`).visit((path) => {
    if (gone(path.slice(BASE_DIR.length + 2))) tree.delete(path);
  });
  if (!tree.exists(MANIFEST)) return;
  const { files } = readManifest(tree);
  const kept = Object.entries(files).filter(([key]) => !gone(key));
  if (kept.length < Object.keys(files).length) writeManifest(tree, Object.fromEntries(kept));
}

/** Los avisos, si hay algo que decir. */
export function removedMessages(removed: Removed): string[] {
  const names = [
    ...removed.components,
    ...removed.blocks,
    ...removed.themes.map((name) => `el tema ${name}`),
  ];
  return [
    ...(names.length > 0
      ? [
          `Ya no están en tu proyecto: ${names.join(', ')}. Se quitaron de mimi.json y de .mimi/ ` +
            '(sus copias originales).',
        ]
      : []),
    ...removed.moved.map(
      ({ item, from, to }) =>
        `${item} no está en ${from}/ y parece estar en ${to}/. Si lo moviste, cambia "path" de ` +
        `blocks.${item} en mimi.json por "${to}" para que Mimi lo siga actualizando.`,
    ),
  ];
}
