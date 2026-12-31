import type { DocPage } from '../../../../doc-page/doc-page.types';
import { RadioGroupCardsExample } from './examples/radio-group-cards.example';
import { RadioGroupDemoExample } from './examples/radio-group-demo.example';
import { RadioGroupFormExample } from './examples/radio-group-form.example';
import { RadioGroupSizesExample } from './examples/radio-group-sizes.example';
import { RadioGroupStatesExample } from './examples/radio-group-states.example';
// El código de cada ejemplo se importa también como texto: la pestaña Código muestra el
// archivo real. TypeScript todavía no tipa los import attributes (spec, sección 10).
// @ts-expect-error
import cardsSource from './examples/radio-group-cards.example' with { loader: 'text' };
// @ts-expect-error
import demoSource from './examples/radio-group-demo.example' with { loader: 'text' };
// @ts-expect-error
import formSource from './examples/radio-group-form.example' with { loader: 'text' };
// @ts-expect-error
import sizesSource from './examples/radio-group-sizes.example' with { loader: 'text' };
// @ts-expect-error
import statesSource from './examples/radio-group-states.example' with { loader: 'text' };

/** La página de Radio Group (G5.11), con la plantilla de página. */
export const RADIO_GROUP_PAGE: DocPage = {
  name: 'Radio Group',
  lead: 'Una opción entre varias, todas a la vista: una lista con círculos o tarjetas con ícono y texto.',
  purpose: 'Elige una sola opción entre pocas, todas a la vista para compararlas',
  whenToUse: [
    'De dos a seis opciones, como el envío o la forma de pago',
    'Opciones que necesitan una descripción o un ícono, en tarjetas',
  ],
  whenNotToUse: [
    { when: 'Más opciones de las que caben a la vista', use: ['select'] },
    { when: 'Marcar varias a la vez', use: ['checkbox'] },
    { when: 'Cambiar de vista o de filtro, con textos muy cortos', use: ['toggle-group'] },
  ],
  keywords: ['radio', 'opción única', 'tarjetas de opción', 'forma de pago', 'elegir una'],
  demo: {
    id: 'demo',
    title: '',
    sentence: 'Tres métodos de envío, cada uno con su descripción.',
    component: RadioGroupDemoExample,
    source: demoSource as string,
  },
  install: 'radio-group',
  usage: {
    code: [
      "import { MimiRadioGroupImports } from '@/components/ui/radio-group';",
      '',
      '@Component({',
      "  selector: 'app-shipping',",
      '  imports: [MimiRadioGroupImports],',
      '  template: `',
      '    <mimi-radio-group aria-label="Envío" [(value)]="shipping">',
      '      <mimi-radio-group-item value="standard">Estándar</mimi-radio-group-item>',
      '      <mimi-radio-group-item value="express">Exprés</mimi-radio-group-item>',
      '    </mimi-radio-group>',
      '  `,',
      '})',
      'export class ShippingComponent {',
      "  shipping = signal('standard');",
      '}',
    ].join('\n'),
    note: 'Dale un nombre al grupo con `aria-label` o con la etiqueta de Form Field.',
  },
  examples: {
    sizes: [
      {
        id: 'sizes',
        title: 'Tamaños',
        sentence: '`size` cambia el círculo y el texto: `sm`, `md` y `lg`.',
        component: RadioGroupSizesExample,
        source: sizesSource as string,
      },
    ],
    variants: [
      {
        id: 'cards',
        title: 'Tarjetas',
        sentence:
          '`variant="card"`: cada opción es una tarjeta con ícono, título y texto; la elegida lleva el borde `primary` y su marca.',
        component: RadioGroupCardsExample,
        source: cardsSource as string,
      },
    ],
    states: [
      {
        id: 'states',
        title: 'Deshabilitado y solo lectura',
        sentence:
          '`disabled` en una opción la salta con las flechas; en el grupo, lo saca del orden de Tab. `readonly` se lee sin cambiar.',
        component: RadioGroupStatesExample,
        source: statesSource as string,
      },
    ],
    forms: [
      {
        id: 'form',
        title: 'En un formulario',
        sentence:
          'Con Form Field, su etiqueta nombra el grupo y el error aparece al enviar sin elegir.',
        component: RadioGroupFormExample,
        source: formSource as string,
      },
    ],
  },
  forms: 'radio-group',
  accessibility: {
    points: [
      'El grupo es un `radiogroup` y cada opción un `radio`, como el patrón Radio Group de la APG.',
      'Tab entra en la opción elegida (o en la primera) y sale del grupo: el grupo es una sola parada.',
      'Las flechas mueven el foco y eligen, con vuelta y saltando las deshabilitadas; Espacio elige la enfocada.',
      'El nombre de cada opción es su texto; `mimiRadioGroupDescription` es su descripción.',
      'Con error, el grupo lleva `aria-invalid` y el mensaje de Form Field lo describe.',
    ],
  },
  api: {
    inputs: [
      {
        name: 'value',
        type: 'T | null',
        default: 'null',
        description: 'La opción elegida. Con `[(value)]` o un formulario.',
      },
      {
        name: 'variant',
        type: "'list' | 'card'",
        default: "'list'",
        description: 'Círculos con texto, o tarjetas.',
      },
      {
        name: 'orientation',
        type: "'vertical' | 'horizontal'",
        default: "'vertical'",
        description: 'En una columna o en una fila; las flechas funcionan igual.',
      },
      {
        name: 'size',
        type: "'sm' | 'md' | 'lg'",
        default: "'md' (o el del contenedor con mimiSize)",
        description: 'El tamaño del círculo y del texto.',
      },
      {
        name: 'disabled',
        type: 'boolean',
        default: 'false',
        description: 'Todo el grupo. En `mimi-radio-group-item`, solo esa opción.',
      },
      {
        name: 'readonly',
        type: 'boolean',
        default: 'false',
        description: 'Se enfoca y se lee, pero no cambia.',
      },
      {
        name: 'class',
        type: 'string',
        default: "''",
        description: 'Clases propias, mezcladas con `cn()`: las tuyas ganan.',
      },
    ],
    parts: [
      {
        name: 'MimiRadioGroupItem',
        selector: 'mimi-radio-group-item',
        description: 'Una opción: `value` (obligatorio), `disabled` y `class`.',
      },
      {
        name: 'MimiRadioGroupIcon',
        selector: '[mimiRadioGroupIcon]',
        description: 'El ícono de una tarjeta. Decorativo.',
      },
      {
        name: 'MimiRadioGroupDescription',
        selector: '[mimiRadioGroupDescription]',
        description: 'El texto de apoyo de una opción, que es su descripción.',
      },
    ],
    dataAttributes: [
      'data-variant',
      'data-orientation',
      'data-state',
      'data-disabled',
      'data-invalid',
      'data-size',
    ],
  },
  tokens: 'radioGroup',
  playground: {
    inputs: ['variant', 'orientation', 'size', 'disabled'],
    code: '<mimi-radio-group{attrs} aria-label="Método de envío" [(value)]="shipping">…</mimi-radio-group>',
  },
  related: [
    {
      name: 'Toggle Group',
      path: '/docs/components/toggle-group',
      text: 'Pocas opciones cortas, como botones pegados.',
    },
    {
      name: 'Select',
      path: '/docs/components/select',
      text: 'Muchas opciones en una lista que se abre.',
    },
  ],
};
