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
  type ProjectDefinition,
  type WorkspaceDefinition,
  addDependency,
  readWorkspace,
} from '@schematics/angular/utility';
import { JSONFile } from '@schematics/angular/utility/json-file';
import { registry, resolveItems } from '../registry';
import { exclusively } from '../utils/disk';
import {
  MIMI_COLLECTION,
  type MimiConfig,
  type PackageJson,
  allDependencies,
  assertAliases,
  defaultBlocksDir,
  defaultPagesDir,
  majorOf,
  readJson,
} from '../utils/project';
import {
  mimiSourceNotLine,
  missingMimiExclusion,
  tailwindSupportsSourceNot,
} from '../utils/tailwind';
import { readTextOrNull, writeText } from '../utils/text';
import {
  MIN_ANGULAR_TEXT,
  angularBelowMinimum,
  angularMinimumMessage,
  knownVersion,
} from '../utils/versions';
import { stylesOf } from '../utils/workspace';
import {
  BASE_DIR,
  type FileReport,
  assertNotOlder,
  behindMessage,
  blockedMessages,
  componentsBehind,
  emptyReport,
  hasFileChanges,
  keptMessage,
  recordedVersions,
  savedMessage,
  updatedMessages,
  writeTemplates,
} from '../utils/write-files';
import { findTailwindImport, hasDirective, insertAfterTailwind } from './css';
import { INIT_ITEMS } from './items';
import { dirnameOf, invalidAliasReason, normalizePath, relativePath } from './paths';
import { aliasTargets, sameAlias } from './tsconfig';

export interface InitOptions {
  project?: string;
  icons?: boolean;
  overwrite?: boolean;
}

/** Alias que usan todos los componentes. Lo configurable es la carpeta a la que apunta. */
export const ALIAS = '@/components/ui/*';
/** Paquetes que instala init (versiones del registro). */
const INIT_PACKAGES = ['clsx', 'tailwind-merge', 'class-variance-authority'];
const ICONS_PACKAGE = '@lucide/angular';
/** Colección por defecto de la CLI de Angular (ng g component, service…). */
const DEFAULT_COLLECTION = '@schematics/angular';
const MIN_TAILWIND = 4;
/** Cómo termina un mensaje que pide arreglar algo antes de instalar. */
const AGAIN = `vuelve a ejecutar ng add ${MIMI_COLLECTION}`;

/** Lo que init averigua antes de escribir nada. */
interface Plan {
  projectName: string;
  cssPath: string;
  sourceNone: boolean;
  /** Tailwind entiende `@source not` (4.1+). */
  sourceNot: boolean;
  componentsDir: string;
  /** Carpeta de los Blocks (la de mimi.json o la de por defecto). */
  blocksDir: string;
  /** Carpeta de las páginas (la de mimi.json o la de por defecto). */
  pagesDir: string;
  /** Los tsconfig que tienen que conocer el alias: el de la raíz, el del build y el de las pruebas. */
  tsConfigs: string[];
  mimiConfig: MimiConfig | null;
  /** Otra aplicación del workspace que ya usa esta carpeta de componentes (su CSS global). */
  sharedWith: string | null;
  /** Dependencias que el proyecto ya tiene. */
  installed: Record<string, string>;
  /** Los tsconfig donde se escribió el alias. */
  aliasIn: string[];
  /** Alguna regla cambió algo (CSS, tsconfig, angular.json, mimi.json o package.json). */
  changed: boolean;
}

/**
 * `ng g @mimi-ng/cli:init` (también lo ejecuta `ng add @mimi-ng/cli`).
 *
 * Primero verifica todo (Angular 22.3+, Tailwind 4 y su `@import`) sin tocar nada; si algo falla,
 * lanza un error claro y el proyecto queda como estaba. Después copia el tema y las utilidades,
 * importa el tema en el CSS global, agrega el alias al tsconfig, las dependencias y `mimi.json`.
 * Es idempotente: ejecutarlo dos veces no duplica nada.
 */
export function init(options: InitOptions): Rule {
  return (tree: Tree, context: SchematicContext): Promise<Rule> =>
    exclusively(tree, async (writable) => {
      const plan = await inspect(tree, options);
      // Antes de escribir: con varias aplicaciones hay una sola configuración de Mimi.
      if (plan.sharedWith) context.logger.warn(sharedMessage(plan));
      const report = emptyReport();
      return chain([
        writeTemplates({
          items: INIT_ITEMS.flatMap((item) => resolveItems(item)),
          componentsDir: plan.componentsDir,
          overwrite: options.overwrite ?? false,
          recorded: recordedVersions(plan.mimiConfig),
          version: registry.version,
          report,
        }),
        updateGlobalCss(plan),
        updateTsConfigs(plan),
        registerCollection(plan),
        writeMimiConfig(plan),
        ...dependencies(plan, options.icons ?? false),
        writable,
        nextSteps(plan, report, options.icons ?? false),
      ]);
    });
}

