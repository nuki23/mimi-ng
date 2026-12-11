import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SchematicTestRunner, type UnitTestTree } from '@angular-devkit/schematics/testing';

/**
 * Ayudantes de las pruebas de schematics (no se compilan ni se publican). Corren contra dist/,
 * que es lo que se publica: `pnpm test:cli` compila antes.
 */

const here = dirname(fileURLToPath(import.meta.url));
export const COLLECTION = join(here, '..', '..', 'dist', 'collection.json');
export const UI_CORE_LIB = join(here, '..', '..', '..', 'ui-core', 'src', 'lib');

export interface Harness {
  runner: SchematicTestRunner;
  logs: { level: string; message: string }[];
  run(name: string, options?: Record<string, unknown>, tree?: UnitTestTree): Promise<UnitTestTree>;
  warnings(): string[];
}

/** `collection`: otra copia compilada (por ejemplo, la del Block de prueba, test-block.ts). */
export function harness(collection: string = COLLECTION): Harness {
  const runner = new SchematicTestRunner('@mimi-ng/cli', collection);
  const logs: Harness['logs'] = [];
  runner.logger.subscribe((entry) => logs.push({ level: entry.level, message: entry.message }));
  return {
    runner,
    logs,
    run: (name, options = {}, tree) => runner.runSchematic(name, options, tree),
    warnings: () => logs.filter((l) => l.level === 'warn').map((l) => l.message),
  };
}

/** Workspace de Angular en memoria con aplicaciones que usan Tailwind 4 (style: 'tailwind'). */
export async function createWorkspace(
  runner: SchematicTestRunner,
  apps: string[] = ['app'],
): Promise<UnitTestTree> {
  let tree = await runner.runExternalSchematic('@schematics/angular', 'workspace', {
    name: 'workspace',
    newProjectRoot: 'projects',
    version: '22.0.0',
  });
  for (const name of apps) {
    tree = await runner.runExternalSchematic(
      '@schematics/angular',
      'application',
      { name, style: 'tailwind', skipTests: true },
      tree,
    );
  }
  return tree;
}

/**
 * Tiempo máximo de la **primera** prueba asíncrona de cada archivo que crea un workspace
 * (`init`, `ui`, `blocks`, `pages` y `renamed`; decidido por el usuario el 14/11/2026, M.12). Es
 * la primera que crea un workspace y corre un schematic en su worker: dentro de `pnpm test`
 * completo pasó de los 5 s de Vitest, aunque sola tarda 1–3 s. El resto sigue con 5 s.
 *
 * La causa (M.32, 09/12/2026): el arranque en frío del worker. La primera vez se cargan
 * `@angular-devkit/schematics/testing` (unos 350 ms en reposo) y el schematic `application` de
 * `@schematics/angular` (unos 220 ms la primera vez, 27 ms después); con el disco y la memoria
 * ocupados (servidor de e2e y Playwright a la vez) esa carga se multiplica. La carga de CPU sola no
 * lo reproduce (223 de 223 con 60 hilos ocupados). `init.spec.ts` era el único archivo sin este
 * límite: `cold-start.spec.ts` comprueba que ninguno lo pierda.
 */
export const COLD_START_TIMEOUT = 20_000;

export const snapshot = (tree: UnitTestTree) =>
  Object.fromEntries(tree.files.map((file) => [file, tree.readContent(file)]));

export const json = (tree: UnitTestTree, path: string) => JSON.parse(tree.readContent(path));

export const nodeTasks = (runner: SchematicTestRunner) =>
  runner.tasks.filter((task) => task.name === 'node-package').length;
