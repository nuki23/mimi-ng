import type { DocPage } from '../../../../doc-page/doc-page.types';
import { ButtonGroupCustomClassExample } from './examples/button-group-custom-class.example';
import { ButtonGroupDemoExample } from './examples/button-group-demo.example';
import { ButtonGroupOrientationExample } from './examples/button-group-orientation.example';
import { ButtonGroupSizesExample } from './examples/button-group-sizes.example';
import { ButtonGroupSplitExample } from './examples/button-group-split.example';
import { ButtonGroupToggleExample } from './examples/button-group-toggle.example';
// El código de cada ejemplo se importa también como texto: la pestaña Código muestra el
// archivo real. TypeScript todavía no tipa los import attributes (spec, sección 10).
// @ts-expect-error
import customClassSource from './examples/button-group-custom-class.example' with {
  loader: 'text',
};
// @ts-expect-error
import demoSource from './examples/button-group-demo.example' with { loader: 'text' };
// @ts-expect-error
import orientationSource from './examples/button-group-orientation.example' with { loader: 'text' };
// @ts-expect-error
import sizesSource from './examples/button-group-sizes.example' with { loader: 'text' };
// @ts-expect-error
import splitSource from './examples/button-group-split.example' with { loader: 'text' };
// @ts-expect-error
import toggleSource from './examples/button-group-toggle.example' with { loader: 'text' };

/** La página de Button Group (G5.10), con la plantilla de página. */
export const BUTTON_GROUP_PAGE: DocPage = {
  name: 'Button Group',
  lead: 'Junta varios botones de acciones relacionadas en una fila o una columna, con los bordes y las esquinas pegados.',
  purpose: 'Une botones de acciones relacionadas para que se lean como un solo bloque',
  whenToUse: [
    'Dos o más acciones sobre lo mismo, como «Guardar» y un menú con más opciones',
    'Botones de anterior y siguiente',
  ],
  whenNotToUse: [
    { when: 'Botones que guardan una elección', use: ['toggle-group'] },
    { when: 'Herramientas con estado y navegación por flechas', use: ['toolbar'] },
  ],
  keywords: ['botones pegados', 'botón dividido', 'split button', 'acciones relacionadas'],
  demo: {
    id: 'demo',
    title: '',
    sentence: 'Las acciones de un borrador, con un menú de más acciones al final del grupo.',
    component: ButtonGroupDemoExample,
    source: demoSource as string,
  },
  install: 'button-group',
  usage: {
    code: [
      "import { MimiButton } from '@/components/ui/button';",
      "import { MimiButtonGroup } from '@/components/ui/button-group';",
      '',
      '@Component({',
      "  selector: 'app-pager',",
      '  imports: [MimiButtonGroup, MimiButton],',
      '  template: `',
      '    <div mimiButtonGroup aria-label="Páginas">',
      '      <button mimiBtn variant="outline">Anterior</button>',
      '      <button mimiBtn variant="outline">Siguiente</button>',
      '    </div>',
      '  `,',
      '})',
      'export class PagerComponent {}',
    ].join('\n'),
    note: 'Es una directiva sobre tu elemento: `[mimiButtonGroup]`. Dale un nombre con `aria-label`.',
  },
  examples: {
    sizes: [
      {
        id: 'sizes',
        title: 'Tamaños',
        sentence:
          '`size` en el grupo lo reciben todos sus botones; el `size` propio de un botón gana.',
        component: ButtonGroupSizesExample,
        source: sizesSource as string,
      },
    ],
    variants: [
      {
        id: 'orientation',
        title: 'Orientación',
        sentence:
          '`orientation="vertical"` los apila en una columna, como los controles de zoom de un mapa.',
        component: ButtonGroupOrientationExample,
        source: orientationSource as string,
      },
    ],
    advanced: [
      {
        id: 'split',
        title: 'Botón con menú',
        sentence:
          'La acción principal y una flecha que abre un [Dropdown Menu](/docs/components/dropdown-menu) para cambiarla. Entre dos botones sólidos se dibuja una línea.',
        component: ButtonGroupSplitExample,
        source: splitSource as string,
      },
    ],
    custom: [
      {
        id: 'custom-class',
        title: 'Personalizar con class',
        sentence: 'A todo el ancho: `w-full` en el grupo y `flex-1` en cada botón.',
        component: ButtonGroupCustomClassExample,
        source: customClassSource as string,
      },
    ],
    alternatives: [
      {
        id: 'toggle-group',
        title: 'Acciones o elegir',
        sentence:
          'Button Group es para acciones: cada botón hace algo. Para elegir una opción que queda marcada, usa [Toggle Group](/docs/components/toggle-group).',
        component: ButtonGroupToggleExample,
        source: toggleSource as string,
      },
    ],
  },
  accessibility: {
    points: [
      'El grupo lleva `role="group"`; su nombre es tu `aria-label` (o `aria-labelledby`), que los lectores de pantalla leen al entrar.',
      'Cada botón sigue siendo una parada de Tab y se activa con Enter o Espacio: el grupo no cambia el teclado.',
      'Un botón solo con ícono necesita su propio `aria-label`.',
      'El botón con el foco queda por encima de sus vecinos, así su contorno se ve entero.',
      'Para una barra con muchas acciones que se recorren con las flechas, usa [Toolbar](/docs/components/toolbar).',
    ],
  },
  api: {
    inputs: [
      {
        name: 'orientation',
        type: "'horizontal' | 'vertical'",
        default: "'horizontal'",
        description: 'En una fila o en una columna.',
      },
      {
        name: 'size',
        type: "'sm' | 'md' | 'lg'",
        default: "'md' (o el del contenedor con mimiSize)",
        description: 'El tamaño de los botones de dentro; el de un botón gana.',
      },
      {
        name: 'class',
        type: 'string',
        default: "''",
        description: 'Clases propias, mezcladas con `cn()`: las tuyas ganan.',
      },
    ],
    dataAttributes: ['data-orientation', 'data-size'],
  },
  playground: {
    inputs: ['orientation', 'size'],
    code: '<div mimiButtonGroup{attrs} aria-label="Acciones del borrador">…</div>',
  },
  related: [
    {
      name: 'Toggle Group',
      path: '/docs/components/toggle-group',
      text: 'Botones para elegir una o varias opciones.',
    },
    {
      name: 'Toolbar',
      path: '/docs/components/toolbar',
      text: 'Una fila de controles con navegación por flechas.',
    },
  ],
};
