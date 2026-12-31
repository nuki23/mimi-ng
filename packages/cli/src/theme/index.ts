import { type Rule, SchematicsException, type Tree, chain } from '@angular-devkit/schematics';
import { normalizePath } from '../init/paths';
import { registry, resolveItems } from '../registry';
import { exclusively } from '../utils/disk';
import { type MimiConfig, assertAliases, readJson } from '../utils/project';
import { readTextOrNull, writeText } from '../utils/text';
import {
  BASE_DIR,
  type FileReport,
  adaptedMessage,
  assertAdapted,
  assertNotOlder,
  blockedMessages,
  emptyReport,
  hasFileChanges,
  keptMessage,
  recordedVersions,
  savedMessage,
  updatedMessages,
  writeTemplates,
} from '../utils/write-files';
import { THEMES, THEME_ALIASES, type ThemeInfo, installedThemes, themeVersions } from './themes';

export interface ThemeOptions {
  name?: string;
  overwrite?: boolean;
  /** Tu copia ya está adaptada a esta versión: no se toca, y Mimi la sigue desde aquí. */
  adapted?: boolean;
}

/** Lo que se averigua antes de escribir nada. */
interface Plan {
  name: string;
  theme: ThemeInfo;
  config: MimiConfig;
  componentsDir: string;
  /** El ítem pedido (vacío con Mono y Simple, que vienen con el tema). */
  items: string[];
  /** El tema base y los otros temas ya agregados: solo se actualizan. */
  implicit: string[];
  /** El `app.config.ts` del proyecto, si se encuentra. */
  appConfig: string | null;
}

/**
 * `ng g mimi-theme nube`: copia ese tema junto a los demás archivos de tema y lo anota en
 * `mimi.json → themes`, para que `ng g mimi` lo actualice después. Todo o nada, como los
 * componentes (ver writeTemplates): lo que modificaste no se toca. No instala nada ni cambia
 * `app.config.ts`: dice la línea que falta y cómo agregar sus letras.
 */
export function theme(options: ThemeOptions): Rule {
  return (tree: Tree): Promise<Rule> =>
    exclusively(tree, (writable) => {
      const plan = inspect(tree, options);
      const report = emptyReport();
      return chain([
        writeTemplates({
          items: [...plan.items, ...plan.implicit],
          implicit: plan.implicit,
          roots: plan.items,
          componentsDir: plan.componentsDir,
          overwrite: options.overwrite ?? false,
          // Mono y Simple vienen con el tema base: nombrarlos es nombrarlo.
          adapted: options.adapted ? (plan.items.length > 0 ? plan.items : ['theme']) : [],
          recorded: recordedVersions(plan.config),
          version: registry.version,
          report,
          transactional: {
            command: `ng g mimi-theme ${plan.name}`,
            installed: Object.keys(plan.config.components ?? {}),
            hasPartial: false,
          },
        }),
        updateMimiConfig(plan, report),
        writable,
        summary(plan, report, options),
      ]);
    });
}

