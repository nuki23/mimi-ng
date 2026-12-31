import { SchematicsException, type Tree } from '@angular-devkit/schematics';
import { invalidAliasReason } from '../init/paths';

/** Nombre de esta colección (el paquete). */
export const MIMI_COLLECTION = '@mimi-ng/cli';

export interface PackageJson {
  dependencies?: Record<string, string>;
  devDependencies?: Record<string, string>;
}

/** Configuración de Mimi en el workspace (`mimi.json`). */
export interface MimiConfig {
  /**
   * Tema: "mimi". La CLI no lo lee ni lo valida: cualquier valor se conserva tal cual, salvo el
   * nombre que escribía la 0.1.0, que `ng g mimi` cambia por "mimi".
   */
  style?: string;
  tailwind?: { css?: string };
  /**
   * `blocks`: carpeta de los Blocks. Los proyectos de la 0.3.0 o anteriores no lo tienen:
   * `ng g mimi` usa `defaultBlocksDir` y lo escribe la primera vez que copia un Block.
   */
  /**
   * `pages`: carpeta de las páginas, los Blocks de tipo `page`. Si falta, `ng g mimi` usa
   * `defaultPagesDir` y lo escribe la primera vez que genera una página.
   */
  aliases?: {
    components?: string;
    /** Siempre `<components>/utils`: la CLI no lo lee (los componentes lo importan de ahí). */
    utils?: string;
    /** Lo escribían las versiones hasta la 0.12.0 y nada lo usa: se acepta y se conserva. */
    theme?: string;
    blocks?: string;
    pages?: string;
  };
  components?: Record<string, { version: string }>;
  /** Versión de cada Block copiado, como `components`. */
  blocks?: Record<string, BlockEntry>;
  /** Versión de cada tema agregado con `ng g mimi-theme` (`nube`), como `components`. */
  themes?: Record<string, { version: string }>;
}

/**
 * Un Block en `mimi.json → blocks`, por su nombre del registro. Una página guarda además
 * dónde está y con qué nombre se generó: así se sigue aunque el usuario elija otro nombre o mueva
 * la carpeta (cambiando `path`). Sin `path`, es una sección o una pantalla de la 0.4.0.
 */
export interface BlockEntry {
  version: string;
  /** Carpeta de la página en el workspace (`src/app/pages/login`). */
  path?: string;
  /** Nombre con que se generó (`login`: `login.ts`, `LoginPage`). */
  name?: string;
}

/**
 * Carpeta de los Blocks si mimi.json no la dice: la hermana de `components/` cuando la de
 * componentes es la de siempre (`src/app/components/ui` → `src/app/blocks`), o si no, la hermana
 * de la carpeta de componentes (`src/app/ui` → `src/app/blocks`).
 */
export function defaultBlocksDir(componentsDir: string): string {
  return siblingOfComponents(componentsDir, 'blocks');
}

/**
 * Carpeta de las páginas si mimi.json no la dice, con la misma regla que la de los
 * Blocks: `src/app/components/ui` → `src/app/pages`.
 */
export function defaultPagesDir(componentsDir: string): string {
  return siblingOfComponents(componentsDir, 'pages');
}

function siblingOfComponents(componentsDir: string, folder: string): string {
  const parts = componentsDir.split('/').filter(Boolean);
  if (parts.length >= 2 && parts.at(-1) === 'ui' && parts.at(-2) === 'components') {
    parts.splice(-2, 2);
  } else {
    parts.pop();
  }
  return [...parts, folder].join('/');
}

const ALIAS_EXAMPLES = {
  components: 'src/app/components/ui',
  blocks: 'src/app/blocks',
  pages: 'src/app/pages',
} as const;

const isObject = (value: unknown) =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/**
 * Falla con un error claro (sin escribir nada) si `mimi.json` no tiene la forma que espera la CLI
 * (`"aliases": "src/…"`), o si `aliases.components`, `aliases.blocks`, `aliases.pages`,
 * `tailwind.css` o la carpeta de una página (`blocks.<ítem>.path`) es absoluto, tiene `..` o sale
 * del proyecto.
 */
export function assertAliases(config: MimiConfig): void {
  if (!isObject(config)) {
    throw new SchematicsException('mimi.json tiene que ser un objeto: { … }. No se cambió nada.');
  }
  for (const key of ['aliases', 'tailwind', 'components', 'blocks', 'themes'] as const) {
    const value: unknown = config[key];
    if (value === undefined || isObject(value)) continue;
    throw new SchematicsException(
      `mimi.json → ${key} tiene que ser un objeto ({ … }), y es ${JSON.stringify(value)}. ` +
        'Corrígelo o recupéralo de git. No se cambió nada.',
    );
  }
  if (config.tailwind?.css !== undefined) {
    assertRelative('tailwind.css', config.tailwind.css, 'src/styles.css');
  }
  for (const name of ['components', 'blocks', 'pages'] as const) {
    const value = config.aliases?.[name];
    if (value === undefined) continue;
    assertRelative(`aliases.${name}`, value, ALIAS_EXAMPLES[name]);
  }
  for (const [item, entry] of Object.entries(config.blocks ?? {})) {
    if (entry?.path === undefined) continue;
    assertRelative(`blocks.${item}.path`, entry.path, `${ALIAS_EXAMPLES.pages}/login`);
  }
}

function assertRelative(key: string, value: unknown, example: string): void {
  const reason = invalidAliasReason(value);
  if (!reason) return;
  throw new SchematicsException(
    `mimi.json → ${key} ${reason}: ${JSON.stringify(value)}. Usa una ruta relativa a ` +
      `la raíz del workspace y dentro de ella (por ejemplo "${example}"). No se cambió nada.`,
  );
}

export function readJson<T>(tree: Tree, path: string): T | null {
  if (!tree.exists(path)) return null;
  try {
    return JSON.parse(tree.readText(path)) as T;
  } catch {
    throw new SchematicsException(`${path} no es un JSON válido.`);
  }
}

/** Dependencias y devDependencies juntas. */
export function allDependencies(pkg: PackageJson | null): Record<string, string> {
  return { ...pkg?.devDependencies, ...pkg?.dependencies };
}

/**
 * `^22.1.0`, `~22.0.0`, `>=22`, `22.1.0` → 22. Con varias partes (`^3 || ^4`), la mayor. `latest`,
 * `catalog:` → null.
 */
export function majorOf(range: string | null | undefined): number | null {
  const majors = [...(range ?? '').matchAll(/(?:^|[\s|^~=v])(\d+)/g)].map((match) => +match[1]);
  return majors.length > 0 ? Math.max(...majors) : null;
}
