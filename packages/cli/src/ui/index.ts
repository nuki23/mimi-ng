import {
  type Rule,
  type SchematicContext,
  SchematicsException,
  type Tree,
  chain,
} from '@angular-devkit/schematics';
import {
  DependencyType,
  ExistingBehavior,
  InstallBehavior,
  addDependency,
} from '@schematics/angular/utility';
import { hasDirective, insertAfterTheme } from '../init/css';
import { INIT_ITEMS } from '../init/items';
import { normalizePath, relativePath } from '../init/paths';
import { isPageBlock, registry, resolveItems } from '../registry';
import { installedThemes, themeVersions } from '../theme/themes';
import { exclusively } from '../utils/disk';
import {
  PAGE_NAME,
  type PageTarget,
  defaultPageName,
  isBlockLikeName,
  isPageFile,
  pageClassName,
  pageItemOf,
  routeLine,
  routesKey,
} from '../utils/pages';
import {
  type BlockEntry,
  type MimiConfig,
  type PackageJson,
  allDependencies,
  assertAliases,
  defaultBlocksDir,
  defaultPagesDir,
  readJson,
} from '../utils/project';
import {
  type Removed,
  findRemoved,
  forgetRemoved,
  hasRemoved,
  removedMessages,
  withoutRemoved,
} from '../utils/removed';
import { findRenamed, renamedMessage } from '../utils/renamed';
import {
  mimiSourceNotLine,
  missingMimiExclusion,
  tailwindSupportsSourceNot,
  withFolderSource,
} from '../utils/tailwind';
import { readTextOrNull, writeText } from '../utils/text';
import {
  type Version,
  angularBelowMinimum,
  angularMinimumMessage,
  canReach,
  compare,
  installedVersion,
  knownVersion,
  parseRange,
} from '../utils/versions';
import { hasContent } from '../utils/walk';
import { sharedStylesheets, workspaceProjects } from '../utils/workspace';
import {
  BASE_DIR,
  type FileReport,
  type Pages,
  adaptedMessage,
  assertAdapted,
  assertNotOlder,
  behindMessage,
  blockedMessages,
  componentsBehind,
  staleCopyMessages,
  emptyReport,
  hasFileChanges,
  keptMessage,
  isBlockFile,
  itemFiles,
  recordedVersions,
  savedMessage,
  targetPathOf,
  updatedMessages,
  writeTemplates,
} from '../utils/write-files';

export interface UiOptions {
  components?: string[];
  /** Actualiza todo lo que está en mimi.json, además de lo que se pida por nombre. */
  all?: boolean;
  overwrite?: boolean;
  /** Tu copia ya está adaptada a esta versión: no se toca, y Mimi la sigue desde aquí. */
  adapted?: boolean;
  /** Nombre de la página, solo con un Block de tipo `page`: `--name admin-login`. */
  name?: string;
  /**
   * Aplica lo posible aunque un bloqueo deje piezas de versiones que no encajan (lo de hasta la
   * 0.8.0), con aviso. Sin él, la actualización es transaccional: todo o nada.
   */
  partial?: boolean;
}

const namesOf = (type: 'component' | 'block') =>
  Object.entries(registry.items)
    .filter(([, item]) => item.type === type)
    .map(([name]) => name)
    .sort();

/** Lo que se puede agregar: los ítems `component` del registro y, después, los `block`. */
export const AVAILABLE = [...namesOf('component'), ...namesOf('block')];

/**
 * El menú de `ng g mimi` sin nombres. No está en `schema.json` porque Angular lo preguntaría
 * siempre que falten nombres, también con `--all`: se pregunta desde aquí, con lo mismo que usa
 * Angular para los suyos (sin terminal interactiva, no pregunta).
 */
export const COMPONENTS_PROMPT = {
  message: '¿Qué componentes o Blocks quieres agregar?',
  type: 'list',
  multiselect: true,
  items: AVAILABLE.map((name) => {
    const { type } = registry.items[name];
    const kind = isPageBlock(name) ? 'página' : 'sección';
    return { value: name, label: type === 'block' ? `${name} (Block, ${kind})` : name };
  }),
} as const;

interface PromptRegistry {
  compile(schema: object): Promise<(data: object) => Promise<{ data: unknown }>>;
}

async function askComponents(context: SchematicContext): Promise<string[]> {
  const workflow = context.engine.workflow as { registry?: PromptRegistry } | null;
  if (!workflow?.registry) return [];
  const ask = await workflow.registry.compile({
    type: 'object',
    properties: {
      components: { type: 'array', items: { type: 'string' }, 'x-prompt': COMPONENTS_PROMPT },
    },
  });
  const { data } = await ask({});
  return (data as { components?: string[] }).components ?? [];
}

const cleanNames = (names: readonly string[] | undefined) => [
  ...new Set((names ?? []).map((name) => name.trim()).filter(Boolean)),
];