function inspect(tree: Tree, options: ThemeOptions): Plan {
  const config = readJson<MimiConfig>(tree, 'mimi.json');
  if (!config) {
    throw new SchematicsException(
      'Mimi no está configurado en este proyecto (falta mimi.json). Ejecuta primero:\n' +
        '  ng add @mimi-ng/cli',
    );
  }
  assertAliases(config);
  assertAdapted(options);
  assertNotOlder(tree, config, registry.version);

  const available = `Disponibles: ${Object.keys(THEMES).join(', ')}.`;
  const requested = (options.name ?? '').trim().toLowerCase();
  if (!requested) {
    throw new SchematicsException(
      `Indica qué tema agregar, por ejemplo: ng g mimi-theme nube\n${available}`,
    );
  }
  if (requested === 'mimi') {
    throw new SchematicsException(
      'Mimi es el tema de siempre: ya lo tienes, sin agregar nada. Si pusiste otro, quita ' +
        `provideMimiTheme(…) de tu app.config.ts para volver a él.\n${available}`,
    );
  }
  const name = Object.hasOwn(THEME_ALIASES, requested) ? THEME_ALIASES[requested] : requested;
  if (!Object.hasOwn(THEMES, name)) {
    throw new SchematicsException(`"${requested}" no es un tema de Mimi.\n${available}`);
  }

  const chosen = THEMES[name];
  const componentsDir = normalizePath(config.aliases?.components ?? 'src/app/components/ui');
  const items = chosen.item ? [chosen.item] : [];
  const implicit = [
    ...resolveItems('theme'),
    ...installedThemes(tree, config, componentsDir),
  ].filter((item) => !items.includes(item));
  return {
    name,
    theme: chosen,
    config,
    componentsDir,
    items,
    implicit,
    appConfig: findAppConfig(tree, componentsDir),
  };
}

/** El `app.config.ts` más cercano subiendo desde la carpeta de los componentes. Solo se lee. */
function findAppConfig(tree: Tree, componentsDir: string): string | null {
  const parts = componentsDir.split('/');
  while (parts.length > 0) {
    const path = [...parts, 'app.config.ts'].join('/');
    if (tree.exists(path)) return path;
    parts.pop();
  }
  return null;
}

function updateMimiConfig(plan: Plan, report: FileReport): Rule {
  return (tree) => {
    const stale = new Set(report.blocked.map((b) => b.item));
    const items = [...plan.items, ...plan.implicit];
    const yours = new Set([...report.skipped, ...report.respected]);
    for (const item of items) {
      if (registry.items[item].files.some((file) => yours.has(file))) stale.add(item);
    }
    const themes = themeVersions(plan.config, items, stale);
    if (!themes) return;
    writeText(tree, 'mimi.json', `${JSON.stringify({ ...plan.config, themes }, null, 2)}\n`);
  };
}

// ── Mensaje final ─────────────────────────────────────────────────────────────────────

function summary(plan: Plan, report: FileReport, options: ThemeOptions): Rule {
  return (tree, context) => {
    const log = context.logger;
    const { label, item } = plan.theme;
    const path = (file: string) => `${plan.componentsDir}/${file}`;

    if (!item) {
      log.info(`${label} ya viene con los archivos de tema de Mimi: no hay nada que copiar.`);
    }
    if (report.created.length > 0) {
      log.info('Agregado:');
      for (const file of report.created) log.info(`  + ${path(file)}`);
    }
    if (report.overwritten.length > 0) {
      log.info('Reemplazado (--overwrite):');
      for (const file of report.overwritten) log.info(`  ~ ${path(file)}`);
    }
    const itemOf = (file: string) =>
      [...plan.items, ...plan.implicit].find((i) => registry.items[i].files.includes(file)) ?? file;
    for (const message of updatedMessages(report, itemOf, registry.version)) log.info(message);
    if (report.kept.length > 0) log.info(keptMessage(report, plan.componentsDir, registry.version));
    for (const file of report.skipped) {
      log.warn(
        `Omitido: ${path(file)} ya existe con otro contenido (usa --overwrite para reemplazarlo).`,
      );
    }
    for (const message of blockedMessages(report, plan.componentsDir, registry.version)) {
      log.warn(message);
    }
    if (report.saved.length > 0) log.info(savedMessage(report));
    if (options.adapted) log.info(adaptedMessage(report.adapted.map(path), registry.version));
    // Si el tema no se agregó, no hay línea que poner.
    if (item && report.blocked.some((b) => b.item === item && !b.installed)) return;
    if (
      item &&
      !hasFileChanges(report) &&
      [report.skipped, report.blocked, report.kept, report.adapted].every((l) => l.length === 0)
    ) {
      log.info(`Nada que hacer: ${label} ya está al día.`);
    }

    outdatedComponents(plan).forEach((message) => log.warn(message));
    log.info('');
    for (const line of howToUse(plan, tree)) log.info(line);
    for (const line of howToAddFonts(plan)) log.info(line);
    if (hasFileChanges(report)) {
      log.info('');
      log.info(
        `Guarda la carpeta ${BASE_DIR.split('/')[0]}/ en git: Mimi la usa para actualizar tus ` +
          'archivos sin perder tus cambios.',
      );
    }
  };
}

