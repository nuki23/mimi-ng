import type { BlockPage } from './block-page.types';
import { pageFiles, pageInfo } from './page-code';
// Los archivos reales del Block, como texto (spec 10: TypeScript no tipa los import attributes).
// @ts-expect-error
import tsSource from '@/blocks/kanban-01/kanban-01' with { loader: 'text' };
// @ts-expect-error
import htmlSource from '@/blocks/kanban-01/kanban-01.html' with { loader: 'text' };

/** El Block kanban-01, como configuración (1.0-20; D-6). */
export const KANBAN_01_BLOCK: BlockPage = {
  name: 'kanban-01',
  kind: 'page',
  description:
    'Un tablero con tres columnas («To do», «In progress», «Done»): las tarjetas, con su etiqueta y su responsable, se mueven entre columnas con el puntero, el dedo o el teclado.',
  purpose: 'Da un tablero donde las tareas avanzan entre columnas según su estado',
  whenToUse: [
    'Tareas de un equipo, un embudo de ventas o solicitudes por estado',
    'Columnas con un límite de trabajo en curso',
  ],
  whenNotToUse: [
    { when: 'Reordenar una sola lista', use: ['sortable-list'] },
    { when: 'Muchos registros para buscar, filtrar y comparar', use: ['table-01'] },
  ],
  keywords: ['tablero', 'kanban', 'tareas', 'columnas', 'arrastrar tarjetas', 'embudo'],
  usage: {
    note: 'Es tu página: pega la línea en tus rutas y dale tu tablero con `[(columns)]` (sin él, el del ejemplo). El Block no guarda nada: al mover una tarjeta cambia `columns` y `(moved)` te dice qué se movió y adónde, para tu servidor. Una columna con `limit` no acepta más tarjetas. En móvil, las columnas se desplazan en horizontal.',
    code: [
      '// app.routes.ts (la línea que te da ng g mimi)',
      pageInfo('kanban-01').routeLine,
      '',
      '// O dentro de otra página tuya, con tus datos:',
      '<app-kanban-page [(columns)]="board" (moved)="save($event)" (addCard)="create($event)" />',
    ].join('\n'),
  },
  accessibility: [
    'Un solo `h1`; cada columna, un `h2`, y su lista se nombra con el título y el número de tarjetas.',
    'Con el teclado: Espacio o Enter en el asa agarran la tarjeta, ↑ ↓ la mueven, ← → la pasan de columna y Escape la devuelve; cada paso se anuncia.',
    '«Add card» se describe con el título de su columna. El responsable es un Avatar con su nombre (no solo las iniciales).',
    'Cargando, el tablero queda inerte y con `aria-busy`, y se anuncia.',
  ],
  components: ['sortable-list', 'avatar', 'badge', 'button'],
  // Como los genera ng g mimi kanban-01 (B.11).
  files: pageFiles('kanban-01', tsSource as string, htmlSource as string),
  states: [
    { id: 'empty', label: 'Una columna vacía' },
    { id: 'loading', label: 'Cargando' },
  ],
  inputs: [
    {
      name: 'columns',
      type: 'Kanban01Column[]',
      default: 'el del ejemplo',
      description: 'id, title, cards y limit. Admite [(columns)].',
    },
    { name: 'heading', type: 'string', default: "'Board'", description: 'El título (h1).' },
    {
      name: 'description',
      type: 'string',
      default: 'la del ejemplo',
      description: 'Bajo el título.',
    },
    {
      name: 'loading',
      type: 'boolean',
      default: 'false',
      description: 'Mientras cargan los datos: todo inerte.',
    },
    { name: 'class', type: 'string', default: "''", description: 'Se mezcla con cn().' },
  ],
  outputs: [
    {
      name: 'moved',
      type: 'MimiSortableMove<Kanban01Card>',
      default: '—',
      description: 'Una tarjeta pasó a otra columna (from.list y to.list son los id).',
    },
    {
      name: 'reordered',
      type: '{ column, card, from, to }',
      default: '—',
      description: 'Una tarjeta cambió de lugar en su columna.',
    },
    {
      name: 'addCard',
      type: 'string',
      default: '—',
      description: '«Add card»: el id de la columna.',
    },
  ],
};
