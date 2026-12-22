import type { BlockPage } from './block-page.types';
import { pageFiles, pageInfo } from './page-code';
// Los archivos reales del Block, como texto (spec 10: TypeScript no tipa los import attributes).
// @ts-expect-error
import tsSource from '@/blocks/dashboard-01/dashboard-01' with { loader: 'text' };
// @ts-expect-error
import htmlSource from '@/blocks/dashboard-01/dashboard-01.html' with { loader: 'text' };

/** El Block dashboard-01, como configuración (1.0-20; D-6). */
export const DASHBOARD_01_BLOCK: BlockPage = {
  name: 'dashboard-01',
  kind: 'page',
  description:
    'La pantalla de inicio de una aplicación: menú lateral (un Sheet en el teléfono), saludo, cuatro métricas, los ingresos por mes, la actividad y los clientes recientes.',
  purpose: 'Da la pantalla de inicio de una aplicación, con menú lateral, métricas y actividad',
  whenToUse: [
    'Empezar un panel de administración o el inicio de un producto SaaS',
    'Ver de un vistazo cómo va un negocio',
  ],
  whenNotToUse: [
    { when: 'Solo hace falta el menú lateral', use: ['sidebar'] },
    { when: 'Gestionar una lista de registros', use: ['table-01'] },
  ],
  keywords: ['panel', 'dashboard', 'métricas', 'administración', 'inicio', 'kpi'],
  usage: {
    note: 'Es tu página: pega la línea en tus rutas y dale tus datos con sus entradas (sin ellas, los del ejemplo). El menú cambia `[(active)]`: conéctalo a tus rutas. Los números son fijos y la actividad es una lista: cuando lleguen Number Ticker y Timeline, puedes cambiarlos.',
    code: [
      '// app.routes.ts (la línea que te da ng g mimi)',
      pageInfo('dashboard-01').routeLine,
      '',
      '// O dentro de otra página tuya, con tus datos:',
      '<app-dashboard-page [stats]="stats" [customers]="recent" (newCustomer)="create()" />',
    ].join('\n'),
  },
  accessibility: [
    'Un solo `h1`; cada tarjeta, un `h2` que nombra su región o su tabla.',
    'El menú es un `nav` con nombre; el activo lleva `aria-current="page"`. En el teléfono, «Open menu» abre un Sheet: el foco entra y vuelve al botón al cerrar.',
    'Las barras de ingresos son decorativas; sus valores van en una lista para los lectores.',
    'Cargando, la pantalla queda inerte y con `aria-busy`, y se anuncia.',
  ],
  components: ['card', 'table', 'sheet', 'avatar', 'badge', 'button'],
  // Como los genera ng g mimi dashboard-01 (B.11).
  files: pageFiles('dashboard-01', tsSource as string, htmlSource as string),
  states: [
    { id: 'empty', label: 'Sin clientes ni actividad' },
    { id: 'loading', label: 'Cargando' },
  ],
  inputs: [
    {
      name: 'stats',
      type: 'Dashboard01Stat[]',
      default: 'las del ejemplo',
      description: 'label, value (con formato), change y tone.',
    },
    {
      name: 'revenue',
      type: 'Dashboard01Month[]',
      default: 'el del ejemplo',
      description: 'month y value (en miles).',
    },
    {
      name: 'customers',
      type: 'Dashboard01Customer[]',
      default: 'los del ejemplo',
      description: 'id, name, plan, status y mrr.',
    },
    {
      name: 'activity',
      type: 'Dashboard01Activity[]',
      default: 'la del ejemplo',
      description: 'id, who, what y when.',
    },
    {
      name: 'nav',
      type: 'Dashboard01NavGroup[]',
      default: 'el del ejemplo',
      description: 'Grupos del menú con sus ítems.',
    },
    { name: 'active', type: 'string', default: "'home'", description: 'Ítem activo: [(active)].' },
    {
      name: 'user',
      type: '{ name, role }',
      default: 'Ana Torres',
      description: 'Quién usa la app (saludo y pie del menú).',
    },
    { name: 'appName', type: 'string', default: "'Mimi Sales'", description: 'Nombre del menú.' },
    { name: 'currency', type: 'string', default: "'USD'", description: 'Moneda del MRR.' },
    {
      name: 'loading',
      type: 'boolean',
      default: 'false',
      description: 'Mientras cargan los datos: todo inerte.',
    },
    { name: 'class', type: 'string', default: "''", description: 'Se mezcla con cn().' },
  ],
  outputs: [
    { name: 'newCustomer', type: 'void', default: '—', description: '«New customer».' },
    {
      name: 'viewAllCustomers',
      type: 'void',
      default: '—',
      description: '«View all» de los clientes recientes.',
    },
    { name: 'activeChange', type: 'string', default: '—', description: 'Se eligió otro ítem.' },
  ],
};
