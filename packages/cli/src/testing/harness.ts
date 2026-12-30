import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SchematicTestRunner, UnitTestTree } from '@angular-devkit/schematics/testing';
import { beforeAll } from 'vitest';
import { COLD_START_TIMEOUT } from './timeouts';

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

const workspaces = new Map<string, Promise<UnitTestTree>>();

/**
 * Workspace de Angular en memoria con aplicaciones que usan Tailwind 4 (style: 'tailwind'). Se crea
 * una vez por archivo de pruebas y cada prueba recibe una copia: lo que cambia en la suya no lo ven
 * las demás (F 8.5).
 */
export async function createWorkspace(
  runner: SchematicTestRunner,
  apps: string[] = ['app'],
): Promise<UnitTestTree> {
  const key = apps.join(' ');
  if (!workspaces.has(key)) workspaces.set(key, generateWorkspace(runner, apps));
  return new UnitTestTree((await workspaces.get(key)!).branch());
}

// El arranque en frío del worker (cargar los schematics de Angular) se paga aquí, antes de la
// primera prueba: con la máquina ocupada, las dos cosas juntas pasaban de su tiempo (F 8.5).
beforeAll(async () => {
  await createWorkspace(harness().runner);
}, COLD_START_TIMEOUT);

async function generateWorkspace(
  runner: SchematicTestRunner,
  apps: string[],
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

export { COLD_START_TIMEOUT };

export const snapshot = (tree: UnitTestTree) =>
  Object.fromEntries(tree.files.map((file) => [file, tree.readContent(file)]));

export const json = (tree: UnitTestTree, path: string) => JSON.parse(tree.readContent(path));

export const nodeTasks = (runner: SchematicTestRunner) =>
  runner.tasks.filter((task) => task.name === 'node-package').length;