/** Un componente de otra versión puede no leer aún todas las variables del tema. */
function outdatedComponents(plan: Plan): string[] {
  const old = Object.entries(plan.config.components ?? {})
    .filter(([name, entry]) => registry.items[name] && entry?.version !== registry.version)
    .map(([name]) => name)
    .sort();
  if (old.length === 0) return [];
  return [
    `Tienes componentes de una versión anterior a la ${registry.version}: con ${plan.theme.label} ` +
      `pueden verse a medias. Actualízalos con:\n  ng g mimi ${old.join(' ')}`,
  ];
}

/** El código sin sus comentarios: un `// provideMimiTheme(…)` no es un tema puesto. */
const codeOf = (source: string) =>
  source.replace(
    /'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"|`(?:\\[\s\S]|[^`\\])*`|\/\/[^\n]*|\/\*[\s\S]*?\*\//g,
    (part) => (part.startsWith('/') ? ' ' : part),
  );

/** Las líneas de `app.config.ts`, según lo que ya tenga. La CLI no lo edita. */
function howToUse(plan: Plan, tree: Tree): string[] {
  const { label, preset, from } = plan.theme;
  const file = plan.appConfig ?? 'app.config.ts';
  const source = plan.appConfig ? codeOf(readTextOrNull(tree, plan.appConfig) ?? '') : '';
  // `MIMI_THEME_NEUTRAL` es el nombre anterior de Mono: el mismo tema.
  const names = preset === 'MIMI_THEME_MONO' ? `(?:${preset}|MIMI_THEME_NEUTRAL)` : preset;
  if (new RegExp(`provideMimiTheme\\(\\s*${names}\\b`).test(source)) {
    return [`${label} ya está puesto en ${file}.`];
  }
  const provider = `import { provideMimiTheme } from '@/components/ui/theme';`;
  const own =
    from === '@/components/ui/theme'
      ? [`import { ${preset}, provideMimiTheme } from '${from}';`]
      : [provider, `import { ${preset} } from '${from}';`];
  const call = `provideMimiTheme(${preset}),`;
  return source.includes('provideMimiTheme(')
    ? [
        `Para usar ${label}, cambia tu provideMimiTheme(…) en ${file} por:`,
        ...own.map((line) => `  ${line}`),
        `  ${call}`,
      ]
    : [
        `Para usar ${label}, agrega a ${file}:`,
        ...own.map((line) => `  ${line}`),
        `y en providers:`,
        `  ${call}`,
      ];
}

function howToAddFonts(plan: Plan): string[] {
  const { fonts } = plan.theme;
  if (fonts.length === 0) return [];
  const names = fonts.map((font) => font.family);
  const list = names.length === 1 ? names[0] : `${names.slice(0, -1).join(', ')} y ${names.at(-1)}`;
  const css = plan.config.tailwind?.css ?? 'tu CSS global';
  const [one, it] = fonts.length === 1 ? ['Su letra', 'la'] : ['Sus letras', 'las'];
  return [
    '',
    `${one}: ${list}. Mimi no ${it} instala; sin ${fonts.length === 1 ? 'ella' : 'ellas'} se ve la ` +
      `de tu sistema. Una forma de agregar${it}: instala ` +
      `${fonts.map((font) => font.package).join(' ')} e importa, al principio de ${css}:`,
    ...fonts.flatMap((font) =>
      font.weights.map((weight) => `  @import "${font.package}/${weight}.css";`),
    ),
  ];
}