/** Lo que ui averigua antes de escribir nada. */
interface Plan {
  componentsDir: string;
  /** Carpeta de los Blocks: `aliases.blocks` de mimi.json o la de por defecto. */
  blocksDir: string;
  /** Carpeta de las páginas: `aliases.pages` de mimi.json o la de por defecto. */
  pagesDir: string;
  /** Los Blocks de tipo `page` de esta ejecución que se generan como páginas, con su carpeta. */
  pages: Pages;
  /**
   * Blocks de tipo `page` instalados con la 0.4.0 (en `aliases.blocks`, sin `path` en mimi.json):
   * se quedan y se actualizan donde están, como en la 0.4.0.
   */
  legacyPages: string[];
  /** Lo que pidió el usuario (`ng g mimi a b`), sin repetidos (las raíces del todo o nada). */
  requested: string[];
  /** Lo que ya declara package.json (dependencias de todo tipo). */
  installed: Record<string, string>;
  config: MimiConfig;
  /** Ítems a copiar: los pedidos y sus registryDependencies, sin repetir. */
  items: string[];
  /**
   * Lo que copia init (el tema y sus utilidades) y los temas de `ng g mimi-theme` que no están en
   * `items`: se revisa siempre, para que el tema no quede en una versión anterior a la de los
   * componentes.
   */
  implicit: string[];
  /** Paquetes que se agregan a package.json (los que el proyecto no tiene). */
  newPackages: Record<string, string>;
  /** La versión de Angular del proyecto, si no llega al mínimo de Mimi: solo se avisa. */
  oldAngular: string | null;
  /** cdk o aria que quedan por debajo del mínimo del registro: solo se avisa. */
  outdated: OutdatedPeer[];
  /** Los de cdk y aria que el proyecto tendrá (declarados o agregados): van en el `ng update`. */
  updatable: string[];
  /**
   * Falta excluir `.mimi/` del escaneo de Tailwind (4.1 o superior) en el CSS global: solo se
   * avisa, con la línea exacta (init la escribe; ng g mimi no toca esa parte del CSS).
   */
  missingExclusion: { cssPath: string; line: string } | null;
  /**
   * Los CSS globales que reciben los `@import` y los `@source`: el de mimi.json y los de otras
   * aplicaciones del workspace que usan los mismos componentes.
   */
  stylesheets: string[];
  /** Lo anotado en mimi.json que ya no está en el proyecto. */
  removed: Removed;
  /** Con `--all`, lo de mimi.json que esta versión no tiene: no se toca. */
  unknown: string[];
}

interface OutdatedPeer {
  name: string;
  /** Lo que tiene el proyecto: la versión instalada o el rango de package.json. */
  current: string;
  /** De dónde sale `current`: node_modules, package.json o lo que la CLI agrega ahora. */
  source: 'installed' | 'declared' | 'added';
  /** El mínimo que pide el registro (por ejemplo, 22.3.2 de `^22.3.2`). */
  required: string;
}

/**
 * `ng g mimi button input form-field`: copia los componentes y sus dependencias del registro a la
 * carpeta de mimi.json. Sin nombres, pregunta (un menú de selección múltiple); con `--all`, todo lo
 * que ya está en mimi.json.
 *
 * Requiere init (mimi.json). Revisa también el tema y lo que copia init, y lo actualiza si el
 * usuario no lo modificó. Todo o nada por componente (ver writeTemplates): si el usuario modificó
 * un archivo de una versión anterior, ese componente y los que dependen de él no se tocan, con
 * un aviso; --overwrite reemplaza. Guarda la copia original en .mimi/base/ y la versión de cada
 * componente en mimi.json. Instala las dependencias que falten con el gestor del proyecto.
 */
export function ui(options: UiOptions): Rule {
  return async (tree: Tree, context: SchematicContext): Promise<Rule> => {
    assertConfigured(tree);
    assertAdapted(options);
    // Antes del bloqueo: el menú puede estar abierto un buen rato.
    let names = cleanNames(options.components);
    if (names.length === 0 && !options.all) names = cleanNames(await askComponents(context));

    // Con --adapted se pueden nombrar también el tema y las utilidades: no se agregan, se marcan.
    const pieces = options.adapted ? names.filter(isPiece) : [];
    names = names.filter((name) => !pieces.includes(name));

    return exclusively(tree, (writable) => {
      const plan = inspect(tree, options, names, pieces);
      const report = emptyReport();
      return chain([
        writeTemplates({
          items: [...plan.items, ...plan.implicit],
          implicit: plan.implicit,
          roots: plan.requested,
          componentsDir: plan.componentsDir,
          blocksDir: plan.blocksDir,
          pages: plan.pages,
          overwrite: options.overwrite ?? false,
          adapted: options.adapted ? adaptedItems(plan, options, [...names, ...pieces]) : [],
          recorded: recordedVersions(plan.config),
          version: registry.version,
          report,
          transactional: options.partial
            ? undefined
            : {
                // Con sus opciones, para que «vuelve a ejecutar» dé el mismo comando.
                command: [
                  'ng g mimi',
                  ...names,
                  ...(options.all || names.length === 0 ? ['--all'] : []),
                  ...(options.name ? [`--name ${options.name}`] : []),
                ].join(' '),
                installed: Object.keys(plan.config.components ?? {}),
              },
        }),
        updateMimiConfig(plan, report),
        (host) => forgetRemoved(host, plan.removed),
        // Los @import, los @source y los paquetes, solo de lo que se escribió (antes se
        // calculaban antes de decidir los bloqueos: un Confirm bloqueado agregaba el cdk).
        updateGlobalCss(plan, report),
        addFolderSources(plan, report),
        addPackages(plan, report),
        writable,
        summary(plan, report, options),
      ]);
    });
  };
}

/** El tema y las utilidades: partes de Mimi que no se piden solas. */
const isPiece = (name: string) =>
  Object.hasOwn(registry.items, name) && ['theme', 'util'].includes(registry.items[name].type);

/**
 * Lo que `--adapted` da por adaptado: solo lo que se nombró. Con `--all`, todo menos los Blocks, que
 * son tus pantallas: lo normal es que los hayas cambiado, no que los hayas puesto al día.
 */
function adaptedItems(plan: Plan, options: UiOptions, named: string[]): string[] {
  if (!options.all) return named;
  const pieces = [...plan.items, ...plan.implicit];
  return [...named, ...pieces.filter((item) => registry.items[item].type !== 'block')];
}

/**
 * Los ítems que quedan en el proyecto después de escribir: todos menos los que no estaban y no se
 * agregaron (bloqueados). Uno bloqueado que ya estaba sigue ahí, con sus paquetes y su CSS.
 */
function keptItems(plan: Plan, report: FileReport): string[] {
  const dropped = new Set(report.blocked.filter((b) => !b.installed).map((b) => b.item));
  return plan.items.filter((item) => !dropped.has(item));
}

/**
 * Agrega a package.json los paquetes de lo que se escribió. Corre después de
 * writeTemplates, y deja en `plan.newPackages` lo que agregó, para el resumen.
 */