const sharedMessage = (plan: Plan) =>
  `Este workspace ya tiene Mimi en otra aplicación (${plan.sharedWith}), y mimi.json es uno solo: ` +
  `"${plan.projectName}" va a usar los mismos componentes, los de ${plan.componentsDir}/, y no una ` +
  'copia propia. Lo que agregues con ng g mimi sirve para las dos, y las páginas se generan en ' +
  `${plan.pagesDir}/. Si no es lo que quieres, deshazlo con git.`;

// ── Verificaciones (sin escribir) ─────────────────────────────────────────────────────

async function inspect(tree: Tree, options: InitOptions): Promise<Plan> {
  const packageJson = readJson<PackageJson>(tree, 'package.json');
  if (!packageJson) {
    throw new SchematicsException(
      'No se encontró package.json. Ejecuta init en la raíz del workspace.',
    );
  }
  const deps = allDependencies(packageJson);

  // La versión instalada manda sobre lo declarado: con `catalog:` o `workspace:`, es la única.
  const core = knownVersion(tree, '@angular/core', deps['@angular/core']);
  if (core === null) {
    throw new SchematicsException(
      deps['@angular/core']
        ? `package.json declara @angular/core como "${deps['@angular/core']}" y no está en ` +
            'node_modules, así que no se sabe qué versión es. Instala las dependencias del ' +
            `proyecto y ${AGAIN}. Mimi necesita Angular ${MIN_ANGULAR_TEXT} o superior.`
        : `No se pudo leer la versión de @angular/core en package.json. Mimi necesita Angular ${MIN_ANGULAR_TEXT} o superior.`,
    );
  }
  const oldAngular = angularBelowMinimum(tree, core);
  if (oldAngular) throw new SchematicsException(angularMinimumMessage(oldAngular));

  const tailwindVersion = knownVersion(tree, 'tailwindcss', deps['tailwindcss']);
  if (tailwindVersion === null && deps['tailwindcss']) {
    throw new SchematicsException(
      `package.json declara tailwindcss como "${deps['tailwindcss']}" y no está en node_modules, ` +
        `así que no se sabe qué versión es. Instala las dependencias del proyecto y ${AGAIN}. ` +
        `Mimi necesita Tailwind CSS ${MIN_TAILWIND}.`,
    );
  }
  const tailwind = majorOf(tailwindVersion);
  if (tailwind === null || tailwind < MIN_TAILWIND) {
    throw new SchematicsException(
      `Mimi necesita Tailwind CSS ${MIN_TAILWIND}, y ${
        tailwind === null ? 'no está instalado' : `este proyecto usa Tailwind ${tailwind}`
      }. Agrégalo con "ng add tailwindcss" o sigue la guía de Tailwind para Angular ` +
        `(https://tailwindcss.com/docs/installation/framework-guides/angular). Después ${AGAIN}.`,
    );
  }

  const workspace = await readWorkspace(tree);
  const { name, project } = selectProject(workspace, options.project);
  const build = project.targets.get('build');
  const styles = stylesOf(build?.options?.['styles']);

  const cssFiles = styles.filter((path) => path.endsWith('.css') && tree.exists(path));
  const withTailwind = cssFiles.find((path) =>
    findTailwindImport(readTextOrNull(tree, path) ?? ''),
  );
  if (!withTailwind) {
    const sass = styles.filter((path) => /\.(scss|sass|less)$/.test(path));
    const unreadable = cssFiles.filter((path) => readTextOrNull(tree, path) === null);
    throw new SchematicsException(
      unreadable.length > 0
        ? `${unreadable.join(', ')} no está en UTF-8, y Mimi no puede leerlo. Guárdalo en UTF-8 y ${AGAIN}.`
        : cssFiles.length === 0 && sass.length > 0
          ? `El estilo global de "${name}" es ${sass.join(', ')}, y Tailwind CSS 4 no funciona con ` +
            'Sass ni con Less. Déjalo como está y agrega antes, en angular.json (build → options → ' +
            `styles), un CSS aparte (por ejemplo src/tailwind.css) con @import "tailwindcss"; y ${AGAIN}.`
          : cssFiles.length === 0
            ? `El proyecto "${name}" no tiene un CSS global en angular.json (build → options → styles). ` +
              `Agrega uno (por ejemplo src/styles.css) con @import "tailwindcss"; y ${AGAIN}.`
            : `Falta @import "tailwindcss"; en el CSS global (${cssFiles.join(', ')}). ` +
              `Agrégalo al principio del archivo y ${AGAIN}.`,
    );
  }

  const sourceRoot = normalizePath(project.sourceRoot ?? `${project.root}/src`);
  const mimiConfig = readJson<MimiConfig>(tree, 'mimi.json');
  if (mimiConfig) assertAliases(mimiConfig);
  assertNotOlder(tree, mimiConfig, registry.version);
  const componentsDir = normalizePath(
    mimiConfig?.aliases?.components ?? `${sourceRoot}/app/components/ui`,
  );
  const badPath = invalidAliasReason(componentsDir);
  if (badPath) {
    throw new SchematicsException(
      `La carpeta de "${name}" en angular.json (sourceRoot) ${badPath}: ${JSON.stringify(sourceRoot)}. ` +
        'No se cambió nada.',
    );
  }
  const mainCss = mimiConfig?.tailwind?.css;

  return {
    projectName: name,
    cssPath: withTailwind,
    sourceNone: findTailwindImport(tree.readText(withTailwind))!.sourceNone,
    sourceNot: tailwindSupportsSourceNot(tree, deps['tailwindcss']),
    componentsDir,
    blocksDir: normalizePath(mimiConfig?.aliases?.blocks ?? defaultBlocksDir(componentsDir)),
    pagesDir: normalizePath(mimiConfig?.aliases?.pages ?? defaultPagesDir(componentsDir)),
    tsConfigs: tsConfigsOf(tree, project),
    mimiConfig,
    sharedWith:
      mainCss && !styles.includes(normalizePath(mainCss)) && tree.exists(mainCss) ? mainCss : null,
    installed: deps,
    aliasIn: [],
    changed: false,
  };
}

