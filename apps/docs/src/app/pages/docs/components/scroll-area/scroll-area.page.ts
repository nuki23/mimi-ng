import type { DocPage } from '../../../../doc-page/doc-page.types';
import { ScrollAreaCustomExample } from './examples/scroll-area-custom.example';
import { ScrollAreaDemoExample } from './examples/scroll-area-demo.example';
import { ScrollAreaEdgesExample } from './examples/scroll-area-edges.example';
import { ScrollAreaHorizontalExample } from './examples/scroll-area-horizontal.example';
// El código de cada ejemplo se importa también como texto: la pestaña Código muestra el
// archivo real. TypeScript todavía no tipa los import attributes (spec, sección 10).
// @ts-expect-error
import customSource from './examples/scroll-area-custom.example' with { loader: 'text' };
// @ts-expect-error
import demoSource from './examples/scroll-area-demo.example' with { loader: 'text' };
// @ts-expect-error
import edgesSource from './examples/scroll-area-edges.example' with { loader: 'text' };
// @ts-expect-error
import horizontalSource from './examples/scroll-area-horizontal.example' with { loader: 'text' };

/** La página de Scroll Area, con la plantilla de página. */
export const SCROLL_AREA_PAGE: DocPage = {
  name: 'Scroll Area',
  lead: 'Una zona con scroll y la barra nativa del navegador con el aspecto de Mimi: fina, sin flechas, con los colores del tema.',
  purpose: 'Da a una zona con scroll una barra fina, con los colores del tema',
  whenToUse: [
    'Una lista larga dentro de una tarjeta o de un panel, con alto fijo',
    'Una fila horizontal que no cabe en el ancho',
  ],
  whenNotToUse: [
    {
      when: 'Una tabla que no cabe en el teléfono: puede mostrar cada fila como tarjeta',
      use: ['table'],
    },
    { when: 'Cientos de registros', use: ['data-table'] },
    { when: 'Un panel que se abre a un lado: ya trae su scroll', use: ['sheet'] },
  ],
  keywords: ['scroll', 'barra de desplazamiento', 'desborde', 'scrollbar', 'alto fijo'],
  demo: {
    id: 'demo',
    title: '',
    sentence: 'Una lista de versiones más alta que su caja, con su barra fina.',
    component: ScrollAreaDemoExample,
    source: demoSource as string,
  },
  install: 'scroll-area',
  usage: {
    code: [
      "import { MimiScrollArea } from '@/components/ui/scroll-area';",
      '',
      '@Component({',
      "  selector: 'app-history',",
      '  imports: [MimiScrollArea],',
      '  template: `',
      '    <div mimiScrollArea aria-label="Historial" class="h-72">…</div>',
      '  `,',
      '})',
      'export class HistoryComponent {}',
    ].join('\n'),
    note: 'Va en tu elemento, que necesita un alto (o un ancho) fijo o máximo.',
  },
  examples: {
    variants: [
      {
        id: 'horizontal',
        title: 'Horizontal',
        sentence:
          '`orientation="horizontal"` para una fila que no cabe a lo ancho; `both`, para los dos ejes.',
        component: ScrollAreaHorizontalExample,
        source: horizontalSource as string,
      },
    ],
    advanced: [
      {
        id: 'edges',
        title: 'Sombras en los bordes',
        sentence:
          '`edges` sombrea el borde donde queda más contenido, solo con CSS. Sobre una tarjeta, `--mimi-scrollbar-fade` toma su fondo.',
        component: ScrollAreaEdgesExample,
        source: edgesSource as string,
      },
    ],
    custom: [
      {
        id: 'custom',
        title: 'Los colores de la barra',
        sentence:
          'Las variables `--mimi-scrollbar-*` cambian el pulgar y la pista en una zona, o en toda la aplicación desde el tema.',
        component: ScrollAreaCustomExample,
        source: customSource as string,
      },
    ],
  },
  accessibility: {
    points: [
      'La barra es la del navegador: se arrastra, responde a la rueda y al tacto, y los lectores de pantalla la tratan como siempre.',
      'Si el contenido no cabe, la zona es una parada de Tab y se recorre con las flechas, Inicio y Fin; si cabe, no.',
      'Con `aria-label` (o `aria-labelledby`) es una región con nombre. Si recibe el foco sin nombre, avisa en desarrollo.',
      'El foco se ve con el contorno de los botones.',
    ],
  },
  api: {
    inputs: [
      {
        name: 'orientation',
        type: "'vertical' | 'horizontal' | 'both'",
        default: "'vertical'",
        description: 'Los ejes con scroll; el otro queda oculto.',
      },
      {
        name: 'edges',
        type: 'boolean',
        default: 'false',
        description: 'Sombra en el borde donde queda más contenido (vertical u horizontal).',
      },
      {
        name: 'aria-label',
        type: 'string',
        default: '—',
        description: 'El nombre de la región (o `aria-labelledby`).',
      },
      {
        name: 'class',
        type: 'string',
        default: "''",
        description: 'Clases propias, mezcladas con `cn()`: las tuyas ganan.',
      },
    ],
    dataAttributes: ['data-orientation', 'data-overflowing'],
  },
  tokens: 'scrollArea',
  playground: {
    inputs: ['edges'],
    code: '<div mimiScrollArea aria-label="Versiones"{attrs} class="h-64">…</div>',
  },
  related: [
    {
      name: 'Table',
      path: '/docs/components/table',
      text: 'Una tabla ancha ya trae su propio scroll horizontal.',
    },
    {
      name: 'Sheet',
      path: '/docs/components/sheet',
      text: 'Un panel lateral, con scroll en su contenido.',
    },
  ],
};