function addPackages(plan: Plan, report: FileReport): Rule {
  return (tree) => {
    const needed = packagesFor(tree, keptItems(plan, report), plan.installed);
    plan.newPackages = needed;
    return chain(
      Object.entries(needed).map(([name, version]) =>
        addDependency(name, version, {
          type: DependencyType.Default,
          existing: ExistingBehavior.Skip,
          install: InstallBehavior.Auto,
        }),
      ),
    );
  };
}

/** Los paquetes que piden los ítems y que el proyecto no tiene (con sus rangos). */
function packagesFor(
  tree: Tree,
  items: string[],
  installed: Record<string, string>,
): Record<string, string> {
  const angularRange = angularVersion(tree, installed);
  const newPackages: Record<string, string> = {};
  for (const item of items) {
    for (const [name, version] of Object.entries(registry.items[item].dependencies ?? {})) {
      if (!installed[name]) newPackages[name] = version;
    }
    // peerDependencies: solo si el proyecto no las tiene. Las de Angular, con el rango de
    // @angular/core del proyecto, para que no queden desalineadas.
    for (const [name, version] of Object.entries(registry.items[item].peerDependencies ?? {})) {
      if (installed[name]) continue;
      newPackages[name] =
        name === '@angular/aria'
          ? ariaVersion(tree, installed, angularRange ?? version)
          : name.startsWith('@angular/') && angularRange
            ? angularRange
            : version;
    }
  }
  // aria necesita el cdk (bidi, a11y, platform). Un ítem que solo importa aria (Tabs) no declara
  // el cdk como peer; sin otro ítem que lo traiga, va con la misma versión que aria.
  if (newPackages['@angular/aria'] && !installed['@angular/cdk'] && !newPackages['@angular/cdk']) {
    newPackages['@angular/cdk'] = newPackages['@angular/aria'];
  }
  return newPackages;
}

// ── Verificaciones (sin escribir) ─────────────────────────────────────────────────────

function inspect(tree: Tree, options: UiOptions, names: string[], pieces: string[]): Plan {
  const config = assertConfigured(tree);
  assertAliases(config);
  assertNotOlder(tree, config, registry.version);

  if (names.length + pieces.length === 0 && !options.all) {
    throw new SchematicsException(
      `Indica qué componentes agregar, por ejemplo: ng g mimi button\nDisponibles: ${AVAILABLE.join(', ')}.\n` +
        'Para actualizar todo lo que ya tienes: ng g mimi --all',
    );
  }
  if (options.all && options.name !== undefined) {
    throw new SchematicsException(
      '--name es el nombre de una página nueva, y --all actualiza las que ya tienes: no van ' +
        'juntas. No se cambió nada.',
    );
  }
  const notFound = names.filter((name) => !AVAILABLE.includes(name));
  if (notFound.length > 0) {
    const lines = notFound.map((name) => {
      const suggestion = closest(name);
      return `"${name}" no es un componente ni un Block de Mimi.${suggestion ? ` ¿Quisiste decir ${suggestion}?` : ''}`;
    });
    throw new SchematicsException(`${lines.join('\n')}\nDisponibles: ${AVAILABLE.join(', ')}.`);
  }

  const componentsDir = normalizePath(config.aliases?.components ?? 'src/app/components/ui');
  const blocksDir = normalizePath(config.aliases?.blocks ?? defaultBlocksDir(componentsDir));
  const pagesDir = normalizePath(config.aliases?.pages ?? defaultPagesDir(componentsDir));
  const removed = findRemoved(tree, config, { componentsDir, blocksDir }, names);

  // Con --all, lo de mimi.json que sigue en el proyecto (lo que borraste no vuelve).
  const gone = [...removed.components, ...removed.blocks, ...removed.moved.map(({ item }) => item)];
  const recorded = options.all
    ? [...Object.keys(config.components ?? {}), ...Object.keys(config.blocks ?? {})].filter(
        (name) => !gone.includes(name),
      )
    : [];
  const unknown = recorded.filter((name) => !AVAILABLE.includes(name));
  const requested = [
    ...new Set([...names, ...recorded.filter((name) => AVAILABLE.includes(name))]),
  ];

  const items: string[] = [];
  // El tema y lo que copia init se revisan siempre (`implicit`); una utilidad suelta, si se nombra.
  const utils = pieces.filter((name) => registry.items[name].type === 'util');
  for (const name of [...requested, ...utils]) {
    for (const item of resolveItems(name)) if (!items.includes(item)) items.push(item);
  }

  const pkg = readJson<PackageJson>(tree, 'package.json');
  const installed = allDependencies(pkg);
  // Lo que pedirían todos los ítems; addPackages lo recalcula con lo que de verdad se escribió.
  const newPackages = packagesFor(tree, items, installed);

  // Lo que copia init y los temas agregados con `ng g mimi-theme`.
  const implicit = [
    ...new Set(INIT_ITEMS.flatMap((item) => resolveItems(item))),
    ...installedThemes(tree, config, componentsDir),
  ].filter((item) => !items.includes(item));

  const { pages, legacyPages } = planPages(tree, config, items, options.name, blocksDir, pagesDir);
  const core = installed['@angular/core'];
  const oldAngular = core ? angularBelowMinimum(tree, core) : null;
  const outdated = outdatedPeers(tree, items, installed, newPackages);
  const updatable = PEERS_WITH_MINIMUM.filter((name) => installed[name] || newPackages[name]);
  const missingExclusion = mimiExclusion(tree, config, installed);
  const mainCss = config.tailwind?.css && normalizePath(config.tailwind.css);
  const stylesheets = [
    ...(mainCss ? [mainCss] : []),
    ...sharedStylesheets(tree, componentsDir, mainCss),
  ];
  return {
    componentsDir,
    blocksDir,
    pagesDir,
    pages,
    legacyPages,
    config,
    requested,
    items,
    implicit,
    installed,
    newPackages,
    oldAngular,
    outdated,
    updatable,
    missingExclusion,
    stylesheets,
    removed,
    unknown,
  };
}

function assertConfigured(tree: Tree): MimiConfig {
  const config = readJson<MimiConfig>(tree, 'mimi.json');
  if (config) return config;
  throw new SchematicsException(
    'Mimi no está configurado en este proyecto (falta mimi.json). Ejecuta primero:\n' +
      '  ng add @mimi-ng/cli',
  );
}