/** Los tsconfig que compilan código que importa componentes: editor, build y pruebas. */
function tsConfigsOf(tree: Tree, project: ProjectDefinition): string[] {
  const configured = ['build', 'test']
    .map((target) => project.targets.get(target)?.options?.['tsConfig'])
    .filter((path): path is string => typeof path === 'string')
    .map(normalizePath);
  const spec = normalizePath(`${project.root}/tsconfig.spec.json`);
  return [...new Set(['tsconfig.json', ...configured, spec])].filter((path) => tree.exists(path));
}

function selectProject(
  workspace: WorkspaceDefinition,
  requested: string | undefined,
): { name: string; project: ProjectDefinition } {
  if (requested) {
    const project = workspace.projects.get(requested);
    if (!project) {
      throw new SchematicsException(`El proyecto "${requested}" no existe en angular.json.`);
    }
    return { name: requested, project };
  }
  const apps = [...workspace.projects].filter(
    ([, project]) => project.extensions['projectType'] === 'application',
  );
  if (apps.length === 1) return { name: apps[0][0], project: apps[0][1] };
  if (apps.length === 0) {
    throw new SchematicsException('No hay ninguna aplicación en angular.json.');
  }
  throw new SchematicsException(
    `Hay varias aplicaciones (${apps.map(([n]) => n).join(', ')}). ` +
      'Elige una con --project, por ejemplo: ng add @mimi-ng/cli --project=' +
      apps[0][0],
  );
}

// ── CSS global ────────────────────────────────────────────────────────────────────────

