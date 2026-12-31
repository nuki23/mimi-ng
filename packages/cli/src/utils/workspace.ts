import type { Tree } from '@angular-devkit/schematics';
import { JSONFile } from '@schematics/angular/utility/json-file';
import { withoutComments } from '../init/css';
import { dirnameOf, normalizePath } from '../init/paths';

/** Un proyecto de `angular.json`, con lo que la CLI lee de él. */
export interface WorkspaceProject {
  name: string;
  /** `src`, `projects/app/src`. */
  sourceRoot: string;
  prefix: unknown;
  isApplication: boolean;
  /** Sus hojas de estilo globales (build → options → styles). */
  styles: string[];
}

interface ProjectJson {
  root?: string;
  sourceRoot?: string;
  prefix?: unknown;
  projectType?: string;
  architect?: Record<string, { options?: { styles?: unknown } } | undefined>;
  targets?: ProjectJson['architect'];
}

/** Los proyectos de `angular.json` (acepta comentarios, como Angular). Vacío si no se puede leer. */
export function workspaceProjects(tree: Tree): WorkspaceProject[] {
  let projects: unknown;
  try {
    projects = new JSONFile(tree, 'angular.json').get(['projects']);
  } catch {
    return [];
  }
  return Object.entries((projects ?? {}) as Record<string, ProjectJson>).map(([name, project]) => ({
    name,
    sourceRoot: normalizePath(project.sourceRoot ?? `${project.root ?? ''}/src`),
    prefix: project.prefix,
    isApplication: project.projectType === 'application',
    styles: stylesOf((project.architect ?? project.targets)?.['build']?.options?.styles),
  }));
}

/** Las rutas de `styles`: cada una es un texto o `{ "input": "…" }`. */
export const stylesOf = (styles: unknown): string[] =>
  (Array.isArray(styles) ? styles : [])
    .map((entry) => (typeof entry === 'string' ? entry : (entry as { input?: unknown })?.input))
    .filter((path): path is string => typeof path === 'string')
    .map(normalizePath);

/**
 * Las hojas globales que importan el tema de esta carpeta de componentes, además de la de
 * `mimi.json`: con varias aplicaciones que comparten los componentes, lo que un componente necesita
 * en el CSS hace falta en todas.
 */
export function sharedStylesheets(tree: Tree, componentsDir: string, mainCss?: string): string[] {
  const theme = `${componentsDir}/theme/theme-base.css`;
  const others = workspaceProjects(tree)
    .flatMap((project) => project.styles)
    .filter((path) => path.endsWith('.css') && path !== mainCss && tree.exists(path));
  return [...new Set(others)].filter((path) =>
    importsOf(tree, path).some((from) => normalizePath(`${dirnameOf(path)}/${from}`) === theme),
  );
}

function importsOf(tree: Tree, path: string): string[] {
  try {
    const css = withoutComments(tree.readText(path));
    return [...css.matchAll(/@import\s+(["'])([^"'\r\n]+)\1/g)].map((match) => match[2]);
  } catch {
    return [];
  }
}