// ── Páginas ────────────────────────────────────────────────────────────────────

/**
 * Dónde va cada Block de tipo `page` de esta ejecución. Todo se comprueba antes de escribir: si
 * algo no cuadra (un `--name` inválido, una carpeta que ya existe y no es esa página, dos páginas
 * en la misma carpeta), falla sin cambiar nada.
 *
 * - Ya generada (`mimi.json → blocks.<ítem>.path`): se actualiza ahí, con su nombre.
 * - Instalada con la 0.4.0 (`<aliases.blocks>/<ítem>/<ítem>.ts`, sin `path`): se queda donde está
 *   y se actualiza como antes.
 * - Nueva: `<aliases.pages>/<nombre>/`, con `--name` o el nombre por defecto.
 */
function planPages(
  tree: Tree,
  config: MimiConfig,
  items: string[],
  name: string | undefined,
  blocksDir: string,
  pagesDir: string,
): { pages: Pages; legacyPages: string[] } {
  const pageItems = items.filter((item) => isPageBlock(item));
  if (name !== undefined) {
    if (!PAGE_NAME.test(name)) {
      throw new SchematicsException(
        `--name ${JSON.stringify(name)} no sirve como nombre de página: usa minúsculas, números y ` +
          'guiones, empezando con una letra (por ejemplo, --name admin-login). No se cambió nada.',
      );
    }
    if (pageItems.length !== 1) {
      const pageNames = AVAILABLE.filter((item) => isPageBlock(item)).join(', ');
      throw new SchematicsException(
        (pageItems.length === 0
          ? '--name es el nombre de la página que se genera, y no pediste ningún Block de tipo página'
          : `--name sirve para una sola página, y pediste ${pageItems.join(', ')}: agrégalas por separado`) +
          ` (son páginas: ${pageNames}). No se cambió nada.`,
      );
    }
    if (isBlockLikeName(pageItems[0], name)) {
      throw new SchematicsException(
        `--name ${name} lleva el nombre del Block (${pageItems[0]}): elige el de tu página, por ` +
          `ejemplo --name ${defaultPageName(pageItems[0])} o --name admin-` +
          `${defaultPageName(pageItems[0])}. No se cambió nada.`,
      );
    }
  }

  const prefix = projectPrefix(tree, pagesDir);
  const pages: Pages = {};
  const legacyPages: string[] = [];
  const taken = new Map<string, string>();
  for (const item of pageItems) {
    const entry: BlockEntry | undefined = config.blocks?.[item];
    let target: PageTarget;
    if (entry?.path) {
      const dir = normalizePath(entry.path);
      const trackedName = trackedPageName(tree, item, entry, dir);
      if (name !== undefined && name !== trackedName) {
        throw new SchematicsException(
          `${item} ya es tu página ${trackedName} (${dir}/): Mimi la sigue por su nombre del ` +
            `registro, así que está en un solo sitio. Para actualizarla, ejecuta ng g mimi ${item} ` +
            'sin --name. Si quieres otra copia con otro nombre, renombra o mueve la tuya y cambia ' +
            `"path" y "name" de blocks.${item} en mimi.json. No se cambió nada.`,
        );
      }
      target = { item, dir, name: trackedName, prefix };
    } else if (tree.exists(`${blocksDir}/${item}/${item}.ts`)) {
      if (name !== undefined) {
        throw new SchematicsException(
          `${item} está instalado como en la 0.4.0, en ${blocksDir}/${item}/, y se sigue ` +
            'actualizando ahí. Para generarlo como página, guarda tus cambios (por ejemplo, en git), ' +
            `borra esa carpeta y vuelve a ejecutar el comando. No se cambió nada.`,
        );
      }
      legacyPages.push(item);
      continue;
    } else {
      const pageName = name ?? defaultPageName(item);
      const dir = `${pagesDir}/${pageName}`;
      if (hasContent(tree, dir)) {
        const owner = Object.entries(config.blocks ?? {}).find(
          ([, other]) => other?.path && normalizePath(other.path) === dir,
        )?.[0];
        throw new SchematicsException(
          `La carpeta ${dir}/ ya existe${owner ? ` (es tu página de ${owner})` : ''}, así que ` +
            `${item} no se generó ahí: Mimi no sobrescribe tus archivos. Elige otro nombre con ` +
            `--name, por ejemplo: ng g mimi ${item} --name ${pageName}-2. No se cambió nada.`,
        );
      }
      target = { item, dir, name: pageName, prefix };
    }
    const other = taken.get(target.dir);
    if (other) {
      throw new SchematicsException(
        `${other} y ${item} irían a la misma carpeta (${target.dir}/). Agrégalos por separado, ` +
          `uno de ellos con --name (por ejemplo: ng g mimi ${item} --name ${target.name}-2). ` +
          'No se cambió nada.',
      );
    }
    taken.set(target.dir, item);
    pages[item] = target;
  }
  return { pages, legacyPages };
}

const basename = (path: string) => path.slice(path.lastIndexOf('/') + 1);

/**
 * El nombre con que se generó una página: el de mimi.json o, si falta o lo cambiaste por algo que no
 * vale (saldría una clase que no compila), el de su archivo de rutas o el de su carpeta.
 */
function trackedPageName(tree: Tree, item: string, entry: BlockEntry, dir: string): string {
  const routes = tree
    .getDir(`/${dir}`)
    .subfiles.map((file) => String(file))
    .filter((file) => file.endsWith('.routes.ts'))
    .map((file) => file.slice(0, -'.routes.ts'.length));
  const name = [entry.name, ...routes, basename(dir)].find(
    (candidate) => typeof candidate === 'string' && PAGE_NAME.test(candidate),
  );
  if (name) return name;
  throw new SchematicsException(
    `No se sabe con qué nombre se generó tu página de ${item} (${dir}/): escribe en mimi.json ` +
      `blocks.${item}.name, el de sus archivos sin la extensión (por ejemplo, "login" si es ` +
      'login.ts). No se cambió nada.',
  );
}

