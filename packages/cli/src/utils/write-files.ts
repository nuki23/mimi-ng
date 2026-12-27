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
import { defaultBlocksDir } from './project';

/** Las páginas de esta ejecución, por su nombre del registro. */
export type Pages = Record<string, PageTarget>;

/**
 * Los archivos de un ítem: los del registro o, si se genera como página, sus claves
 * `pages/<ítem>/…`.
 */
export const itemFiles = (item: string, pages: Pages = {}) =>
  pages[item] ? pageKeys(item, registry.items[item].files) : registry.items[item].files;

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
  hasPartial = true,
): string {
  const list = (names: readonly string[]) =>
    names.length === 1 ? names[0] : `${names.slice(0, -1).join(', ')} y ${names.at(-1)}`;
  const label = itemLabel;
  const modified = [...new Set(conflicts.map((c) => (c.files.length ? c.item : c.dependency!)))];
  // `ng g mimi` solo acepta componentes y Blocks: si lo modificado es el tema o una utilidad, la
  // salida es el mismo comando con --overwrite, que también los reemplaza.
  const overwrite = modified.every((item) => registry.items[item]?.type === 'component')
    ? `ng g mimi ${modified.join(' ')} --overwrite`
    : `${command} --overwrite`;
  const lines = conflicts.map((c) => {
    const why = c.files.length ? 'lo modificaste' : `necesita ${c.dependency}, que modificaste`;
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
    'Salidas:',
    `  1. ${overwrite}: reemplaza tu copia por la ${version}; tu ` +
      `versión queda en ${BASE_DIR}/ (<archivo>.modificado) para comparar y volver a aplicar tus ` +
      `cambios. Después, vuelve a ejecutar: ${command}`,
    `  2. Adapta tu copia a mano a la ${version} (compara ${BASE_DIR}/ con la versión nueva y lee ` +
      `el CHANGELOG) y vuelve a ejecutar.`,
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

function readManifest(tree: Tree): Manifest {
  if (!tree.exists(MANIFEST)) return { files: {} };
  try {
    const parsed = JSON.parse(tree.readText(MANIFEST)) as Partial<Manifest>;
    return { files: { ...parsed.files } };
  } catch {
    return { files: {} };
  }
}

/**
 * Estado de un archivo antes de escribir:
 *
 * - `new`: no existe;
 * - `same`: igual a la plantilla;
 * - `formatted`: igual a su base de esta versión (la diferencia con la plantilla es solo de
 *   formato: la CLI de Angular pasa el Prettier del proyecto por lo que escriben los schematics);
 * - `old`: igual a su base de una versión anterior (el usuario no lo tocó): se actualiza;
 * - `modifiedOld`: distinto de su base, que es de una versión anterior: el usuario modificó una
 *   versión vieja. Bloquea su ítem;
 * - `modified`: distinto de su base de esta versión, o sin base (un archivo suyo que ya estaba):
 *   se conserva, sin bloquear nada;
 * - `kept` (solo el tema): modificado sobre una versión anterior, pero la plantilla es la misma que
 *   su base: el cambio del usuario ya está sobre la versión nueva. Se conserva, sin bloquear nada.
 */
type FileState = 'new' | 'same' | 'formatted' | 'old' | 'modifiedOld' | 'modified' | 'kept';

/**
 * El mismo código sin mirar el formato: el Prettier del proyecto pasa también por las bases
 * (saltos, comillas y comas finales). Un espacio que separa dos palabras o dos selectores sí
 * cuenta. Ante la duda da `false`, y el tema se trata como cambiado.
 */
export const sameCode = (a: string, b: string): boolean => {
  const plain = (text: string) =>
    text
      .replace(/'/g, '"')
      .replace(/\s+/g, ' ')
      .replace(/ ?([{}()[\],;=]) ?/g, '$1')
      .replace(/,(?=[)\]}])/g, '')
      .trim();
  return plain(a) === plain(b);
};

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

    const stateOf = (file: string): { state: FileState; from: string | null } => {
      const target = targetOf(file);
      if (!tree.exists(target)) return { state: 'new', from: null };
      const current = tree.readText(target);
      if (current === contents.get(file)) return { state: 'same', from: null };
      const from = manifest.files[projectPathOf(file)] ?? null;
      const base = basePathOf(file);
      if (tree.exists(base)) {
        if (tree.readText(base) === current) {
          return { state: from === options.version ? 'formatted' : 'old', from };
        }
        if (from !== null && from !== options.version) {
          const unchanged =
            file.startsWith('theme/') && sameCode(tree.readText(base), contents.get(file)!);
          return { state: unchanged ? 'kept' : 'modifiedOld', from };
        }
      }
      return { state: 'modified', from };
    };

    const states = new Map(
      items.map((item) => [
        item,
        filesOf(item)
          .filter((file) => contents.has(file))
          .map((file) => ({ file, ...stateOf(file) })),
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
        const modified = states.get(item)!.filter((s) => s.state === 'modifiedOld');
        if (modified.length > 0) {
          blocked.set(item, {
            item,
            files: modified.map((s) => s.file),
            installed: true,
            from: oldestOf(item),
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
      // Un componente que modificaste y no pediste también se queda viejo si el tema cambia
      // debajo de él: se mira con el manifiesto y su base, sin la plantilla.
      if (items.includes('theme') && willChange('theme')) {
        for (const name of options.transactional.installed ?? []) {
          if (items.includes(name) || typeOf(name) !== 'component') continue;
          const modified = (registry.items[name]?.files ?? []).filter((file) => {
            const target = targetOf(file);
            const base = basePathOf(file);
            const from = manifest.files[projectPathOf(file)] ?? null;
            return (
              tree.exists(target) &&
              tree.exists(base) &&
              from !== null &&
              from !== options.version &&
              tree.readText(target) !== tree.readText(base)
            );
          });
          if (modified.length === 0) continue;
          const from = modified
            .map((file) => manifest.files[projectPathOf(file)] ?? null)
            .reduce<string | null>(
              (oldest, v) => (oldest === null || compareVersions(v, oldest) < 0 ? v : oldest),
              null,
            );
          conflicts.push({ item: name, files: modified, installed: true, from, uses: ['theme'] });
        }
      }
      if (conflicts.length > 0) {
        const updates = items.filter((i) => !blocked.has(i) && willChange(i));
        throw new SchematicsException(
          transactionMessage(
            conflicts,
            updates,
            options.version,
            options.transactional.command,
            options.transactional.hasPartial,
          ),
        );
      }
    }

    const writeBase = (file: string, content: string) => {
      const base = basePathOf(file);
      if (!tree.exists(base)) tree.create(base, content);
      else if (tree.readText(base) !== content) tree.overwrite(base, content);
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
              tree.overwrite(target, content);
              options.report.overwritten.push(file);
              writeBase(file, content);
            } else {
              options.report.unchanged.push(file);
            }
            break;
          case 'old':
            tree.overwrite(target, content);
            options.report.updated.push({ file, from });
            writeBase(file, content);
            break;
          case 'kept':
            // Sobre la versión nueva sin haber cambiado: solo se anota (también con --overwrite:
            // como un cambio del tema sobre la versión actual, se respeta).
            options.report.kept.push(file);
            writeBase(file, content);
            break;
          case 'modifiedOld':
          case 'modified':
            // Un cambio sobre la versión actual de un ítem implícito se respeta siempre.
            if (options.overwrite && !(implicit.has(item) && state === 'modified')) {
              // Tu versión queda junto a la base, para comparar (`<archivo>.modificado`; sin la
              // extensión de código, ni TypeScript ni Tailwind la leen).
              const mine = `${basePathOf(file)}.modificado`;
              const yours = tree.readText(target);
              if (tree.exists(mine)) tree.overwrite(mine, yours);
              else tree.create(mine, yours);
              options.report.saved.push(mine);
              tree.overwrite(target, content);
              options.report.overwritten.push(file);
              writeBase(file, content);
            } else if (!implicit.has(item)) {
              options.report.skipped.push(file);
            }
            break;
        }
      }
    }

    options.report.blocked.push(...held);

    if (manifestChanged) {
      const sorted = Object.fromEntries(Object.entries(manifest.files).sort());
      const text = `${JSON.stringify({ files: sorted }, null, 2)}\n`;
      if (tree.exists(MANIFEST)) tree.overwrite(MANIFEST, text);
      else tree.create(MANIFEST, text);
    }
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
  return report.blocked.map(({ item, files, dependency, neededBy, installed }) => {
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

/** Compara versiones `x.y.z` numéricamente (`0.10.0` > `0.9.0`). `null` es la más vieja. */
export function compareVersions(a: string | null, b: string | null): number {
  if (a === b) return 0;
  if (a === null) return -1;
  if (b === null) return 1;
  const pa = a.split(/[.-]/).map((n) => Number.parseInt(n, 10) || 0);
  const pb = b.split(/[.-]/).map((n) => Number.parseInt(n, 10) || 0);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const diff = (pa[i] ?? 0) - (pb[i] ?? 0);
    if (diff !== 0) return diff;
  }
  return 0;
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
