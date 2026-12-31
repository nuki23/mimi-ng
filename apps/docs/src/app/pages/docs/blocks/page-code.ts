// La misma conversión que hace la CLI (B.11): el sitio muestra el código de una página tal como
// lo genera `ng g mimi` en un proyecto nuevo, sin copiarla aquí. Son funciones de texto, sin
// dependencias (packages/cli/src/utils/pages.ts).
import {
  type PageTarget,
  defaultPageName,
  pageClassName,
  pageSelector,
  renderPageFile,
  routeLine,
  routesFile,
} from '../../../../../../../packages/cli/src/utils/pages';
import type { BlockFile, BlockPage } from './block-page.types';

/** Nombres de la página que genera un Block (`login-01` → `login`, `LoginPage`…). */
export function pageInfo(item: string) {
  const name = defaultPageName(item);
  const target: PageTarget = { item, dir: `src/app/pages/${name}`, name, prefix: 'app' };
  return {
    target,
    name,
    dir: `${target.dir}/`,
    className: pageClassName(name),
    selector: pageSelector('app', name),
    routeLine: routeLine(target, `./pages/${name}/${name}.routes`),
  };
}

/** La línea para `app.routes.ts` de un Block que es una página; una sección no la tiene. */
export function blockRouteLine(block: Pick<BlockPage, 'name' | 'kind'>): string | undefined {
  return block.kind === 'page' ? pageInfo(block.name).routeLine : undefined;
}

/**
 * El código de «Uso» de una página: un componente tuyo que la muestra con los datos de un servicio
 * tuyo (`service`, por ejemplo `Auth`, en `./auth`). La línea de las rutas va en «Instalación».
 */
export function pageUsage(item: string, service: string, bindings: readonly string[]): string {
  const { name, className, selector } = pageInfo(item);
  const field = service.toLowerCase();
  return [
    `import { ${className} } from './pages/${name}/${name}';`,
    `import { ${service} } from './${field}';`,
    '',
    '@Component({',
    `  selector: 'app-my-${name}',`,
    `  imports: [${className}],`,
    '  template: `',
    `    <${selector}`,
    ...bindings.map((binding) => `      ${binding}`),
    '    />',
    '  `,',
    '})',
    `export class My${className} {`,
    `  protected readonly ${field} = inject(${service});`,
    '}',
  ].join('\n');
}

/** Los archivos de la página como los escribe `ng g mimi <item>` (sin `--name`). */
export function pageFiles(item: string, ts: string, html: string): BlockFile[] {
  const { target, name } = pageInfo(item);
  return [
    { name: `${name}/${name}.ts`, code: renderPageFile(ts, target), lang: 'angular-ts' },
    { name: `${name}/${name}.html`, code: renderPageFile(html, target), lang: 'angular-html' },
    { name: `${name}/${name}.routes.ts`, code: routesFile(target), lang: 'typescript' },
  ];
}