/**
 * Prefijo de los selectores (`app`, de angular.json → projects → prefix): el del proyecto que
 * contiene la carpeta de páginas o, si no, el de la única aplicación. Si no se sabe, `app`.
 */
function projectPrefix(tree: Tree, dir: string): string {
  const projects = workspaceProjects(tree);
  const inside = projects
    .filter((project) => `${dir}/`.startsWith(`${project.sourceRoot}/`))
    .sort((a, b) => b.sourceRoot.length - a.sourceRoot.length);
  const apps = projects.filter((project) => project.isApplication);
  const project = inside[0] ?? (apps.length === 1 ? apps[0] : undefined);
  return typeof project?.prefix === 'string' && /^[a-z][a-z0-9-]*$|^$/.test(project.prefix)
    ? project.prefix
    : 'app';
}

/**
 * Cómo importa `app.routes.ts` el archivo de rutas de una página: relativo a la carpeta del
 * `app.routes.ts` que está por encima de la página (`src/app/pages/login` →
 * `./pages/login/login.routes`). Se busca subiendo desde la carpeta de arriba de la página (nunca
 * la suya: una página `app` tiene su propio `app.routes.ts`); si no hay ninguno, la carpeta `app/`
 * más cercana por encima. Si tampoco, la ruta del workspace (y `appDir` null: hay que ajustarla).
 */
function routesImportOf(tree: Tree, page: PageTarget): { path: string; appDir: string | null } {
  const routes = `${page.dir}/${page.name}.routes`;
  const ancestors: string[] = [];
  const parts = page.dir.split('/');
  for (let length = parts.length - 1; length > 0; length--) {
    ancestors.push(parts.slice(0, length).join('/'));
  }
  const appDir =
    ancestors.find((dir) => tree.exists(`${dir}/app.routes.ts`)) ??
    ancestors.find((dir) => basename(dir) === 'app') ??
    null;
  return appDir ? { path: relativePath(appDir, routes), appDir } : { path: routes, appDir: null };
}

/**
 * Sin `@source not` hacia `.mimi/`, Tailwind escanea las copias originales (van en git) y genera
 * sus clases aunque el usuario ya las haya cambiado en sus componentes. Proyectos de la 0.3.0 o
 * anteriores no la tienen: se avisa para que no tengan que volver a ejecutar ng add. Con
 * Tailwind 4.0 no se avisa aquí (no la entiende; init ya lo explicó).
 */
function mimiExclusion(
  tree: Tree,
  config: MimiConfig,
  installed: Record<string, string>,
): Plan['missingExclusion'] {
  const cssPath = config.tailwind?.css;
  const css = cssPath ? readTextOrNull(tree, cssPath) : null;
  if (!cssPath || css === null) return null;
  if (!tailwindSupportsSourceNot(tree, installed['tailwindcss'])) return null;
  if (!missingMimiExclusion(css, cssPath)) return null;
  return { cssPath, line: mimiSourceNotLine(cssPath) };
}

// ── Versiones mínimas de cdk y aria ─────────────────────────────────────────────

/**
 * Paquetes cuya versión mínima se vigila. La CLI no los cambia si el proyecto ya los tiene (se
 * actualizan con `ng update`, junto con el resto de Angular), pero avisa si quedan por debajo de
 * lo que pide el registro: con aria 22.3.0, Tab no entra por la pestaña elegida de Tabs, y con la
 * 22.2.3, Combobox y Select lanzan NG0950 (angular/components, «#33974»).
 */
const PEERS_WITH_MINIMUM = ['@angular/cdk', '@angular/aria'];

/** El mínimo que piden los ítems para cada paquete vigilado (aria implica el mismo cdk). */
function requiredMinimums(items: string[]): Map<string, Version> {
  const minimums = new Map<string, Version>();
  for (const item of items) {
    const { dependencies = {}, peerDependencies = {} } = registry.items[item];
    for (const [name, range] of Object.entries({ ...dependencies, ...peerDependencies })) {
      if (!PEERS_WITH_MINIMUM.includes(name)) continue;
      const version = parseRange(range)?.version;
      if (!version) continue;
      const names = name === '@angular/aria' ? [name, '@angular/cdk'] : [name];
      for (const target of names) {
        const known = minimums.get(target);
        if (!known || compare(version, known) > 0) minimums.set(target, version);
      }
    }
  }
  return minimums;
}

function outdatedPeers(
  tree: Tree,
  items: string[],
  installed: Record<string, string>,
  newPackages: Record<string, string>,
): OutdatedPeer[] {
  const outdated: OutdatedPeer[] = [];
  for (const [name, required] of requiredMinimums(items)) {
    const declared = installed[name] ?? newPackages[name];
    if (!declared) continue;
    // Si ya está instalado, manda la versión de node_modules (la que corre de verdad).
    const onDisk = installed[name] ? installedVersion(tree, name) : null;
    const version = onDisk ? parseRange(onDisk)?.version : null;
    const ok = version ? compare(version, required) >= 0 : canReach(declared, required);
    if (!ok) {
      outdated.push({
        name,
        current: onDisk ?? declared,
        source: onDisk ? 'installed' : installed[name] ? 'declared' : 'added',
        required: required.join('.'),
      });
    }
  }
  return outdated.sort((a, b) => a.name.localeCompare(b.name));
}

const SOURCE_TEXT: Record<OutdatedPeer['source'], (current: string) => string> = {
  installed: (current) => `${current} instalada`,
  declared: (current) => `"${current}" en package.json`,
  added: (current) => `"${current}", que se agrega ahora`,
};

/**
 * @angular/aria pide como peer la versión exacta de @angular/cdk (22.1.7 → cdk 22.1.7). Si el cdk
 * está instalado, aria va en esa versión (de `node_modules`, que el árbol del schematic lee del
 * disco); si está declarado pero sin instalar, con su mismo rango; si no hay cdk, con el rango de
 * `@angular/core`, igual que el cdk que se agrega junto con él (lo declare otro ítem o no).
 */
