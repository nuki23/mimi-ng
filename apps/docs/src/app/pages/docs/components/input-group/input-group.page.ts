import type { DocPage } from '../../../../doc-page/doc-page.types';
import { InputGroupButtonExample } from './examples/input-group-button.example';
import { InputGroupCustomClassExample } from './examples/input-group-custom-class.example';
import { InputGroupDemoExample } from './examples/input-group-demo.example';
import { InputGroupSizesExample } from './examples/input-group-sizes.example';
import { InputGroupStatesExample } from './examples/input-group-states.example';
import { InputGroupTextExample } from './examples/input-group-text.example';
// El código de cada ejemplo se importa también como texto: la pestaña Código muestra el
// archivo real. TypeScript todavía no tipa los import attributes (spec, sección 10).
// @ts-expect-error
import buttonSource from './examples/input-group-button.example' with { loader: 'text' };
// @ts-expect-error
import customClassSource from './examples/input-group-custom-class.example' with { loader: 'text' };
// @ts-expect-error
import demoSource from './examples/input-group-demo.example' with { loader: 'text' };
// @ts-expect-error
import sizesSource from './examples/input-group-sizes.example' with { loader: 'text' };
// @ts-expect-error
import statesSource from './examples/input-group-states.example' with { loader: 'text' };
// @ts-expect-error
import textSource from './examples/input-group-text.example' with { loader: 'text' };

/** La página de Input Group (0.10.0), con la plantilla de página. */
export const INPUT_GROUP_PAGE: DocPage = {
  name: 'Input Group',
  lead: 'Un campo de texto con íconos, textos y botones dentro de la misma caja, sin perder el input nativo.',
  purpose: 'Agrega íconos, textos o botones dentro de un campo de texto',
  whenToUse: [
    'Una moneda, una unidad o un dominio junto al valor',
    'Una acción sobre el propio campo, como copiar, borrar o buscar',
  ],
  whenNotToUse: [
    { when: 'Contraseñas con el botón de mostrar', use: ['password'] },
    { when: 'Cantidades con botones de menos y más', use: ['number-input'] },
    { when: 'Un formato fijo, como un teléfono', use: ['input-mask'] },
  ],
  keywords: ['prefijo', 'sufijo', 'ícono en el campo', 'botón en el campo', 'addon', 'copiar'],
  demo: {
    id: 'demo',
    title: '',
    sentence: 'Un comando para copiar: el botón cambia a «Copiado» durante dos segundos.',
    component: InputGroupDemoExample,
    source: demoSource as string,
  },
  install: 'input-group',
  usage: {
    code: [
      "import { MimiInput } from '@/components/ui/input';",
      "import { MimiInputGroupImports } from '@/components/ui/input-group';",
      '',
      '@Component({',
      "  selector: 'app-website',",
      '  imports: [MimiInputGroupImports, MimiInput],',
      '  template: `',
      '    <div mimiInputGroup>',
      '      <span mimiInputGroupText>https://</span>',
      '      <input mimiInput aria-label="Sitio web" />',
      '      <button mimiInputGroupButton>Probar</button>',
      '    </div>',
      '  `,',
      '})',
      'export class WebsiteComponent {}',
    ].join('\n'),
    note: 'El `<input mimiInput>` es tuyo, con su formulario. El orden de las piezas es el que escribas.',
  },
  examples: {
    sizes: [
      {
        id: 'sizes',
        title: 'Tamaños',
        sentence: '`size` va en el grupo: el mismo alto que Input y Button en `sm`, `md` y `lg`.',
        component: InputGroupSizesExample,
        source: sizesSource as string,
      },
    ],
    variants: [
      {
        id: 'text',
        title: 'Textos',
        sentence:
          'Un texto suelto o, con `variant="filled"`, en su propia caja pegada al borde del campo.',
        component: InputGroupTextExample,
        source: textSource as string,
      },
      {
        id: 'button',
        title: 'Botones',
        sentence:
          'El botón es suave por defecto; `variant="solid"` lo pinta con el color primario. Con solo un ícono queda cuadrado.',
        component: InputGroupButtonExample,
        source: buttonSource as string,
      },
    ],
    states: [
      {
        id: 'states',
        title: 'Error y deshabilitado',
        sentence:
          'La caja toma el estado del `<input>`: el error de su formulario (o `showError`), `disabled` y `readonly`.',
        component: InputGroupStatesExample,
        source: statesSource as string,
      },
    ],
    custom: [
      {
        id: 'custom-class',
        title: 'Personalizar con class',
        sentence: 'Cada pieza acepta `class`: un ancho en el grupo, y otra letra en el campo.',
        component: InputGroupCustomClassExample,
        source: customClassSource as string,
      },
    ],
  },
  accessibility: {
    points: [
      'El nombre del campo es el del `<input>`: su etiqueta de Form Field o su `aria-label`.',
      'El texto de al lado no se lee al entrar al campo. Si cambia el significado, inclúyelo en el nombre: «Precio en dólares».',
      'Un botón con solo un ícono necesita su `aria-label`.',
      'Tab pasa por el campo y por cada botón, en el orden en que los escribes.',
      'Un clic en un texto o en un ícono suelto lleva el foco al campo.',
      'Los botones no envían el formulario, salvo que escribas `type="submit"`.',
    ],
  },
  api: {
    inputs: [
      {
        name: 'size',
        type: "'sm' | 'md' | 'lg'",
        default: "'md' (o el del contenedor con mimiSize)",
        description: 'En `mimiInputGroup`: el alto y la letra, los mismos de Input.',
      },
      {
        name: 'variant',
        type: "'plain' | 'filled'",
        default: "'plain'",
        description: 'En `mimiInputGroupText`: texto suelto o en su propia caja.',
      },
      {
        name: 'variant',
        type: "'soft' | 'solid'",
        default: "'soft'",
        description: 'En `mimiInputGroupButton`: fondo suave o el color primario.',
      },
      {
        name: 'class',
        type: 'string',
        default: "''",
        description: 'Clases propias en cualquiera de las piezas: las tuyas ganan.',
      },
    ],
    parts: [
      {
        name: 'MimiInputGroupText',
        selector: '[mimiInputGroupText]',
        description: 'Un texto junto al campo, como una moneda o un dominio.',
      },
      {
        name: 'MimiInputGroupButton',
        selector: 'button[mimiInputGroupButton]',
        description: 'Un botón dentro del campo. Es `type="button"` si no escribes otro.',
      },
    ],
    dataAttributes: ['data-size', 'data-invalid', 'data-disabled', 'data-readonly', 'data-variant'],
  },
  tokens: 'input',
  related: [
    {
      name: 'Input',
      path: '/docs/components/input',
      text: 'El campo de texto que va dentro.',
    },
    {
      name: 'Password',
      path: '/docs/components/password',
      text: 'Contraseñas, con el botón de mostrar.',
    },
  ],
};
