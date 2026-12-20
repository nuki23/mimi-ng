import type { DocPage } from '../../../../doc-page/doc-page.types';
import { EmptyDemoExample } from './examples/empty-demo.example';
import { EmptyErrorExample } from './examples/empty-error.example';
import { EmptyPermissionExample } from './examples/empty-permission.example';
import { EmptySearchExample } from './examples/empty-search.example';
import { EmptySizesExample } from './examples/empty-sizes.example';
import { EmptyTableExample } from './examples/empty-table.example';
import { EmptyVariantsExample } from './examples/empty-variants.example';
// El código de cada ejemplo se importa también como texto: la pestaña Código muestra el
// archivo real. TypeScript todavía no tipa los import attributes (spec, sección 10).
// @ts-expect-error
import demoSource from './examples/empty-demo.example' with { loader: 'text' };
// @ts-expect-error
import errorSource from './examples/empty-error.example' with { loader: 'text' };
// @ts-expect-error
import permissionSource from './examples/empty-permission.example' with { loader: 'text' };
// @ts-expect-error
import searchSource from './examples/empty-search.example' with { loader: 'text' };
// @ts-expect-error
import sizesSource from './examples/empty-sizes.example' with { loader: 'text' };
// @ts-expect-error
import tableSource from './examples/empty-table.example' with { loader: 'text' };
// @ts-expect-error
import variantsSource from './examples/empty-variants.example' with { loader: 'text' };

/** La página de Empty (G5.9), con la plantilla de página. */
export const EMPTY_PAGE: DocPage = {
  name: 'Empty',
  lead: 'Estado vacío para cuando no hay nada que mostrar: un ícono, un título, qué hacer y las acciones para salir de ahí.',
  purpose: 'Explica por qué no hay nada que mostrar y qué puede hacer la persona',
  whenToUse: [
    'Una lista que todavía no tiene elementos',
    'Una búsqueda sin resultados, una página sin permiso o un error al cargar',
  ],
  whenNotToUse: [
    { when: 'Los datos todavía están cargando', use: ['skeleton'] },
    { when: 'Un aviso breve que se va solo', use: ['toast'] },
  ],
  keywords: ['estado vacío', 'sin datos', 'sin resultados', 'error', 'sin permisos', 'bienvenida'],
  demo: {
    id: 'demo',
    title: '',
    sentence: 'Una lista de proyectos todavía vacía, con la acción principal y otra secundaria.',
    component: EmptyDemoExample,
    source: demoSource as string,
  },
  install: 'empty',
  usage: {
    code: [
      "import { MimiEmptyImports } from '@/components/ui/empty';",
      '',
      '@Component({',
      "  selector: 'app-projects',",
      '  imports: [MimiEmptyImports],',
      '  template: `',
      '    <mimi-empty>',
      '      <h3 mimiEmptyTitle>Sin proyectos</h3>',
      '      <p mimiEmptyDescription>Crea el primero para empezar.</p>',
      '    </mimi-empty>',
      '  `,',
      '})',
      'export class ProjectsComponent {}',
    ].join('\n'),
    note: 'Las piezas van en tus elementos y todas son opcionales: usa solo las que necesites.',
  },
  examples: {
    sizes: [
      {
        id: 'sizes',
        title: 'Tamaños',
        sentence: '`sm`, `md` y `lg` cambian el relleno, el círculo del ícono y la letra.',
        component: EmptySizesExample,
        source: sizesSource as string,
      },
    ],
    variants: [
      {
        id: 'variants',
        title: 'Variantes',
        sentence:
          '`plain` va sin marco, dentro de una tarjeta o un panel; `dashed` dibuja un borde punteado, como una zona por llenar.',
        component: EmptyVariantsExample,
        source: variantsSource as string,
      },
    ],
    advanced: [
      {
        id: 'table',
        title: 'Tabla vacía',
        sentence:
          'Dentro de una fila con `colspan`, en el `@empty` del `@for`. Pulsa «Crear factura» y la tabla se llena.',
        component: EmptyTableExample,
        source: tableSource as string,
      },
      {
        id: 'search',
        title: 'Sin resultados de búsqueda',
        sentence:
          'Dentro de una región `role="status"` que siempre existe, para que el lector de pantalla lo anuncie al aparecer.',
        component: EmptySearchExample,
        source: searchSource as string,
      },
      {
        id: 'permission',
        title: 'Sin permisos',
        sentence: 'Explica por qué no se ve nada y da el siguiente paso: pedir acceso o volver.',
        component: EmptyPermissionExample,
        source: permissionSource as string,
      },
    ],
    custom: [
      {
        id: 'error',
        title: 'Error al cargar',
        sentence:
          'Con `class` en el ícono, el color de error del tema; `role="alert"` lo anuncia en cuanto aparece.',
        component: EmptyErrorExample,
        source: errorSource as string,
      },
    ],
  },
  accessibility: {
    points: [
      'No añade rol ni foco: es un contenedor. El título es tu encabezado; elige el nivel que le toca en tu página.',
      'El círculo del ícono es decorativo (`aria-hidden`): el título dice qué pasa. Una imagen con significado va con su `alt`, fuera de `mimiEmptyIcon`.',
      'Si aparece tras una acción (una búsqueda, un filtro), ponlo dentro de una región `role="status"` que ya exista antes.',
      'Un error que el usuario tiene que conocer en seguida puede llevar `role="alert"`.',
      'Las acciones son botones o enlaces normales: el foco y el teclado son los suyos.',
      'Si la acción quita el estado vacío, su botón desaparece: lleva el foco al buscador o al contenido nuevo.',
    ],
  },
  api: {
    inputs: [
      {
        name: 'variant',
        type: "'plain' | 'dashed'",
        default: "'plain'",
        description: 'En `mimi-empty`: sin marco o con borde punteado.',
      },
      {
        name: 'size',
        type: "'sm' | 'md' | 'lg'",
        default: "'md' (o el del contenedor con mimiSize)",
        description: 'En `mimi-empty`: el relleno, el círculo del ícono y la letra.',
      },
      {
        name: 'class',
        type: 'string',
        default: "''",
        description: 'En todas las piezas. Se mezcla con `cn()`: tus clases ganan.',
      },
    ],
    parts: [
      {
        name: 'MimiEmpty',
        selector: 'mimi-empty',
        description: 'El contenedor: centrado, en columna.',
      },
      {
        name: 'MimiEmptyIcon',
        selector: '[mimiEmptyIcon]',
        description: 'El círculo del ícono, decorativo.',
      },
      {
        name: 'MimiEmptyTitle',
        selector: '[mimiEmptyTitle]',
        description: 'El aspecto del título, en tu encabezado.',
      },
      {
        name: 'MimiEmptyDescription',
        selector: '[mimiEmptyDescription]',
        description: 'La explicación y qué hacer.',
      },
      {
        name: 'MimiEmptyActions',
        selector: '[mimiEmptyActions]',
        description: 'Los botones, centrados.',
      },
    ],
    dataAttributes: ['data-variant', 'data-size', 'data-slot'],
  },
  tokens: 'empty',
  playground: {
    inputs: ['variant', 'size'],
    values: { variant: 'dashed' },
    code: '<mimi-empty{attrs}>…</mimi-empty>',
  },
  related: [
    {
      name: 'Skeleton',
      path: '/docs/components/skeleton',
      text: 'Mientras carga, antes de saber si hay datos.',
    },
    {
      name: 'Data Table',
      path: '/docs/components/data-table',
      text: 'Una tabla con su propio mensaje sin datos.',
    },
  ],
};