function ariaVersion(tree: Tree, installed: Record<string, string>, fallback: string): string {
  return knownVersion(tree, '@angular/cdk', installed['@angular/cdk']) ?? fallback;
}

/**
 * El rango de `@angular/core` del proyecto, para los paquetes de Angular que se agregan. Con una
 * versión de prueba (lleva «-», por ejemplo `^22.4.0-next.0`), la versión exacta: la de
 * `node_modules` si está instalado o, si no, la del rango sin `^` ni `~`. Con `^`, npm puede
 * elegir para aria y para el cdk dos `next` distintas, y aria `next.N` exige el cdk en su misma
 * versión exacta (ERESOLVE). Con una versión estable, el rango tal cual. Si no lleva números
 * (`catalog:`, `workspace:*`, `latest`), copiarlo no sirve para otro paquete: `^` y la instalada.
 */
function angularVersion(tree: Tree, installed: Record<string, string>): string | undefined {
  const range = installed['@angular/core'];
  if (range && !/\d/.test(range)) {
    const version = installedVersion(tree, '@angular/core');
    return version === null ? undefined : version.includes('-') ? version : `^${version}`;
  }
  if (!range?.includes('-') || /\s-\s/.test(range)) return range;
  return installedVersion(tree, '@angular/core') ?? range.replace(/^\s*[\^~]\s*/, '');
}

/** Nombres que se usan para lo mismo en otras librerías y que no se parecen al de Mimi. */
const KNOWN_AS: Readonly<Record<string, string>> = {
  'date-range-picker': 'date-range',
  drawer: 'sheet',
  modal: 'dialog',
};

/** El componente que se llama de otra forma o el más parecido (≤ 2 cambios, o empieza igual). */
function closest(name: string): string | null {
  const lower = name.toLowerCase();
  if (Object.hasOwn(KNOWN_AS, lower)) return KNOWN_AS[lower];
  let best: { name: string; distance: number } | null = null;
  for (const candidate of AVAILABLE) {
    const distance = candidate.startsWith(lower) ? 1 : editDistance(lower, candidate);
    if (distance <= 2 && (!best || distance < best.distance)) best = { name: candidate, distance };
  }
  return best?.name ?? null;
}

function editDistance(a: string, b: string): number {
  const row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let previous = row[0];
    row[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const current = row[j];
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, previous + (a[i - 1] === b[j - 1] ? 0 : 1));
      previous = current;
    }
  }
  return row[b.length];
}

// ── mimi.json ─────────────────────────────────────────────────────────────────────────

/**
 * Registra la versión de cada componente cuyos archivos quedaron iguales a la plantilla. Si
 * alguno se omitió por estar modificado, o el componente no se escribió (bloqueado), se conserva
 * lo que había (y uno que no se agregó no aparece).
 */
function updateMimiConfig(plan: Plan, report: FileReport): Rule {
  return (tree) => {
    const skipped = new Set(report.skipped);
    const blocked = new Set(report.blocked.map((b) => b.item));
    const components = { ...plan.config.components };
    const blocks = { ...plan.config.blocks };
    for (const item of plan.items) {
      const { type } = registry.items[item];
      if (type !== 'component' && type !== 'block') continue;
      if (blocked.has(item)) continue;
      if (itemFiles(item, plan.pages).some((file) => skipped.has(file))) continue;
      if (type === 'component') {
        components[item] = { version: registry.version };
        continue;
      }
      // Una página guarda dónde está y con qué nombre se generó.
      const page = plan.pages[item];
      blocks[item] = page
        ? { version: registry.version, path: page.dir, name: page.name }
        : { version: registry.version };
    }
    const next: MimiConfig = { ...plan.config, components };
    // Un tema que se dejó como estaba (tuyo sin base) conserva su versión.
    const respected = plan.implicit.filter((item) =>
      registry.items[item].files.some((file) => report.respected.includes(file)),
    );
    const themes = themeVersions(plan.config, plan.implicit, new Set([...blocked, ...respected]));
    if (themes) next.themes = themes;
    // La 0.1.0 escribía "vivid": desde la 0.8.0 no es un sinónimo; se corrige al reescribir.
    if (next.style === 'vivid') next.style = 'mimi';
    if (Object.keys(blocks).length > 0) {
      next.blocks = blocks;
      // Proyectos anteriores: la carpeta queda escrita la primera vez que se copia un Block
      // o se genera una página.
      const entries = Object.values(blocks);
      const aliases = { ...plan.config.aliases };
      if (!aliases.blocks && entries.some((entry) => !entry.path)) aliases.blocks = plan.blocksDir;
      if (!aliases.pages && entries.some((entry) => entry.path)) aliases.pages = plan.pagesDir;
      if (JSON.stringify(aliases) !== JSON.stringify(plan.config.aliases ?? {})) {
        next.aliases = aliases;
      }
    }
    writeText(
      tree,
      'mimi.json',
      `${JSON.stringify(withoutRemoved(next, plan.removed), null, 2)}\n`,
    );
  };
}

// ── CSS global ────────────────────────────────────────────────────────────────────────

/**
 * Agrega los `cssImports` de los ítems (p. ej. `@angular/cdk/overlay-prebuilt.css`, que pide la
 * guía del CDK) al CSS global de mimi.json, una sola vez. Van después del `@import` del tema (o
 * del de Tailwind): los `@import` tienen que ir antes que cualquier otra regla, y así quedan
 * junto a los de Mimi. Si no se encuentra el archivo, se explica cómo agregarlos a mano.
 */
