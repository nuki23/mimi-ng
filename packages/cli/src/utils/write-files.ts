import {
  type Rule,
  SchematicsException,
  type Tree,
  apply,
  chain,
  filter,
  forEach,
  mergeWith,
  url,
} from '@angular-devkit/schematics';
import { registry, resolveItems } from '../registry';
import {
  type PageTarget,
  isPageFile,
  pageItemOf,
  pageKeyOf,
  pageKeys,
  pageSourceFiles,
  pageTargetPath,
  renderPageFile,
  routesFile,
  routesKey,
} from './pages';
import { sameFormat, withEolOf, withLf } from './format';
import { type MimiConfig, defaultBlocksDir } from './project';
import { readTextOrNull, writeText } from './text';

/** Las páginas de esta ejecución, por su nombre del registro. */
export type Pages = Record<string, PageTarget>;

/**
 * Los archivos de un ítem: los del registro o, si se genera como página, sus claves
 * `pages/<ítem>/…`.
 */
export const itemFiles = (item: string, pages: Pages = {}) =>
  pages[item] ? pageKeys(item, registry.items[item].files) : registry.items[item].files;

/** Dónde están los archivos de la versión nueva, para comparar. */
const TEMPLATES_DIR = 'node_modules/@mimi-ng/cli/dist/templates';

/** Carpeta de las copias originales, en la raíz del workspace. Debe quedar en git. */
export const BASE_DIR = '.mimi/base';

/** Versión de Mimi con la que se escribió la base de cada archivo. */
export const MANIFEST = '.mimi/manifest.json';

interface Manifest {
  files: Record<string, string>;
}

/** Qué pasó con cada archivo (rutas de las plantillas; ver projectPathOf). */
export interface FileReport {
  created: string[];
  overwritten: string[];
  /** Igual a su base (el usuario no lo tocó) y de una versión anterior: se actualizó. */
  updated: { file: string; from: string | null }[];
  /** Ya estaba al día (igual a la plantilla, o igual a su base en la misma versión). */
  unchanged: string[];
  /**
   * Modificado por el usuario sobre la versión actual (o sin base: un archivo suyo que ya
   * estaba): no se tocó, ni su base. El resto de su ítem sí se escribe: no mezcla versiones.
   */
  skipped: string[];
  /** Ítems que no se escribieron (ninguno de sus archivos), con el motivo. */
  blocked: BlockedItem[];
  /** Con `--overwrite`, dónde quedó la versión del usuario de cada archivo reemplazado. */
  saved: string[];
  /** Del tema: modificado por el usuario y sin cambios en la versión nueva. No se tocó. */
  kept: string[];
  /** Con `--adapted`: tu copia, que ya pusiste al día a mano. No se tocó; su base es la nueva. */
  adapted: string[];
  /** De un ítem implícito, distinto de Mimi sobre esta versión o sin base: no se tocó ni se avisa. */
  respected: string[];
}

/** Un ítem que quedaría viejo junto a algo suyo actualizado (actualización transaccional). */
export interface TransactionConflict extends BlockedItem {
  /** Lo que usa y sí se actualizaría. */
  uses: string[];
}

/**
 * El plan que no se aplicó, con las salidas (actualización transaccional, 02/12/2026): qué se
 * quedaría en la versión vieja, junto a qué, qué se actualizaría y cómo seguir.
 */
export function transactionMessage(
  conflicts: readonly TransactionConflict[],
  updates: readonly string[],
  version: string,
  command: string,
  {
    hasPartial = true,
    adapted = [],
    others = [],
  }: {
    hasPartial?: boolean;
    /** Lo que ya se dio por adaptado en este comando: va también en el que lo repite. */
    adapted?: readonly string[];
    /** Lo que también modificaste y no detiene nada. */
    others?: readonly string[];
  } = {},
): string {
  const list = (names: readonly string[]) =>
    names.length === 1 ? names[0] : `${names.slice(0, -1).join(', ')} y ${names.at(-1)}`;
  const label = itemLabel;
  const modified = [...new Set(conflicts.map((c) => (c.files.length ? c.item : c.dependency!)))];
  // `ng g mimi` solo acepta componentes y Blocks: si lo modificado es el tema o una utilidad, la
  // salida es el mismo comando con --overwrite, que también los reemplaza.
  const direct = modified.every((item) => registry.items[item]?.type === 'component');
  const again = direct ? `ng g mimi ${modified.join(' ')}` : command;
  const overwrite = `${again} --overwrite`;
  // Con --adapted sí se nombran el tema y las utilidades: solo se marca lo que se nombra.
  // Solas, van detrás de la opción: sin ella, `ng g mimi theme` no existe.
  const names = [...new Set([...adapted, ...modified])];
  const adapt =
    registry.items[names[0]]?.type === 'component'
      ? `ng g mimi ${names.join(' ')} --adapted`
      : `ng g mimi --adapted ${names.join(' ')}`;
  const rest = others.filter((item) => !modified.includes(item));
  const lines = conflicts.map((c) => {
    const why = c.noBase
      ? `falta su copia original en ${BASE_DIR}/ y no se sabe si lo modificaste`
      : c.files.length
        ? 'lo modificaste'
        : `necesita ${c.dependency}, que modificaste`;
    return (
      `  - ${label(c.item)} se quedaría en la ${c.from ?? 'versión anterior'} (${why}), pero ` +
      `${list(c.uses.map(label))} ${c.uses.length === 1 ? 'pasaría' : 'pasarían'} a la ${version}.`
    );
  });
  return [
    `No se cambió nada: actualizar ahora dejaría tu proyecto con piezas de versiones que no ` +
      `encajan, y podría no compilar.`,
    ...lines,
    `Si sigues, se actualizarían: ${updates.length ? list(updates.map(label)) : 'nada más'}.`,
    ...(rest.length > 0
      ? [
          `También modificaste, y se ${rest.length === 1 ? 'quedaría como está' : 'quedarían como están'}: ` +
            `${list(rest.map(label))}.`,
        ]
      : []),
    'Salidas:',
    `  1. ${overwrite}: reemplaza tu copia por la ${version}; tu ` +
      `versión queda en ${BASE_DIR}/ (<archivo>.modificado) para comparar y volver a aplicar tus ` +
      `cambios. Después, vuelve a ejecutar: ${command}`,
    `  2. Adapta tu copia a mano a la ${version} (compara ${BASE_DIR}/ con la versión nueva, que ` +
      `está en ${TEMPLATES_DIR}/, y lee el CHANGELOG) y dilo con: ${adapt}. No toca tu copia` +
      (adapt === `${command} --adapted` ? '.' : `. Después, vuelve a ejecutar: ${command}`),
    ...(hasPartial
      ? [
          `  3. ${command} --partial: aplica lo posible, como hasta la 0.8.0; lo que modificaste se ` +
            'queda en su versión y el proyecto puede no compilar hasta que lo adaptes.',
          `Para ver qué haría el modo parcial sin cambiar nada: ${command} --partial --dry-run.`,
        ]
      : []),
  ].join('\n');
}

