import type { DocPage } from '../../../../doc-page/doc-page.types';
import { RatingAverageExample } from './examples/rating-average.example';
import { RatingDemoExample } from './examples/rating-demo.example';
import { RatingSizesExample } from './examples/rating-sizes.example';
import { RatingStatesExample } from './examples/rating-states.example';
// El código de cada ejemplo se importa también como texto: la pestaña Código muestra el
// archivo real. TypeScript todavía no tipa los import attributes (spec, sección 10).
// @ts-expect-error
import averageSource from './examples/rating-average.example' with { loader: 'text' };
// @ts-expect-error
import demoSource from './examples/rating-demo.example' with { loader: 'text' };
// @ts-expect-error
import sizesSource from './examples/rating-sizes.example' with { loader: 'text' };
// @ts-expect-error
import statesSource from './examples/rating-states.example' with { loader: 'text' };

/** La página de Rating, con la plantilla de página. */
export const RATING_PAGE: DocPage = {
  name: 'Rating',
  lead: 'Una calificación con estrellas: editable, como un grupo de opciones, o de solo lectura para mostrar un promedio con fracciones.',
  purpose: 'Pide o muestra una calificación con estrellas',
  whenToUse: [
    'La opinión sobre un producto, un servicio o una visita',
    'Un promedio de solo lectura, con fracciones',
  ],
  whenNotToUse: [
    { when: 'Respuestas con texto, como «De acuerdo»', use: ['radio-group'] },
    { when: 'Una nota numérica exacta', use: ['number-input'] },
  ],
  keywords: ['estrellas', 'calificación', 'reseña', 'opinión', 'puntuación', 'valorar'],
  demo: {
    id: 'demo',
    title: '',
    sentence: 'Una valoración de 1 a 5. Con el puntero encima se ve la que quedaría.',
    component: RatingDemoExample,
    source: demoSource as string,
  },
  install: 'rating',
  usage: {
    code: [
      "import { MimiRating } from '@/components/ui/rating';",
      '',
      '@Component({',
      '  imports: [MimiRating],',
      '  template: `<mimi-rating aria-label="Tu valoración" [(value)]="stars" />`,',
      '})',
      'export class ReviewComponent {',
      '  stars = signal<number | null>(null);',
      '}',
    ].join('\n'),
    note: 'El valor es un número de 1 a `max` (5 por defecto), o `null` sin calificar.',
  },
  examples: {
    sizes: [
      {
        id: 'sizes',
        title: 'Tamaños',
        sentence: '`size` cambia las estrellas: 16, 20 o 24 px.',
        component: RatingSizesExample,
        source: sizesSource as string,
      },
    ],
    states: [
      {
        id: 'states',
        title: 'Estados',
        sentence: 'Deshabilitado, con otro `max` y con error, como lo deja un formulario.',
        component: RatingStatesExample,
        source: statesSource as string,
      },
    ],
    advanced: [
      {
        id: 'average',
        title: 'Promedio de solo lectura',
        sentence:
          'Con `readonly` es una imagen con su texto y admite fracciones: 4,5 llena media estrella.',
        component: RatingAverageExample,
        source: averageSource as string,
      },
    ],
  },
  forms: 'rating',
  accessibility: {
    points: [
      'Editable, es un grupo de radios (`radiogroup`) con una estrella `radio` por punto, cada una con su nombre («3 estrellas»).',
      'Una sola parada de Tab; las flechas mueven el foco y eligen, con vuelta. En derecha a izquierda, ← y → se invierten.',
      'Nómbralo con `aria-label`, `aria-labelledby` o la etiqueta de un Form Field.',
      'De solo lectura es una imagen (`role="img"`) cuyo nombre es el valor: «Promedio: 4,5 de 5 estrellas».',
      'Las estrellas llenas tienen un borde oscuro, para que se distingan de las vacías también por la forma.',
    ],
  },
  api: {
    inputs: [
      {
        name: 'value',
        type: 'number | null',
        default: 'null',
        description:
          'De 1 a `max`. En solo lectura, admite fracciones. Con `[(value)]` o un formulario.',
      },
      {
        name: 'max',
        type: 'number',
        default: '5',
        description: 'Cuántas estrellas.',
      },
      {
        name: 'size',
        type: "'sm' | 'md' | 'lg'",
        default: "'md' (o el del contenedor con mimiSize)",
        description: 'El tamaño de las estrellas.',
      },
      {
        name: 'readonly',
        type: 'boolean',
        default: 'false',
        description: 'Una imagen con el valor: no se enfoca ni cambia.',
      },
      {
        name: 'disabled',
        type: 'boolean',
        default: 'false',
        description: 'No se puede cambiar. Un formulario lo pasa solo.',
      },
      {
        name: 'invalid, touched, dirty, required',
        type: 'boolean',
        default: 'false',
        description:
          'Los pasa el formulario. El error se muestra si es inválido y se tocó o modificó.',
      },
      {
        name: 'aria-label, aria-labelledby',
        type: 'string',
        default: '—',
        description: 'El nombre del grupo. En solo lectura va delante del valor.',
      },
      {
        name: 'class',
        type: 'string',
        default: "''",
        description: 'Clases propias, mezcladas con `cn()`: las tuyas ganan.',
      },
    ],
    outputs: [
      {
        name: 'touch',
        type: 'void',
        description: 'El foco salió del grupo: el formulario marca el campo como tocado.',
      },
    ],
    dataAttributes: ['data-size', 'data-readonly', 'data-disabled', 'data-invalid'],
  },
  texts: [
    {
      constant: 'MIMI_RATING_TEXT_ES',
      provider: 'provideMimiRatingText',
      path: 'rating/rating-texts',
      note: 'el nombre de cada estrella y el del promedio',
    },
  ],
  tokens: 'rating',
  playground: {
    inputs: ['size', 'disabled'],
    code: '<mimi-rating aria-label="Tu valoración"{attrs} [(value)]="stars" />',
  },
  related: [
    {
      name: 'Radio Group',
      path: '/docs/components/radio-group',
      text: 'El mismo patrón, con opciones de texto.',
    },
  ],
};