function updateGlobalCss(plan: Plan, report: FileReport): Rule {
  return (tree, context) => {
    const imports = [
      ...new Set(keptItems(plan, report).flatMap((item) => registry.items[item].cssImports ?? [])),
    ];
    if (imports.length === 0) return;
    for (const cssPath of plan.stylesheets.length > 0 ? plan.stylesheets : [null]) {
      const css = cssPath ? readTextOrNull(tree, cssPath) : null;
      const missing = imports.filter((path) => !css || !hasDirective(css, '@import', path));
      if (missing.length === 0) continue;
      const lines = missing.map((path) => `@import "${path}";`);
      const updated = css === null ? null : insertAfterTheme(css, lines);
      if (!cssPath || updated === null) {
        context.logger.warn(
          `No se encontró el CSS global${cssPath ? ` (${cssPath})` : ''} con el @import de ` +
            `Tailwind. Agrega a mano, después del tema de Mimi:\n${lines.map((l) => `  ${l}`).join('\n')}`,
        );
        continue;
      }
      writeText(tree, cssPath, updated);
      context.logger.info(`Agregado a ${cssPath}:`);
      for (const line of lines) context.logger.info(`  ${line}`);
    }
  };
}

/**
 * Con `@import "tailwindcss" source(none)`, Tailwind no escanea la carpeta de los Blocks ni
 * la de las páginas, y la pantalla queda sin sus estilos. Si se copia un Block o se
 * genera una página, se agrega el `@source` de su carpeta (una vez).
 */
function addFolderSources(plan: Plan, report: FileReport): Rule {
  return (tree, context) => {
    const kept = keptItems(plan, report);
    const dirs: string[] = [];
    if (kept.some((item) => registry.items[item].type === 'block' && !plan.pages[item])) {
      dirs.push(plan.blocksDir);
    }
    const pages = Object.entries(plan.pages)
      .filter(([item]) => kept.includes(item))
      .map(([, page]) => page);
    for (const page of pages) {
      const dir = `${page.dir}/`.startsWith(`${plan.pagesDir}/`) ? plan.pagesDir : page.dir;
      if (!dirs.includes(dir)) dirs.push(dir);
    }
    if (dirs.length === 0) return;
    for (const cssPath of plan.stylesheets) {
      let css = readTextOrNull(tree, cssPath);
      if (css === null) continue;
      const lines: string[] = [];
      for (const dir of dirs) {
        const result = withFolderSource(
          css,
          cssPath,
          [plan.componentsDir, plan.blocksDir, plan.pagesDir],
          dir,
        );
        if (!result) continue;
        css = result.css;
        lines.push(result.line);
      }
      if (lines.length === 0) continue;
      writeText(tree, cssPath, css);
      context.logger.info(
        `Agregado a ${cssPath} (tu @import de Tailwind usa source(none), así que Tailwind solo ` +
          `escanea las carpetas que indicas):\n${lines.map((line) => `  ${line}`).join('\n')}`,
      );
    }
  };
}

// ── Mensaje final ─────────────────────────────────────────────────────────────────────

/**
 * Un componente que se actualizó y que usa un Block instalado (en `mimi.json → blocks`) que
 * no se actualizó en esta ejecución (porque el usuario lo modificó, o porque no se pidió). Solo
 * avisa: la pantalla es del usuario y puede necesitar cambios con la API nueva.
 */
function blocksUsingUpdated(
  plan: Plan,
  report: FileReport,
  itemOf: (file: string) => string,
): string[] {
  const updated = new Set(report.updated.map(({ file }) => itemOf(file)));
  // Uno que se revisó y ya es el de esta versión no necesita nada (con --all, casi todos).
  const upToDate = new Set([...report.unchanged, ...report.created, ...report.overwritten]);
  const messages: string[] = [];
  for (const block of Object.keys(plan.config.blocks ?? {}).sort()) {
    if (updated.has(block) || registry.items[block]?.type !== 'block') continue;
    if (
      plan.items.includes(block) &&
      itemFiles(block, plan.pages).every((file) => upToDate.has(file))
    )
      continue;
    const used = resolveItems(block).filter(
      (item) => updated.has(item) && registry.items[item].type === 'component',
    );
    if (used.length === 0) continue;
    const list = used.join(', ');
    messages.push(
      `Tu Block ${block} usa ${list}, que se actualizó a ${registry.version}; revisa el ` +
        'CHANGELOG por si tu pantalla necesita algún cambio.',
    );
  }
  return messages;
}

/** `pricing-01` → `Pricing01`: la clase de un Block copiado tal cual. */
const blockClassName = (item: string) =>
  item.replace(/(^|-)([a-z0-9])/g, (_, _dash, c: string) => c.toUpperCase());