/** Cómo se nombra un ítem en los avisos: «el tema», «el tema nube» o el componente tal cual. */
const itemLabel = (item: string): string =>
  item === 'theme' ? 'el tema' : item.startsWith('theme/') ? `el tema ${item.slice(6)}` : item;

/** Un tema agregado con `ng g mimi-theme` (`theme/nube`), no el tema base. */
const isExtraTheme = (item: string) => item.startsWith('theme/');

/** «El tema…» al empezar una frase; el nombre de un componente se queda como es. */
const capitalized = (label: string, item: string) =>
  label === item ? item : `${label[0].toUpperCase()}${label.slice(1)}`;

/**
 * Un ítem que no se escribió para no mezclar versiones: o el usuario modificó alguno de sus
 * archivos de una versión anterior (`files`), o depende de un ítem que quedó así (`dependency`).
 */
export interface BlockedItem {
  item: string;
  /** Archivos modificados por el usuario (vacío si lo bloquea una dependencia). */
  files: string[];
  /** El ítem bloqueado del que depende. */
  dependency?: string;
  /**
   * Un ítem que no estaba y que solo pedía `neededBy` (lo que pidió el usuario), que quedó
   * bloqueado: no se agrega, para no dejar copiadas a medias las piezas de algo que no se escribe.
   */
  neededBy?: string;
  /** Ya estaba en el proyecto (se habría actualizado) o se habría agregado. */
  installed: boolean;
  /** La versión en que se queda (la más vieja de sus archivos), si estaba instalado. */
  from?: string | null;
  /** Falta la copia original de alguno de `files`: no se sabe si lo cambió el usuario. */
  noBase?: boolean;
}

export const emptyReport = (): FileReport => ({
  created: [],
  overwritten: [],
  updated: [],
  unchanged: [],
  skipped: [],
  blocked: [],
  saved: [],
  kept: [],
  adapted: [],
  respected: [],
});

/** ¿El reporte tiene cambios en archivos del proyecto? */
export const hasFileChanges = (report: FileReport) =>
  report.created.length + report.overwritten.length + report.updated.length > 0;

/**
 * Ruta de un archivo de las plantillas dentro de la carpeta de componentes del proyecto. Los
 * componentes pierden `components/` para que `@/components/ui/button` apunte a
 * `<carpeta>/button` (`components/button/button.ts` → `button/button.ts`); utils y tema
 * conservan su carpeta (`utils/cn.ts`, `theme/theme-base.css`).
 */