function updateGlobalCss(plan: Plan): Rule {
  return (tree, context) => {
    const cssDir = dirnameOf(plan.cssPath);
    const themePath = `${relativePath(cssDir, plan.componentsDir)}/theme/theme-base.css`;
    const sourcePath = relativePath(cssDir, plan.componentsDir);
    let css = tree.readText(plan.cssPath);
    const lines: string[] = [];

    if (!hasDirective(css, '@import', themePath)) lines.push(`@import "${themePath}";`);
    // Una segunda aplicación necesita también lo que ya pidieron los componentes que comparte.
    for (const name of plan.sharedWith ? Object.keys(plan.mimiConfig?.components ?? {}) : []) {
      if (!Object.hasOwn(registry.items, name)) continue;
      for (const path of resolveItems(name).flatMap((i) => registry.items[i].cssImports ?? [])) {
        const line = `@import "${path}";`;
        if (!hasDirective(css, '@import', path) && !lines.includes(line)) lines.push(line);
      }
    }
    if (plan.sourceNone && !hasDirective(css, '@source', sourcePath)) {
      lines.push(`@source "${sourcePath}";`);
      context.logger.warn(
        `El @import de Tailwind en ${plan.cssPath} usa source(none): Tailwind no escanea nada por su ` +
          `cuenta. Se agregó @source "${sourcePath}"; para que genere las clases de los componentes.`,
      );
    }
    // Y la carpeta de los Blocks (sin él, un Block queda sin estilos). Tailwind no se queja
    // si la carpeta todavía no existe.
    const blocksSourcePath = relativePath(cssDir, plan.blocksDir);
    if (plan.sourceNone && !hasDirective(css, '@source', blocksSourcePath)) {
      lines.push(`@source "${blocksSourcePath}";`);
    }
    // Y la de las páginas (los Blocks de tipo página).
    const pagesSourcePath = relativePath(cssDir, plan.pagesDir);
    if (plan.sourceNone && !hasDirective(css, '@source', pagesSourcePath)) {
      lines.push(`@source "${pagesSourcePath}";`);
    }
    // Sin source(none), Tailwind escanea todo el workspace salvo lo que ignora git, y .mimi/ va
    // en git: las clases de las copias originales acabarían en el CSS aunque el usuario ya las
    // haya cambiado o quitado en sus componentes.
    // Con Tailwind 4.0 (no entiende `@source not`) no se escribe: solo se avisa.
    if (missingMimiExclusion(css, plan.cssPath)) {
      const line = mimiSourceNotLine(plan.cssPath);
      if (plan.sourceNot) lines.push(line);
      else
        context.logger.warn(
          `Tailwind 4.0 escanea ${BASE_DIR}/ y genera CSS de más. Con Tailwind 4.1 o superior, ` +
            `agrega ${line} en ${plan.cssPath} (init lo hace si lo vuelves a ejecutar).`,
        );
    }
    if (lines.length === 0) return;
    css = insertAfterTailwind(css, lines);
    writeText(tree, plan.cssPath, css);
    plan.changed = true;
  };
}

// ── tsconfig ──────────────────────────────────────────────────────────────────────────

/**
 * El alias va donde lo lee cada tsconfig que compila código con componentes (ver `aliasTargets`).
 * JSONFile conserva los comentarios (el tsconfig de Angular es JSONC).
 */
function updateTsConfigs(plan: Plan): Rule {
  return (tree, context) => {
    const targets = aliasTargets(tree, ALIAS, plan.componentsDir, plan.tsConfigs);
    if (targets.length === 0) {
      context.logger.warn(`No se encontró tsconfig.json: agrega el alias ${ALIAS} a mano.`);
    }
    for (const { file, value, current } of targets) {
      if (current === undefined) {
        new JSONFile(tree, file).modify(['compilerOptions', 'paths', ALIAS], [value]);
        plan.changed = true;
        plan.aliasIn.push(file);
      } else if (!sameAlias(current, value)) {
        context.logger.warn(
          `${file} ya tiene el alias ${ALIAS} con otro valor (${JSON.stringify(current)}); no se ` +
            `cambió. Mimi espera ["${value}"].`,
        );
      }
    }
  };
}

// ── schematicCollections ─────────────────────────────────────────────────

/**
 * Registra la colección para que funcione `ng g mimi button`. `cli.schematicCollections`
 * reemplaza al valor por defecto de la CLI de Angular, así que si no existe se crea con
 * `@schematics/angular` primero (si no, el usuario perdería `ng g component`). Si ya existe,
 * Mimi se agrega al final sin quitar nada. El de un proyecto gana al del workspace, así que si
 * el proyecto tiene el suyo, también va ahí.
 */
function registerCollection(plan: Plan): Rule {
  return (tree) => {
    if (!tree.exists('angular.json')) return;
    const file = new JSONFile(tree, 'angular.json');
    const add = (path: (string | number)[], createIfMissing: boolean) => {
      const current = file.get(path);
      if (current === undefined) {
        if (!createIfMissing) return;
        file.modify(path, [DEFAULT_COLLECTION, MIMI_COLLECTION]);
        plan.changed = true;
      } else if (Array.isArray(current) && !current.includes(MIMI_COLLECTION)) {
        file.modify(path, [...(current as string[]), MIMI_COLLECTION]);
        plan.changed = true;
      }
    };
    add(['cli', 'schematicCollections'], true);
    add(['projects', plan.projectName, 'cli', 'schematicCollections'], false);
  };
}

// ── mimi.json ─────────────────────────────────────────────────────────────────────────