function summary(plan: Plan, report: FileReport, options: UiOptions): Rule {
  return (tree, context) => {
    const log = context.logger;
    const path = (file: string) =>
      targetPathOf(file, plan.componentsDir, plan.blocksDir, plan.pages);

    if (report.created.length > 0) {
      log.info('Agregado:');
      for (const file of report.created) log.info(`  + ${path(file)}`);
    }
    if (report.overwritten.length > 0) {
      log.info('Reemplazado (--overwrite):');
      for (const file of report.overwritten) log.info(`  ~ ${path(file)}`);
      // Un Block es una pantalla del usuario: --overwrite la reemplaza entera.
      const screens = new Map<string, string>();
      for (const file of report.overwritten) {
        if (isPageFile(file)) {
          const item = pageItemOf(file);
          screens.set(item, `${plan.pages[item].dir}/`);
        } else if (isBlockFile(file)) {
          const item = file.split('/')[1];
          screens.set(item, `${plan.blocksDir}/${item}/`);
        }
      }
      for (const [block, dir] of screens) {
        log.warn(
          `--overwrite reemplazó tu pantalla ${block} (${dir}) por la de ` +
            `Mimi ${registry.version}. Si tenías cambios, recupéralos de git.`,
        );
      }
    }
    const itemOf = (file: string) =>
      [...plan.items, ...plan.implicit].find((item) =>
        itemFiles(item, plan.pages).includes(file),
      ) ?? file;
    for (const message of updatedMessages(report, itemOf, registry.version)) log.info(message);
    for (const message of blocksUsingUpdated(plan, report, itemOf)) log.warn(message);
    if (report.kept.length > 0) log.info(keptMessage(report, plan.componentsDir, registry.version));
    for (const file of report.skipped) {
      log.warn(
        `Omitido: ${path(file)} ya existe con otro contenido (usa --overwrite para reemplazarlo).`,
      );
    }
    for (const message of blockedMessages(
      report,
      plan.componentsDir,
      registry.version,
      plan.blocksDir,
      plan.pages,
    )) {
      log.warn(message);
    }
    const stale = staleCopyMessages(report, itemOf, registry.version);
    for (const message of stale) log.warn(message);
    if (options.partial && stale.length > 0) {
      log.warn(
        'Modo parcial (--partial): se aplicó lo posible y quedan piezas de versiones distintas. ' +
          'El proyecto puede no compilar hasta que adaptes lo que se quedó en su versión (los ' +
          'avisos de arriba). Sin --partial, la CLI no habría cambiado nada.',
      );
    }
    if (report.saved.length > 0) log.info(savedMessage(report));
    if (options.adapted) log.info(adaptedMessage(report.adapted.map(path), registry.version));
    for (const message of removedMessages(plan.removed)) log.warn(message);
    if (plan.unknown.length > 0) {
      log.warn(
        `En mimi.json hay ítems que Mimi ${registry.version} no tiene, y no se tocaron: ` +
          `${plan.unknown.join(', ')}.`,
      );
    }
    // Al actualizar, los nombres viejos en el CSS y las plantillas del usuario (solo avisa).
    // También en la carpeta de los componentes: lo que se actualizó ya lleva los nombres nuevos, y
    // una copia que no se pudo actualizar (la modificaste) es justo la que hay que revisar.
    if (report.updated.length > 0 || report.blocked.some((b) => b.installed)) {
      const renamed = renamedMessage(
        findRenamed(tree, [plan.componentsDir, plan.blocksDir, plan.pagesDir]),
      );
      if (renamed) log.warn(renamed);
    }
    // Una página nueva se enruta con la línea exacta; la CLI no edita app.routes.ts.
    // Una sección nueva va dentro de una página.
    const created = new Set(report.created);
    for (const item of plan.items) {
      if (registry.items[item].type !== 'block' || plan.legacyPages.includes(item)) continue;
      const page = plan.pages[item];
      if (page) {
        if (!created.has(routesKey(item))) continue;
        const { path: routes, appDir } = routesImportOf(tree, page);
        const routesFile = appDir ? `${appDir}/app.routes.ts` : null;
        log.info(
          `${item} es ahora tu página ${page.name} (${page.dir}/, clase ` +
            `${pageClassName(page.name)}). Para abrirla en /${page.name}, agrega esta línea a ` +
            (routesFile && tree.exists(routesFile)
              ? `las rutas de ${routesFile}:`
              : 'tus rutas (la ruta del import es relativa a tu app.routes.ts):'),
        );
        log.info(`  ${routeLine(page, routes)}`);
        continue;
      }
      if (!registry.items[item].files.some((file) => created.has(file))) continue;
      log.info(
        `${item} es una sección (una parte de una página): ponla en una de tus páginas con ` +
          `<mimi-${item} />, importando ${blockClassName(item)} de ${plan.blocksDir}/${item}.`,
      );
    }
    // Pantallas de la 0.4.0: siguen donde estaban. Una bloqueada ya tiene su aviso.
    const blockedItems = new Set(report.blocked.map((b) => b.item));
    for (const item of plan.legacyPages.filter((legacy) => !blockedItems.has(legacy))) {
      log.info(
        `${item} sigue en ${plan.blocksDir}/${item}/, donde lo instalaste con la 0.4.0, y se ` +
          `actualiza ahí. Los Blocks de pantalla se generan ahora como páginas ` +
          `(${plan.pagesDir}/${defaultPageName(item)}/, ${pageClassName(defaultPageName(item))}): ` +
          'para pasarlo, guarda tus cambios, borra esa carpeta y vuelve a ejecutar ' +
          `ng g mimi ${item}.`,
      );
    }
    const changed = hasFileChanges(report);
    const quiet = [report.skipped, report.blocked, report.adapted].every((l) => l.length === 0);
    if (!changed && quiet && !hasRemoved(plan.removed)) {
      log.info('Nada que hacer: los archivos ya están al día.');
    }

    const packages = Object.entries(plan.newPackages);
    if (packages.length > 0) {
      log.info('Dependencias que se instalan:');
      for (const [name, version] of packages) log.info(`  ${name}@${version}`);
    }
    if (plan.oldAngular) log.warn(angularMinimumMessage(plan.oldAngular));
    // Solo si se escribió algo que los usa: si todo quedó como estaba, no hay nada nuevo que decir.
    if (plan.outdated.length > 0 && (changed || packages.length > 0)) {
      const required = [...new Set(plan.outdated.map((peer) => peer.required))].join(', ');
      const lines = plan.outdated.map(
        (peer) => `  ${peer.name}: ${SOURCE_TEXT[peer.source](peer.current)}`,
      );
      log.warn(
        `Mimi necesita @angular/cdk y @angular/aria ${required} o posterior (las anteriores ` +
          `tienen errores conocidos con sus componentes) y tu proyecto tiene:\n${lines.join('\n')}\n` +
          `Actualízalos con:\n  ng update ${plan.updatable.join(' ')}`,
      );
    }
    if (plan.missingExclusion) {
      const { cssPath, line } = plan.missingExclusion;
      log.warn(
        `Tailwind escanea ${BASE_DIR}/ (las copias originales de Mimi) y genera CSS de clases que ` +
          `quizá ya no usas. Agrega a ${cssPath}, después de @import "tailwindcss":\n  ${line}`,
      );
    }
    if (changed) {
      log.info(
        `Guarda la carpeta ${BASE_DIR.split('/')[0]}/ en git: Mimi la usa para actualizar tus ` +
          'componentes sin perder tus cambios.',
      );
    }
    // Lo último, para que se vea: lo que no se pidió y quedó en una versión anterior.
    const behind = behindMessage(
      report,
      itemOf,
      componentsBehind(
        tree,
        readJson<MimiConfig>(tree, 'mimi.json'),
        plan.componentsDir,
        registry.version,
      ),
      registry.version,
    );
    if (behind) log.warn(behind);
  };
}