export function projectPathOf(file: string): string {
  return file.replace(/^components\//, '');
}

/** Prefijo de los archivos de un Block en las plantillas (`blocks/login-01/login-01.ts`). */
const BLOCKS_PREFIX = 'blocks/';

/** ¿Es un archivo de un Block? */
export const isBlockFile = (file: string) => file.startsWith(BLOCKS_PREFIX);

/**
 * Ruta en el proyecto de un archivo de las plantillas: los Blocks van a su carpeta, sin
 * `blocks/` (`blocks/login-01/login-01.ts` → `<blocksDir>/login-01/login-01.ts`); el resto, a la
 * de componentes (ver projectPathOf).
 */
export function targetPathOf(
  file: string,
  componentsDir: string,
  blocksDir: string,
  pages: Pages = {},
): string {
  if (isPageFile(file)) {
    const target = pages[pageItemOf(file)];
    if (!target) throw new Error(`Falta la carpeta de la página de ${file}.`);
    return pageTargetPath(file, target);
  }
  return isBlockFile(file)
    ? `${blocksDir}/${file.slice(BLOCKS_PREFIX.length)}`
    : `${componentsDir}/${projectPathOf(file)}`;
}

/**
 * Copia original en .mimi/base, con la misma estructura (`.mimi/base/button/button.ts`). Los
 * Blocks conservan `blocks/` (`.mimi/base/blocks/login-01/login-01.ts`), y esa es también su
 * clave en el manifiesto. Las páginas van por su nombre del registro, no por el de su carpeta
 * (`.mimi/base/pages/login-01/login-01.ts`).
 */
export function basePathOf(file: string): string {
  return `${BASE_DIR}/${projectPathOf(file)}`;
}

/** El manifiesto, o uno vacío si no está. Dañado, no se adivina: reescribirlo perdería lo anotado. */
export function readManifest(tree: Tree): Manifest {
  if (!tree.exists(MANIFEST)) return { files: {} };
  try {
    const { files } = JSON.parse(tree.readText(MANIFEST)) as Partial<Manifest>;
    const valid =
      typeof files === 'object' &&
      files !== null &&
      Object.values(files).every((version) => typeof version === 'string');
    if (valid) return { files: { ...files } };
  } catch {
    // Se explica abajo.
  }
  throw new SchematicsException(
    `${MANIFEST} está dañado (puede tener marcas de un conflicto de git): dice con qué versión de ` +
      'Mimi se escribió cada archivo, y sin él no se puede actualizar sin riesgo. Arréglalo o ' +
      'recupéralo de git y vuelve a ejecutar el comando. No se cambió nada.',
  );
}

export function writeManifest(tree: Tree, files: Record<string, string>): void {
  const sorted = Object.fromEntries(Object.entries(files).sort());
  writeText(tree, MANIFEST, `${JSON.stringify({ files: sorted }, null, 2)}\n`);
}

/**
 * Estado de un archivo antes de escribir:
 *
 * Ni los finales de línea ni el formato cuentan como diferencia (`sameFormat`; ante la duda, sí).
 *
 * - `new`: no existe;
 * - `same`: igual a la plantilla;
 * - `formatted`: igual a su base de esta versión (la diferencia con la plantilla es solo de
 *   formato: la CLI de Angular pasa el Prettier del proyecto por lo que escriben los schematics);
 * - `old`: igual a su base de una versión anterior (el usuario no lo tocó): se actualiza;
 * - `modifiedOld`: distinto de su base, que es de una versión anterior: el usuario modificó una
 *   versión vieja. Bloquea su ítem. También si falta la base (o su versión) y `mimi.json` dice que
 *   el ítem es de otra versión: no se sabe si lo cambió, así que no se pisa ni se mezcla;
 * - `modified`: distinto de su base de esta versión, o sin base (un archivo suyo que ya estaba):
 *   se conserva, sin bloquear nada;
 * - `kept` (solo el tema): modificado sobre una versión anterior, pero la plantilla es la misma que
 *   su base: el cambio del usuario ya está sobre la versión nueva. Se conserva, sin bloquear nada.
 */
type FileState = 'new' | 'same' | 'formatted' | 'old' | 'modifiedOld' | 'modified' | 'kept';

/**
 * Copia los archivos de los ítems del registro desde las plantillas del paquete
 * (`dist/templates`) a `componentsDir`. **Todo o nada por ítem:** primero revisa cada archivo
 * (ver `FileState`) y después decide por ítem:
 *
 * - si el usuario modificó alguno de sus archivos de una versión anterior, no se escribe
 *   ninguno (ni los nuevos ni los que no tocó): mezclar versiones rompe la compilación;
 * - lo mismo si depende (por `registryDependencies`, en cualquier nivel) de un ítem que quedó
 *   así, esté instalado o no;
 * - si no, se crean los que faltan y se actualizan los que el usuario no tocó. Los modificados
 *   sobre esta versión se conservan (`skipped`).
 *
 * Con `overwrite`, todo se reemplaza y nada se bloquea, también un archivo igual a su base de la
 * misma versión (`formatted`). Los ítems `implicit` (el tema y lo que
 * copia init, que `ng g mimi` revisa aunque no se pidan) solo se escriben si hay que
 * actualizarlos: un cambio del usuario sobre la versión actual se respeta en silencio, también
 * con `overwrite`, y no bloquean a otros ítems.
 *
 * Nunca deja que mergeWith encuentre un archivo existente ("merge conflicted"). Guarda la base y
 * su versión en `.mimi/manifest.json` siempre que el archivo quede igual a la plantilla; los de un
 * ítem bloqueado o conservado no cambian su base.
 */
export function writeTemplates(options: {
  items: string[];
  implicit?: Iterable<string>;
  componentsDir: string;
  /** Carpeta de los Blocks (solo hace falta si se copia alguno). */
  blocksDir?: string;
  /** Los Blocks que se generan como páginas, con su carpeta y su nombre. */
  pages?: Pages;
  overwrite: boolean;
  /**
   * El usuario ya adaptó a mano lo que modificó de una versión anterior: su copia no se toca, y la
   * base y la versión pasan a las de ahora. Lo que no modificó de ese ítem se actualiza. Solo estos
   * ítems: marcar uno que no nombró lo dejaría viejo sin decirlo nunca más.
   */
  adapted?: readonly string[];
  /** La versión que `mimi.json` anota de cada componente, para cuando falta su base. */
  recorded?: Readonly<Record<string, string>>;
  version: string;
  report: FileReport;
  /**
   * Lo que pidió el usuario (todo o nada también al agregar). Si todos los que piden un ítem
   * que no estaba en el proyecto quedan bloqueados, ese ítem tampoco se agrega. Sin `roots`, cada
   * ítem se decide solo (init, y las pruebas que lo llaman directo).
   */
  roots?: readonly string[];
  /**
   * Actualización transaccional: si un ítem bloqueado se
   * quedaría en su versión mientras algo que usa se actualiza (piezas de versiones que no
   * encajan), no escribe nada y lanza el plan con las salidas. Sin él (init, y `--partial`),
   * aplica lo posible, como hasta la 0.8.0.
   */
  transactional?: {
    /** El comando de esta ejecución, para repetirlo en las salidas. */
    command: string;
    /** Los componentes instalados (`mimi.json`), también los que no se piden ahora. */
    installed?: readonly string[];
    /** Si el comando tiene `--partial` (`ng g mimi-theme` no). */
    hasPartial?: boolean;
  };
}): Rule {
  const items = [...new Set(options.items)];
  const adapted = new Set(options.adapted);
  const implicit = new Set(options.implicit ?? []);
  const pages = options.pages ?? {};
  const filesOf = (item: string) => itemFiles(item, pages);
  const files = new Set(items.flatMap((item) => registry.items[item].files));
  const contents = new Map<string, string>();

  // 1. Lee las plantillas (sin escribir nada: forEach devuelve null).
  const read = mergeWith(
    apply(url('../templates'), [
      filter((path) => files.has(path.replace(/^\//, ''))),
      forEach((entry) => {
        contents.set(entry.path.replace(/^\//, ''), entry.content.toString('utf8'));
        return null;
      }),
    ]),
  );

  // 2. Decide por ítem y escribe.
  const write: Rule = (tree) => {
    // Las páginas: su código sale del Block, con el nombre que eligió el usuario.
    for (const [item, target] of Object.entries(pages)) {
      for (const file of pageSourceFiles(registry.items[item].files)) {
        const source = contents.get(file);
        if (source !== undefined)
          contents.set(pageKeyOf(item, file), renderPageFile(source, target));
      }
      contents.set(routesKey(item), routesFile(target));
    }
    const manifest = readManifest(tree);
    let manifestChanged = false;
    const targetOf = (file: string) =>
      targetPathOf(
        file,
        options.componentsDir,
        options.blocksDir ?? defaultBlocksDir(options.componentsDir),
        pages,
      );

    // Sin base, `mimi.json` dice si un componente es de otra versión. El tema y las utilidades no
    // están ahí: si falta todo `.mimi/`, son de la más vieja de los componentes.
    const recorded = options.recorded ?? {};
    const oldestRecorded = tree.exists(MANIFEST)
      ? undefined
      : Object.values(recorded).sort(compareVersions)[0];
    const recordedOf = (item: string) =>
      Object.hasOwn(recorded, item) ? recorded[item] : oldestRecorded;

    interface FileStatus {
      state: FileState;
      from: string | null;
      noBase?: boolean;
    }
    const stateOf = (file: string, item: string): FileStatus => {
      const target = targetOf(file);
      if (!tree.exists(target)) return { state: 'new', from: null };
      const template = contents.get(file)!;
      // `null`: no es UTF-8. No lo escribió Mimi, así que lo cambió el usuario.
      const current = readTextOrNull(tree, target);
      if (current !== null && withLf(current) === template) return { state: 'same', from: null };
      const from = manifest.files[projectPathOf(file)] ?? null;
      const base = readTextOrNull(tree, basePathOf(file));
      if (base !== null) {
        if (current !== null && sameFormat(file, base, current)) {
          return { state: from === options.version ? 'formatted' : 'old', from };
        }
        // Sin su versión en el manifiesto, la base dice si es de ahora.
        const old = from === null ? !sameFormat(file, base, template) : from !== options.version;
        if (old) {
          const unchanged = file.startsWith('theme/') && sameFormat(file, base, template);
          return { state: unchanged ? 'kept' : 'modifiedOld', from };
        }
        return { state: 'modified', from };
      }
      if (current !== null && sameFormat(file, current, template)) {
        return { state: 'same', from: null };
      }
      const known = from ?? recordedOf(item) ?? options.version;
      return known === options.version
        ? { state: 'modified', from }
        : { state: 'modifiedOld', from: known, noBase: true };
    };

    const states = new Map(
      items.map((item) => [
        item,
        filesOf(item)
          .filter((file) => contents.has(file))
          .map((file) => ({ file, ...stateOf(file, item) })),
      ]),
    );

    // La versión en que se queda un ítem que no se escribe: la más vieja de sus archivos que no
    // están al día (los nuevos y los iguales a la plantilla no tienen versión vieja: `from` null).
    const oldestOf = (item: string) =>
      states
        .get(item)!
        .filter((s) => s.state !== 'new' && s.state !== 'same' && s.from !== null)
        .map((s) => s.from)
        .reduce<string | null | undefined>(
          (oldest, from) =>
            oldest === undefined || compareVersions(from, oldest) < 0 ? from : oldest,
          undefined,
        ) ?? null;

    // Bloqueados por un cambio propio y, después, por una dependencia bloqueada.
    const blocked = new Map<string, BlockedItem>();
    const installedItem = (item: string) => states.get(item)!.some((s) => s.state !== 'new');
    if (!options.overwrite) {
      for (const item of items) {
        if (adapted.has(item)) continue;
        const modified = states.get(item)!.filter((s) => s.state === 'modifiedOld');
        if (modified.length > 0) {
          blocked.set(item, {
            item,
            files: modified.map((s) => s.file),
            installed: true,
            from: oldestOf(item),
            ...(modified.some((s) => s.noBase) && { noBase: true }),
          });
        }
      }
      for (const item of items) {
        if (blocked.has(item)) continue;
        const dependency = resolveItems(item)
          .filter((dep) => dep !== item)
          .find((dep) => blocked.has(dep) && blocked.get(dep)!.files.length > 0);
        if (dependency) {
          const installed = states.get(item)!.some((s) => s.state !== 'new');
          blocked.set(item, {
            item,
            files: [],
            dependency,
            installed,
            from: installed ? oldestOf(item) : null,
          });
        }
      }
      // Lo que no estaba y solo pide algo bloqueado no se agrega (un Block bloqueado no deja
      // sus componentes, sus utilidades ni sus paquetes copiados a medias). Lo que ya estaba se
      // sigue actualizando: es del proyecto, no solo del Block.
      const roots = options.roots ?? [];
      // Lo que sí se escribe: las raíces no bloqueadas y lo que ya estaba y no está bloqueado (se
      // actualiza). Todo lo que necesite alguno de ellos se agrega, aunque también lo pida algo
      // bloqueado (Data Table actualizado necesita Sheet, nuevo en la 0.9.0).
      const kept = [
        ...roots.filter((root) => !blocked.has(root)),
        ...items.filter((item) => !blocked.has(item) && installedItem(item)),
      ];
      const needed = new Set(kept.flatMap((item) => resolveItems(item)));
      for (const item of roots.length > 0 ? items : []) {
        if (blocked.has(item) || implicit.has(item)) continue;
        if (installedItem(item) || needed.has(item)) continue;
        const neededBy = roots.find((root) => resolveItems(root).includes(item));
        if (neededBy)
          blocked.set(item, { item, files: [], neededBy, installed: false, from: null });
      }
    }

    // Transaccional: ¿algún ítem bloqueado quedaría viejo junto a algo suyo actualizado?
    if (options.transactional) {
      const willChange = (item: string) =>
        !blocked.has(item) &&
        states
          .get(item)!
          .some((s) => s.state === 'old' || (s.state === 'new' && installedItem(item)));
      const typeOf = (item: string) => registry.items[item]?.type;
      const conflicts: TransactionConflict[] = [];
      for (const b of blocked.values()) {
        // Un Block es una pantalla del usuario: modificarlo es lo normal y sus
        // componentes se actualizan igual, con su aviso. Lo que no se agrega, no queda viejo.
        if (!b.installed || b.neededBy || typeOf(b.item) === 'block') continue;
        // Un tema agregado solo da valores a las variables: uno que modificaste y se queda en su
        // versión no rompe la compilación, así que no detiene lo demás (se avisa igual).
        if (isExtraTheme(b.item)) continue;
        // Bloqueado por una dependencia pero ya al día: no se queda viejo.
        if (states.get(b.item)!.every((s) => s.state === 'same' || s.state === 'formatted')) {
          continue;
        }
        const uses =
          typeOf(b.item) === 'theme'
            ? // Con el tema viejo, tampoco un componente nuevo (sus tokens no existirían).
              items.filter(
                (i) =>
                  typeOf(i) === 'component' &&
                  !blocked.has(i) &&
                  states.get(i)!.some((s) => s.state === 'old' || s.state === 'new'),
              )
            : resolveItems(b.item).filter(
                (dep) => dep !== b.item && items.includes(dep) && willChange(dep),
              );
        if (typeOf(b.item) === 'component' && items.includes('theme') && willChange('theme')) {
          if (!uses.includes('theme')) uses.push('theme');
        }
        if (uses.length > 0) conflicts.push({ ...b, uses });
      }
      // Un componente que modificaste y no pediste también se queda viejo si cambia debajo de él el
      // tema o algo que usa: se mira con el manifiesto y su base, sin la plantilla.
      const themeChanges = items.includes('theme') && willChange('theme');
      for (const name of options.transactional.installed ?? []) {
        if (items.includes(name) || typeOf(name) !== 'component') continue;
        const uses = resolveItems(name).filter((dep) => items.includes(dep) && willChange(dep));
        if (themeChanges && !uses.includes('theme')) uses.push('theme');
        if (uses.length === 0) continue;
        const modified = registry.items[name].files.filter((file) => {
          const base = readTextOrNull(tree, basePathOf(file));
          const from = manifest.files[projectPathOf(file)] ?? null;
          if (!tree.exists(targetOf(file)) || base === null) return false;
          if (from === null || from === options.version) return false;
          const current = readTextOrNull(tree, targetOf(file));
          return current === null || !sameFormat(file, current, base);
        });
        if (modified.length === 0) continue;
        const from = modified
          .map((file) => manifest.files[projectPathOf(file)] ?? null)
          .reduce<string | null>(
            (oldest, v) => (oldest === null || compareVersions(v, oldest) < 0 ? v : oldest),
            null,
          );
        conflicts.push({ item: name, files: modified, installed: true, from, uses });
      }
      if (conflicts.length > 0) {
        const updates = items.filter((i) => !blocked.has(i) && willChange(i));
        throw new SchematicsException(
          transactionMessage(conflicts, updates, options.version, options.transactional.command, {
            hasPartial: options.transactional.hasPartial,
            // Con `--all --adapted` ya van todos los componentes: basta con lo que falta.
            adapted: (options.roots ?? []).filter((item) => adapted.has(item)),
            others: [...blocked.values()].filter((b) => b.files.length > 0).map((b) => b.item),
          }),
        );
      }
    }

    /** Reemplaza un archivo que ya estaba, con sus finales de línea. */
    const replace = (target: string, content: string) => {
      const current = readTextOrNull(tree, target);
      tree.overwrite(target, current === null ? content : withEolOf(content, current));
    };
    const writeBase = (file: string, content: string) => {
      writeText(tree, basePathOf(file), content);
      const key = projectPathOf(file);
      if (manifest.files[key] !== options.version) {
        manifest.files[key] = options.version;
        manifestChanged = true;
      }
    };

    // En el informe, primero lo bloqueado por un cambio o una dependencia y, al final, lo que no
    // se agregó porque solo lo pedía algo bloqueado: el aviso principal va primero.
    const held = [...blocked.values()].filter((b) => b.neededBy);
    for (const item of items) {
      if (blocked.has(item)) {
        if (!blocked.get(item)!.neededBy) options.report.blocked.push(blocked.get(item)!);
        continue;
      }
      for (const { file, state, from } of states.get(item)!) {
        const content = contents.get(file)!;
        const target = targetOf(file);
        switch (state) {
          case 'new':
            tree.create(target, content);
            options.report.created.push(file);
            writeBase(file, content);
            break;
          case 'same':
            options.report.unchanged.push(file);
            writeBase(file, content);
            break;
          case 'formatted':
            // Con --overwrite se reemplaza siempre, también con la misma versión: sin él,
            // un archivo distinto de la plantilla con la misma versión no se podía reponer.
            if (options.overwrite && !implicit.has(item)) {
              replace(target, content);
              options.report.overwritten.push(file);
              writeBase(file, content);
            } else {
              options.report.unchanged.push(file);
            }
            break;
          case 'old':
            replace(target, content);
            options.report.updated.push({ file, from });
            writeBase(file, content);
            break;
          case 'kept':
          case 'modifiedOld':
          case 'modified': {
            // Lo que se respeta también con --overwrite, si el ítem no se pidió: un cambio sobre la
            // versión actual, y uno del tema cuando la versión nueva trae el mismo archivo.
            const respected = implicit.has(item) && state !== 'modifiedOld';
            if (options.overwrite && !respected) {
              // Tu versión queda junto a la base, para comparar (`<archivo>.modificado`; sin la
              // extensión de código, ni TypeScript ni Tailwind la leen). Tal cual, byte a byte.
              // La que ya hubiera, de otra vez, se queda: la nueva lleva un número.
              const yours = tree.read(target)!;
              let mine = `${basePathOf(file)}.modificado`;
              for (let n = 2; tree.exists(mine) && !tree.read(mine)!.equals(yours); n++) {
                mine = `${basePathOf(file)}.${n}.modificado`;
              }
              if (!tree.exists(mine)) tree.create(mine, yours);
              options.report.saved.push(mine);
              replace(target, content);
              options.report.overwritten.push(file);
              writeBase(file, content);
            } else if (state === 'kept') {
              // Sobre la versión nueva sin haber cambiado: solo se anota.
              options.report.kept.push(file);
              writeBase(file, content);
            } else if (state === 'modifiedOld' && adapted.has(item)) {
              options.report.adapted.push(file);
              writeBase(file, content);
            } else if (implicit.has(item)) {
              options.report.respected.push(file);
            } else {
              options.report.skipped.push(file);
            }
            break;
          }
        }
      }
    }

    options.report.blocked.push(...held);

    if (manifestChanged) writeManifest(tree, manifest.files);
  };

  return chain([read, write]);
}

/** Los archivos del tema que el usuario modificó y que no cambian en esta versión (`report.kept`). */
export function keptMessage(report: FileReport, componentsDir: string, version: string): string {
  const one = report.kept.length === 1;
  const blocksDir = defaultBlocksDir(componentsDir);
  const files = report.kept.map((file) => targetPathOf(file, componentsDir, blocksDir)).join(', ');
  return (
    `El tema sigue con tus cambios (${files}): ` +
    (one ? 'ese archivo es el mismo' : 'esos archivos son los mismos') +
    ` en la ${version}, así que no tienes que hacer nada con ${one ? 'él' : 'ellos'}.`
  );
}

/**
 * Los avisos de los ítems que no se escribieron (`report.blocked`): qué no se actualizó, por qué
 * y qué hacer. Nunca dicen «actualizado».
 */
export function blockedMessages(
  report: FileReport,
  componentsDir: string,
  version: string,
  blocksDir: string = defaultBlocksDir(componentsDir),
  pages: Pages = {},
): string[] {
  const path = (file: string) => targetPathOf(file, componentsDir, blocksDir, pages);
  return report.blocked.map(({ item, files, dependency, neededBy, installed, noBase }) => {
    if (noBase) {
      return (
        `${capitalized(itemLabel(item), item)} no se actualizó a ${version}: falta la copia ` +
        `original de ${files.map(path).join(', ')} en ${BASE_DIR}/ (¿la carpeta .mimi/ no está en ` +
        'git?), así que no se sabe si lo modificaste, y no se tocó. Si no lo modificaste, vuelve a ' +
        'ejecutar el comando con --overwrite: tu versión queda en ' +
        `${BASE_DIR}/, en <archivo>.modificado.`
      );
    }
    if (neededBy) {
      return (
        `${item} no se agregó: solo lo necesita ${neededBy}, que no se escribió (ver el aviso de ` +
        `${neededBy}). Así no quedan copiadas a medias las piezas de ${neededBy}.`
      );
    }
    if (dependency) {
      const needs = isExtraTheme(item)
        ? `necesita el tema base ${version}, que no se actualizó (ver el aviso del tema).`
        : `necesita ${dependency} ${version}, que no se actualizó (ver el aviso de ${dependency}).`;
      const label = capitalized(itemLabel(item), item);
      return installed
        ? `${label} no se actualizó a ${version}: ${needs}`
        : `${label} no se agregó: ${needs}`;
    }
    const type = registry.items[item]?.type;
    const dir = projectPathOf(files[0]).split('/').slice(0, -1).join('/');
    if (type === 'block') {
      // Lo normal es editar un Block (es una pantalla del usuario): el aviso no alarma.
      return (
        `${item} no se actualizó a ${version}: es tu pantalla y la modificaste ` +
        `(${files.map(path).join(', ')}), así que no se tocó ninguno de sus archivos. Es lo ` +
        `normal con un Block. La versión de Mimi que modificaste está en ${BASE_DIR}/${dir}/, ` +
        'para comparar. Si quieres la nueva, guarda tus cambios (por ejemplo, en git) y vuelve ' +
        'a ejecutar el comando con --overwrite: reemplaza tu pantalla entera.'
      );
    }
    const isTheme = item === 'theme';
    const label = capitalized(itemLabel(item), item);
    return (
      `${label} no se actualizó a ${version} porque modificaste ${files.map(path).join(', ')}. ` +
      'No se cambió ninguno de sus archivos, para no mezclar versiones.' +
      (isTheme
        ? ` Los componentes de la ${version} usan tokens nuevos del tema: sin ellos, algunos estilos no se generan.`
        : '') +
      ' Para actualizarlo: guarda tus cambios (por ejemplo, en git), vuelve a ejecutar el ' +
      'comando con --overwrite y aplícalos de nuevo. La versión de Mimi que modificaste está en ' +
      `${BASE_DIR}/${dir}/, para comparar.`
    );
  });
}

/**
 * Una copia vieja que se queda (bloqueada por un cambio propio o por una dependencia bloqueada)
 * junto a una utilidad o el tema que sí se actualizaron en esta ejecución: si la copia usa algo
 * que cambió, deja de compilar (por ejemplo, un Button de la 0.6.0 modificado y
 * `utils/size` nuevo). No se bloquea la utilidad (la usan los demás): se avisa, con el componente,
 * lo que cambió y las dos salidas. `itemOf` dice a qué ítem pertenece cada archivo actualizado.
 */
export function staleCopyMessages(
  report: FileReport,
  itemOf: (file: string) => string,
  version: string,
): string[] {
  const updated = new Set(report.updated.map(({ file }) => itemOf(file)));
  const messages: string[] = [];
  for (const { item, files, dependency, installed, from } of report.blocked) {
    const type = registry.items[item]?.type;
    if (!installed || type === 'theme') continue;
    const uses = resolveItems(item).filter(
      (dep) => dep !== item && updated.has(dep) && registry.items[dep]?.type === 'util',
    );
    // El tema no es una dependencia del registro, pero todos los componentes lo usan.
    if (type === 'component' && updated.has('theme')) uses.push('el tema');
    if (uses.length === 0) continue;
    const list = uses.length === 1 ? uses[0] : `${uses.slice(0, -1).join(', ')} y ${uses.at(-1)}`;
    const why = dependency ? `necesita ${dependency}, que no se actualizó` : 'lo modificaste';
    const source = files[0] ?? registry.items[item].files[0];
    const dir = projectPathOf(source).split('/').slice(0, -1).join('/');
    messages.push(
      `Tu ${item} se quedó en la ${from ?? 'versión anterior'} (${why}), pero usa ${list}, que sí ` +
        `${uses.length === 1 ? 'se actualizó' : 'se actualizaron'} a ${version}: si tu copia usa ` +
        'algo que cambió, dejará de compilar. Dos salidas: (1) adapta tu copia a ' +
        `${list} ${version} (compara ${BASE_DIR}/${dir}/ con la versión nueva y lee el ` +
        `CHANGELOG); o (2) guarda tus cambios${dependency ? ` de ${dependency}` : ''}, vuelve a ` +
        'ejecutar el comando con --overwrite y aplícalos de nuevo.',
    );
  }
  return messages;
}

/**
 * Compara versiones `x.y.z` numéricamente (`0.10.0` > `0.9.0`). Una de prueba (`0.13.0-rc.1`) va
 * antes que la suya. `null` es la más vieja.
 */
export function compareVersions(a: string | null, b: string | null): number {
  if (a === b) return 0;
  if (a === null) return -1;
  if (b === null) return 1;
  const numbers = (text: string) => text.split('.').map((n) => Number.parseInt(n, 10) || 0);
  const parse = (version: string) => {
    const [main, ...pre] = version.split('-');
    return { main: numbers(main), pre: pre.join('-') };
  };
  const compareLists = (x: number[], y: number[]) => {
    for (let i = 0; i < Math.max(x.length, y.length); i++) {
      const diff = (x[i] ?? 0) - (y[i] ?? 0);
      if (diff !== 0) return diff;
    }
    return 0;
  };
  const [x, y] = [parse(a), parse(b)];
  const main = compareLists(x.main, y.main);
  if (main !== 0) return main;
  if (x.pre === '' || y.pre === '') return x.pre === y.pre ? 0 : x.pre === '' ? 1 : -1;
  return compareLists(numbers(x.pre), numbers(y.pre));
}

/**
 * Una CLI más vieja que el proyecto no «actualiza» hacia atrás: se detiene antes de mirar nada
 * más. Pasa con las dependencias sin instalar después de un `git pull`.
 */
export function assertNotOlder(tree: Tree, config: MimiConfig | null, version: string): void {
  const versions = [
    ...Object.values(readManifest(tree).files),
    ...[config?.components, config?.blocks, config?.themes].flatMap((entries) =>
      Object.values(entries ?? {}).map((entry) => entry?.version),
    ),
  ].filter((v): v is string => typeof v === 'string');
  const newest = versions.sort(compareVersions).at(-1);
  if (newest === undefined || compareVersions(newest, version) <= 0) return;
  throw new SchematicsException(
    `Este proyecto tiene archivos de Mimi ${newest}, y esta CLI es la ${version}, más vieja: ` +
      'seguir los cambiaría por los de antes. Instala las dependencias del proyecto (por ejemplo, ' +
      `npm install) o la versión que toca de la CLI: npm install -D @mimi-ng/cli@${newest}. No se ` +
      'cambió nada.',
  );
}

/** La versión que `mimi.json` anota de cada ítem del registro (los temas, como `theme/nube`). */
export function recordedVersions(config: MimiConfig | null): Record<string, string> {
  const entries = [
    ...Object.entries({ ...config?.components, ...config?.blocks }),
    ...Object.entries(config?.themes ?? {}).map(
      ([name, entry]) => [`theme/${name}`, entry] as const,
    ),
  ];
  return Object.fromEntries(
    entries.flatMap(([name, entry]) =>
      typeof entry?.version === 'string' ? [[name, entry.version]] : [],
    ),
  );
}

/** Un componente del proyecto que sigue en una versión anterior. */
export interface BehindComponent {
  name: string;
  version: string;
}

/** Los componentes de `mimi.json` que siguen en el proyecto con una versión anterior a esta. */
export function componentsBehind(
  tree: Tree,
  config: MimiConfig | null,
  componentsDir: string,
  version: string,
): BehindComponent[] {
  return Object.entries(config?.components ?? {})
    .map(([name, entry]) => ({ name, version: String(entry?.version) }))
    .filter(
      (component) =>
        compareVersions(component.version, version) < 0 &&
        registry.items[component.name]?.files.some((file) =>
          tree.exists(`${componentsDir}/${projectPathOf(file)}`),
        ),
    )
    .sort((a, b) => (a.name < b.name ? -1 : 1));
}

/**
 * Lo que quedó atrás: si se actualizó el tema, una utilidad o un componente que usan, los de una
 * versión anterior que no se pidieron, con el comando que los actualiza. `null` si no hay ninguno.
 */
export function behindMessage(
  report: FileReport,
  itemOf: (file: string) => string,
  behind: readonly BehindComponent[],
  version: string,
): string | null {
  const changed = new Set([
    ...report.updated.map(({ file }) => itemOf(file)),
    ...report.overwritten.map(itemOf),
  ]);
  const blocked = new Set(report.blocked.map((b) => b.item));
  const left = behind.filter(({ name }) => !blocked.has(name));
  const affected =
    changed.has('theme') || left.some(({ name }) => resolveItems(name).some((i) => changed.has(i)));
  if (left.length === 0 || !affected) return null;
  const one = left.length === 1;
  return (
    `${one ? 'Queda un componente' : `Quedan ${left.length} componentes`} de una versión anterior, y ` +
    `lo que ${one ? 'usa' : 'usan'} ya es de la ${version}: ` +
    `${left.map((c) => `${c.name} (${c.version})`).join(', ')}. No se ${one ? 'tocó' : 'tocaron'}. ` +
    'Para actualizar todo lo que tienes de Mimi:\n  ng g mimi --all'
  );
}

/** Dónde quedó la versión del usuario de lo que reemplazó `--overwrite`. */
export const savedMessage = (report: FileReport): string =>
  'Tu versión de lo que reemplazó --overwrite, para comparar:\n' +
  report.saved.map((file) => `  ${file}`).join('\n');

/** Lo que `--adapted` dio por puesto al día. */
export const adaptedMessage = (paths: readonly string[], version: string): string =>
  paths.length === 0
    ? `--adapted no encontró nada que marcar: no hay archivos tuyos de una versión anterior a la ${version}.`
    : `Marcado como adaptado a la ${version} (tu copia no se tocó):\n` +
      paths.map((path) => `  = ${path}`).join('\n');

/** `--adapted` y `--overwrite` dicen lo contrario sobre la misma copia. */
export function assertAdapted(options: { adapted?: boolean; overwrite?: boolean }): void {
  if (!options.adapted || !options.overwrite) return;
  throw new SchematicsException(
    '--adapted (conserva tu copia, que ya adaptaste) y --overwrite (la reemplaza) no van juntas: ' +
      'elige una. No se cambió nada.',
  );
}

/**
 * «button actualizado de 0.1.0 a 0.2.0», uno por ítem (con la versión más vieja de sus
 * archivos). `itemOf` dice a qué ítem del registro pertenece cada archivo.
 */
export function updatedMessages(
  report: FileReport,
  itemOf: (file: string) => string,
  version: string,
): string[] {
  const oldest = new Map<string, string | null>();
  for (const { file, from } of report.updated) {
    const item = itemOf(file);
    const previous = oldest.get(item);
    if (!oldest.has(item) || compareVersions(from, previous ?? null) < 0) oldest.set(item, from);
  }
  return [...oldest].map(
    ([item, from]) => `${item} actualizado de ${from ?? 'una versión anterior'} a ${version}`,
  );
}