function writeMimiConfig(plan: Plan): Rule {
  return (tree) => {
    if (plan.mimiConfig) return;
    const config: MimiConfig = {
      style: 'mimi',
      tailwind: { css: plan.cssPath },
      aliases: {
        components: plan.componentsDir,
        utils: `${plan.componentsDir}/utils`,
        // Desde la 0.4.0. Los proyectos anteriores lo reciben con el primer Block.
        blocks: plan.blocksDir,
        // Desde que hay páginas. Los proyectos anteriores lo reciben con la primera página.
        pages: plan.pagesDir,
      },
      components: {},
    };
    tree.create('mimi.json', `${JSON.stringify(config, null, 2)}\n`);
    plan.changed = true;
  };
}

// ── Dependencias ──────────────────────────────────────────────────────────────────────

/** Versión de un paquete según el registro (la de ui-core). */
function registryVersion(name: string): string {
  for (const item of Object.values(registry.items)) {
    const version = item.dependencies?.[name];
    if (version) return version;
  }
  const suggested = registry.suggestedDependencies?.[name];
  if (suggested) return suggested;
  throw new SchematicsException(`El registro de Mimi no tiene versión para ${name}.`);
}

/**
 * Agrega las dependencias (si ya están, se dejan como estén) y agenda la instalación.
 * `ng add` / `ng g` la ejecutan con el gestor de paquetes que detecta la CLI de Angular
 * por el lockfile del proyecto.
 */
function dependencies(plan: Plan, icons: boolean): Rule[] {
  const names = (icons ? [...INIT_PACKAGES, ICONS_PACKAGE] : INIT_PACKAGES).filter(
    (name) => !plan.installed[name],
  );
  if (names.length > 0) plan.changed = true;
  return names.map((name) =>
    addDependency(name, registryVersion(name), {
      type: DependencyType.Default,
      existing: ExistingBehavior.Skip,
      install: InstallBehavior.Auto,
    }),
  );
}

// ── Mensaje final ─────────────────────────────────────────────────────────────────────

function nextSteps(plan: Plan, report: FileReport, icons: boolean): Rule {
  return (tree, context) => {
    for (const file of report.skipped) {
      context.logger.warn(
        `Omitido: ${plan.componentsDir}/${file} ya existe con otro contenido ` +
          '(usa --overwrite para reemplazarlo).',
      );
    }
    for (const file of report.overwritten) {
      context.logger.info(`Reemplazado: ${plan.componentsDir}/${file}`);
    }
    if (report.saved.length > 0) {
      context.logger.info(savedMessage(report));
    }
    const itemOf = (file: string) =>
      INIT_ITEMS.find((item) => registry.items[item].files.includes(file)) ?? file;
    for (const message of updatedMessages(report, itemOf, registry.version)) {
      context.logger.info(message);
    }
    if (report.kept.length > 0) {
      context.logger.info(keptMessage(report, plan.componentsDir, registry.version));
    }
    for (const message of blockedMessages(report, plan.componentsDir, registry.version)) {
      context.logger.warn(message);
    }
    const behind = behindMessage(
      report,
      itemOf,
      componentsBehind(tree, plan.mimiConfig, plan.componentsDir, registry.version),
      registry.version,
    );
    if (behind) context.logger.warn(behind);
    if (!plan.changed && !hasFileChanges(report)) {
      context.logger.info('Mimi ya estaba configurado; no hubo cambios.');
      return;
    }
    context.logger.info('');
    context.logger.info(`Mimi quedó configurado en "${plan.projectName}":`);
    context.logger.info(`  · Tema y utilidades en ${plan.componentsDir}`);
    context.logger.info(`  · Tema importado en ${plan.cssPath}`);
    context.logger.info(
      `  · Alias ${ALIAS} en ${plan.aliasIn.length > 0 ? plan.aliasIn.join(' y ') : 'el tsconfig'}`,
    );
    context.logger.info(`  · Configuración en mimi.json y copias originales en ${BASE_DIR}/`);
    context.logger.info(`  · ${MIMI_COLLECTION} en schematicCollections de angular.json`);
    if (icons) context.logger.info(`  · ${ICONS_PACKAGE} para tus íconos`);
    context.logger.info('');
    context.logger.info('Agrega tu primer componente:');
    context.logger.info('  ng g mimi button');
    context.logger.info('');
    context.logger.info(`Y úsalo: import { MimiButton } from '@/components/ui/button';`);
    context.logger.info(
      'Guarda la carpeta .mimi/ en git: Mimi la usa para actualizar tus componentes sin perder tus cambios.',
    );
  };
}
