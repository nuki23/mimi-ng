import type { GuidePage } from '../../../guide-page/guide-page.types';
import { SizesDemo } from './sizes-demo';
import { SIZE_COMPONENTS, SIZE_HOW, SIZE_SCALE, SIZE_ZONE } from './sizes.data';

/**
 * Tamaños, con la plantilla nueva de guía (1.0-20, segunda parte). Los textos, en español (D12);
 * los datos, en `sizes.data.ts` (los compara `sizes-page.spec.ts` con el tema y la spec).
 */
export const SIZES_ES: GuidePage = {
  name: 'Tamaños',
  group: 'Guías',
  lead: 'Una sola escala, `sm | md | lg`, para todos los componentes: vive en el tema y cada componente lee sus medidas de ahí. `md` es el de siempre.',
  sections: [
    {
      id: 'use',
      title: 'Cómo se pide',
      blocks: [
        { kind: 'code', code: SIZE_HOW, lang: 'angular-html' },
        {
          kind: 'list',
          items: [
            'Sin `size` un control no escribe `data-size`: el `md` está en el tema y el control hereda, por la cascada de CSS, el tamaño del contenedor más cercano.',
            'El `size` propio gana al del contenedor.',
            'Lo que se pinta en un panel flotante (menús, Popover, Tooltip, el Calendar de un Date Picker) toma el tamaño de su disparador, aunque el panel viva fuera de él.',
          ],
        },
        { kind: 'subtitle', id: 'demo', title: 'En vivo' },
        { kind: 'live', component: SizesDemo, label: 'Los controles en sm, md y lg' },
        { kind: 'subtitle', id: 'zone', title: 'Cambiar una medida en una zona' },
        {
          kind: 'text',
          text: 'Un token de medida (`--mimi-button-height`, `--mimi-input-height`…) cambiado en `:root` llega a todo. Para cambiarlo solo en una zona, pon el token en un contenedor con `data-size` (o `mimiSize`): ahí el tema vuelve a calcular las medidas con el valor de la zona.',
        },
        {
          kind: 'text',
          text: 'Sin `data-size`, el cambio no llega a los controles de dentro (las medidas ya vienen calculadas desde `:root`). En `sm` y `lg`, el token lleva el sufijo: `--mimi-button-height-sm`.',
        },
        { kind: 'code', code: SIZE_ZONE, lang: 'angular-html' },
      ],
    },
    {
      id: 'scale',
      title: 'La escala',
      blocks: [
        {
          kind: 'text',
          text: 'Son las variables `--mimi-size-*` de `theme-base.css`, declaradas por `[data-size]`. Cada componente deriva de ellas las suyas. Son las medidas del tema Mimi; el tema Simple conserva las de la 0.9.',
        },
        {
          kind: 'table',
          table: {
            label: 'La escala',
            columns: ['Variable', 'Qué es', 'sm', 'md', 'lg'],
            rows: SIZE_SCALE.map((r) => [
              `\`--mimi-${r.variable}\``,
              r.what,
              `\`${r.sm}\``,
              `\`${r.md}\``,
              `\`${r.lg}\``,
            ]),
          },
        },
      ],
    },
    {
      id: 'components',
      title: 'Qué cambia en cada componente',
      blocks: [
        {
          kind: 'table',
          table: {
            label: 'Componentes',
            columns: ['Componente', 'Qué cambia (sm / md / lg)'],
            rows: SIZE_COMPONENTS.map((r) => [r.component, r.changes]),
          },
        },
      ],
    },
  ],
};
