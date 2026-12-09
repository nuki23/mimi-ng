import type { GuidePage } from '../../../guide-page/guide-page.types';
import { StatesGrid } from './states-grid';
import { StatesScroll } from './states-scroll';

/**
 * Estados, con la plantilla nueva de guía (1.0-20, segunda parte). Los textos, en español (D12);
 * la cuadrícula y el recuadro con scroll son piezas vivas (`states-grid.ts`, `states-scroll.ts`).
 */
export const STATES_ES: GuidePage = {
  name: 'Estados',
  layout: 'v2',
  group: 'Guías',
  lead: 'Todos los controles de formulario con cada estado forzado a la vista: el hover, el foco, el clic, el deshabilitado, la solo lectura y el error.',
  intro: [
    {
      kind: 'text',
      text: 'Todos usan el mismo juego de estados (`utils/field-styles.ts`). Al hacer clic, todos se hunden y les crece el halo, como a Button (también los de escribir); con «reducir movimiento», no se hunden. Cambia el modo del sitio (arriba a la derecha) para verlos en claro y en oscuro.',
    },
  ],
  sections: [
    {
      id: 'grid',
      title: 'Controles por estado',
      blocks: [{ kind: 'live', component: StatesGrid, label: 'Los controles en cada estado' }],
    },
    {
      id: 'scroll',
      title: 'Paneles en un contenedor con scroll',
      blocks: [
        {
          kind: 'text',
          text: 'Abre un panel y haz scroll dentro del recuadro: el panel sigue a su campo y se cierra cuando el campo sale de la vista del recuadro.',
        },
        {
          kind: 'live',
          component: StatesScroll,
          label: 'Paneles dentro de un recuadro con scroll',
        },
      ],
    },
  ],
};
