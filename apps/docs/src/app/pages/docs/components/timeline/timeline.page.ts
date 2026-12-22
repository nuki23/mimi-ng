import type { DocPage } from '../../../../doc-page/doc-page.types';
import { TimelineActivityExample } from './examples/timeline-activity.example';
import { TimelineCustomExample } from './examples/timeline-custom.example';
import { TimelineDemoExample } from './examples/timeline-demo.example';
import { TimelineProgressExample } from './examples/timeline-progress.example';
// El código de cada ejemplo se importa también como texto: la pestaña Código muestra el
// archivo real. TypeScript todavía no tipa los import attributes (spec, sección 10).
// @ts-expect-error
import activitySource from './examples/timeline-activity.example' with { loader: 'text' };
// @ts-expect-error
import customSource from './examples/timeline-custom.example' with { loader: 'text' };
// @ts-expect-error
import demoSource from './examples/timeline-demo.example' with { loader: 'text' };
// @ts-expect-error
import progressSource from './examples/timeline-progress.example' with { loader: 'text' };

/** La página de Timeline (G5.5), con la plantilla de página. */
export const TIMELINE_PAGE: DocPage = {
  name: 'Timeline',
  lead: 'Una lista ordenada de eventos unidos por una línea: el seguimiento de un proceso, paso a paso, o la actividad de un proyecto.',
  purpose: 'Cuenta en orden lo que pasó, o lo que falta, con una línea que une los eventos',
  whenToUse: [
    'El seguimiento de un envío o de una solicitud',
    'La actividad reciente de un proyecto o de una cuenta',
  ],
  whenNotToUse: [
    { when: 'Pasos que la persona recorre con botones', use: ['stepper'] },
    { when: 'Un registro largo, para buscar y filtrar', use: ['data-table'] },
  ],
  keywords: ['línea de tiempo', 'historial', 'actividad', 'seguimiento', 'eventos', 'cronología'],
  demo: {
    id: 'demo',
    title: '',
    sentence:
      'El seguimiento de un pedido: dos pasos hechos, el actual con su halo y uno por venir.',
    component: TimelineDemoExample,
    source: demoSource as string,
  },
  install: 'timeline',
  usage: {
    code: [
      "import { MimiTimelineImports } from '@/components/ui/timeline';",
      '',
      '@Component({',
      "  selector: 'app-order',",
      '  imports: [MimiTimelineImports],',
      '  template: `',
      '    <ol mimiTimeline aria-label="Pedido 1024">',
      '      <li mimiTimelineItem status="done">',
      '        <span mimiTimelineTitle>Pedido recibido</span>',
      '      </li>',
      '    </ol>',
      '  `,',
      '})',
      'export class OrderComponent {}',
    ].join('\n'),
    note: 'Las piezas van en tus `ol` y `li`: la lista es la de siempre. Sin `status`, un evento de actividad.',
  },
  examples: {
    variants: [
      {
        id: 'activity',
        title: 'Actividad',
        sentence:
          'Sin `status` y con tu marca (`mimiTimelineMarker`): un avatar o un ícono, el texto, la hora y contenido opcional.',
        component: TimelineActivityExample,
        source: activitySource as string,
      },
    ],
    states: [
      {
        id: 'progress',
        title: 'Un paso que avanza',
        sentence:
          'Cambia `status` y el punto y la línea pasan con la transición del tema; la región de estado lo anuncia.',
        component: TimelineProgressExample,
        source: progressSource as string,
      },
    ],
    custom: [
      {
        id: 'custom',
        title: 'Otro color',
        sentence:
          'Con `class` en la lista: el avance en el color de éxito del tema y los pasos más juntos.',
        component: TimelineCustomExample,
        source: customSource as string,
      },
    ],
  },
  accessibility: {
    points: [
      'Es una lista de verdad (`ol` o `ul`, y `li`): el lector de pantalla dice cuántos eventos hay. Dale nombre con `aria-label`.',
      'Cada paso dice su estado en texto oculto («Hecho», «Paso actual», «Pendiente»); el actual lleva `aria-current="step"`.',
      'El punto, el check y la línea son decorativos (`aria-hidden`): el estado no depende del color.',
      'Usa `<time datetime>` para la hora; el texto visible puede ser relativo («hace 2 h»).',
      'No añade foco ni teclado: los enlaces o botones que pongas dentro son los tuyos.',
    ],
  },
  api: {
    inputs: [
      {
        name: 'status',
        type: "'done' | 'current' | 'upcoming'",
        default: 'undefined',
        description: 'En `mimiTimelineItem`: el estado del paso. Sin él, un evento de actividad.',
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
        name: 'MimiTimeline',
        selector: '[mimiTimeline]',
        description: 'La lista, en tu `ol` o `ul`.',
      },
      {
        name: 'MimiTimelineItem',
        selector: '[mimiTimelineItem]',
        description: 'Un evento, en tu `li`: la marca, la línea y tu contenido.',
      },
      {
        name: 'MimiTimelineMarker',
        selector: '[mimiTimelineMarker]',
        description: 'Tu marca en lugar del punto: un avatar o un ícono.',
      },
      {
        name: 'MimiTimelineHeader',
        selector: '[mimiTimelineHeader]',
        description: 'La fila del título y la hora, a la altura de la marca.',
      },
      {
        name: 'MimiTimelineTitle',
        selector: '[mimiTimelineTitle]',
        description: 'El título; apagado en un paso por venir.',
      },
      {
        name: 'MimiTimelineTime',
        selector: '[mimiTimelineTime]',
        description: 'La hora o la fecha, en monoespaciada.',
      },
      {
        name: 'MimiTimelineDescription',
        selector: '[mimiTimelineDescription]',
        description: 'El texto del evento.',
      },
    ],
    dataAttributes: ['data-status', 'data-slot'],
  },
  texts: [
    {
      constant: 'MIMI_TIMELINE_TEXT_ES',
      provider: 'provideMimiTimelineText',
      path: 'timeline/timeline-texts',
      note: 'el estado de cada paso, para los lectores de pantalla',
    },
  ],
  tokens: 'timeline',
  related: [
    {
      name: 'Stepper',
      path: '/docs/components/stepper',
      text: 'Para recorrer los pasos de un formulario, con botones.',
    },
    {
      name: 'Avatar',
      path: '/docs/components/avatar',
      text: 'La marca de cada evento en la actividad.',
    },
  ],
};
