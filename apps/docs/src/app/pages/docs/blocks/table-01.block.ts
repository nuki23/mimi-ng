import type { BlockPage } from './block-page.types';
import { pageFiles, pageInfo } from './page-code';
// Los archivos reales del Block, como texto (spec 10: TypeScript no tipa los import attributes).
// @ts-expect-error
import tsSource from '@/blocks/table-01/table-01' with { loader: 'text' };
// @ts-expect-error
import htmlSource from '@/blocks/table-01/table-01.html' with { loader: 'text' };

/** El Block table-01, como configuración (1.0-20; D-6). */
export const TABLE_01_BLOCK: BlockPage = {
  name: 'table-01',
  kind: 'page',
  description:
    'La pantalla «Clientes»: en escritorio, un resumen por estado y la Data Table (buscar, filtrar, ordenar, paginar y elegir filas); en móvil, una lista de tarjetas con búsqueda, píldoras y una barra de acciones.',
  purpose:
    'Da una pantalla para gestionar registros, con tabla en escritorio y tarjetas en el teléfono',
  whenToUse: [
    'Clientes, pedidos o usuarios, con resumen por estado y acciones',
    'Listados que también se usan desde el teléfono',
  ],
  whenNotToUse: [
    { when: 'Solo la tabla, dentro de una página tuya', use: ['data-table'] },
    { when: 'Pocas filas sin filtros ni acciones', use: ['table'] },
    { when: 'Trabajo que avanza por estados', use: ['kanban-01'] },
  ],
  keywords: ['clientes', 'listado', 'gestión', 'crud', 'filtros', 'tabla responsive'],
  usage: {
    note: 'Es tu página: pega la línea en tus rutas, dale tus clientes con `customers` (sin ellos, los 36 del ejemplo) y conecta las acciones con tu servicio. Para miles de clientes, pasa la Data Table a modo servidor (`[total]`) en `table.html`. Cambia el ancho entre las dos vistas con el punto de corte `md` de la plantilla.',
    code: [
      '// app.routes.ts (la línea que te da ng g mimi)',
      pageInfo('table-01').routeLine,
      '',
      '// O dentro de otra página tuya, con tus datos:',
      '<app-table-page',
      '  [customers]="customers()"',
      '  currency="EUR"',
      '  [(selection)]="selection"',
      '  (newCustomer)="create()"',
      '  (deleted)="remove($event)"',
      '/>',
    ].join('\n'),
  },
  accessibility: [
    'Un solo `h1`; el Block no pone `main`.',
    'La vista que no se ve (escritorio o móvil) está con `display: none`: no se lee dos veces.',
    'La Data Table es una tabla nativa (ver su página); la lista móvil usa casillas con su nombre («Select Hotel Brisa 1») y las píldoras son botones con `aria-pressed`.',
    'El número de resultados y las filas elegidas se anuncian en regiones de estado; la barra de acciones móvil es un `toolbar` con nombre.',
  ],
  components: ['data-table', 'badge', 'button', 'checkbox', 'input'],
  // Como los genera ng g mimi table-01 (B.11).
  files: pageFiles('table-01', tsSource as string, htmlSource as string),
  states: [
    { id: 'selected', label: 'Con filas elegidas' },
    { id: 'loading', label: 'Cargando' },
  ],
  inputs: [
    {
      name: 'customers',
      type: 'Table01Customer[]',
      default: 'los 36 del ejemplo',
      description: 'id, name, email, status, plan, mrr, users, country.',
    },
    { name: 'currency', type: 'string', default: "'USD'", description: 'Moneda (ISO 4217).' },
    {
      name: 'locale',
      type: 'string',
      default: 'LOCALE_ID',
      description: 'Idioma de los números (Intl.NumberFormat).',
    },
    {
      name: 'selection',
      type: 'unknown[]',
      default: '[]',
      description: 'Ids de las filas elegidas. Admite [(selection)].',
    },
    { name: 'class', type: 'string', default: "''", description: 'Se mezcla con cn().' },
  ],
  outputs: [
    { name: 'newCustomer', type: 'void', default: '—', description: '«New customer».' },
    { name: 'importCsv', type: 'void', default: '—', description: '«Import CSV» (escritorio).' },
    {
      name: 'exported',
      type: 'unknown[]',
      default: '—',
      description: '«Export»: los ids elegidos.',
    },
    {
      name: 'deleted',
      type: 'unknown[]',
      default: '—',
      description: '«Delete»: los ids elegidos. Quítalos tú de customers.',
    },
  ],
};
