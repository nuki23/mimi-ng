import { inject } from '@angular/core';
import { type SiteLocale, SITE_LOCALE } from '../../../i18n/locale';

/** Las vistas de la app de ejemplo, en el orden en que pasan. */
export type DemoView = 'panel' | 'project' | 'calendar' | 'team' | 'settings';
export const DEMO_VIEWS: readonly DemoView[] = ['panel', 'project', 'calendar', 'team', 'settings'];

export type OrderState = 'paid' | 'pending' | 'draft';
export type MemberState = 'active' | 'away' | 'invited';
export type Priority = 'P1' | 'P2' | 'P3';

export interface DemoTask {
  readonly tags: readonly string[];
  readonly title: string;
  readonly priority: Priority;
  /** La fecha, `AAAA-MM-DD`: se escribe en el idioma de la página. */
  readonly date: string;
  readonly who: string;
}

const ES = {
  views: {
    panel: 'Panel',
    project: 'Proyecto',
    calendar: 'Calendario',
    team: 'Equipo',
    settings: 'Ajustes',
  } as Record<DemoView, string>,
  viewsLabel: 'Vistas del ejemplo',
  pause: 'Pausar el cambio de vista',
  play: 'Reanudar el cambio de vista',
  /** El pie: los componentes que usa la demo (lo comprueba `home-demo.spec.ts`). */
  made: ['Todo lo que ves arriba son componentes de Mimi en tamaño', 'y'],
  locale: 'es-CO',
  /** La semana desde el lunes, como en el diseño (en es-CO empieza el domingo). */
  weekStart: 1,
  panel: {
    overline: 'Resumen',
    live: 'En vivo',
    title: 'Ventas de la tienda',
    text: 'Pedidos, clientes y devoluciones de esta semana.',
    search: 'Buscar pedidos',
    alerts: 'Avisos, 3 sin leer',
    alertsToast: 'Tienes 3 avisos sin leer',
    range: 'Periodo',
    periods: { week: 'Semana', month: 'Mes', year: 'Año' },
    dates: 'Fechas del informe',
    download: 'Descargar',
    downloaded: 'Informe descargado',
    kpis: [
      { label: 'Ingresos', value: '$ 48,2 M', note: '+12,4 %', tone: 'success', icon: 'dollar' },
      { label: 'Pedidos', value: '1.284', note: '+8,2 %', tone: 'success', icon: 'cart' },
      {
        label: 'Clientes nuevos',
        value: '312',
        note: 'En vivo',
        tone: 'primary',
        icon: 'user-plus',
      },
      { label: 'Devoluciones', value: '2,4 %', note: 'Bajo', tone: 'success', icon: 'rotate-ccw' },
    ],
    chart: 'Ventas por semana',
    unit: 'millones de pesos',
    orders: 'Pedidos recientes',
    customer: 'Cliente',
    state: 'Estado',
    total: 'Total',
    states: { paid: 'Pagado', pending: 'Pendiente', draft: 'Borrador' } as Record<
      OrderState,
      string
    >,
    none: 'Ningún pedido con ese nombre.',
    found: ['pedido', 'pedidos'],
  },
  project: {
    title: 'Lanzamiento de la app',
    summary: (total: number, doing: number) =>
      `${total} ${total === 1 ? 'tarea' : 'tareas'} · ${doing} en curso`,
    filter: 'Solo urgentes',
    shown: (n: number) => `${n} ${n === 1 ? 'tarea' : 'tareas'} a la vista`,
    add: 'Nueva tarea',
    added: 'Tarea nueva',
    addedTo: (task: string, column: string) => `${task}, en ${column}`,
    addedTag: 'idea',
    columns: [
      {
        name: 'Ideas',
        tasks: [
          {
            tags: ['diseño', 'web'],
            title: 'Pantalla de bienvenida con pasos',
            priority: 'P2',
            date: '2026-12-14',
            who: 'LM',
          },
          {
            tags: ['investigación'],
            title: 'Entrevistas con 5 clientes',
            priority: 'P3',
            date: '2026-12-18',
            who: 'SP',
          },
        ],
      },
      {
        name: 'En diseño',
        tasks: [
          {
            tags: ['móvil'],
            title: 'Menú inferior en el teléfono',
            priority: 'P1',
            date: '2026-12-10',
            who: 'DR',
          },
          {
            tags: ['web'],
            title: 'Página de precios',
            priority: 'P2',
            date: '2026-12-15',
            who: 'LM',
          },
        ],
      },
      {
        name: 'En curso',
        tasks: [
          {
            tags: ['pagos', 'web'],
            title: 'Pago con PSE y tarjeta',
            priority: 'P1',
            date: '2026-12-09',
            who: 'AT',
          },
          {
            tags: ['correo'],
            title: 'Correo de bienvenida',
            priority: 'P3',
            date: '2026-12-12',
            who: 'LM',
          },
        ],
      },
      {
        name: 'Hecho',
        tasks: [
          {
            tags: ['web'],
            title: 'Inicio de sesión con Google',
            priority: 'P2',
            date: '2026-12-05',
            who: 'SP',
          },
        ],
      },
    ] as readonly { name: string; tasks: readonly DemoTask[] }[],
  },
  calendar: {
    title: 'Agenda del equipo',
    text: 'Diciembre de 2026 · 14 reuniones',
    filter: 'Reuniones que se muestran',
    all: 'Todas',
    add: 'Reunión',
    added: 'Reunión nueva',
    addedPlace: 'Sin sala todavía',
    count: ['evento', 'eventos'],
    none: 'Sin reuniones este día.',
    join: 'Unirme',
    joined: 'Te uniste a la reunión',
    move: 'Mover',
    moved: 'Reunión movida al día siguiente',
    details: 'Detalles de la reunión',
    events: [
      {
        time: '9:00',
        end: '10:00',
        title: 'Revisión de diseño',
        place: 'Sala Andes',
        team: 'Diseño',
      },
      {
        time: '11:30',
        end: '12:00',
        title: 'Llamada con cliente',
        place: 'Videollamada',
        team: 'Ventas',
      },
      {
        time: '14:00',
        end: '15:00',
        title: 'Planeación del sprint',
        place: 'Sala Caribe',
        team: 'Desarrollo',
      },
      {
        time: '16:30',
        end: '17:00',
        title: 'Demo del lanzamiento',
        place: 'Auditorio',
        team: 'Todos',
      },
    ],
  },
  team: {
    title: 'Equipo',
    text: '12 personas · 2 invitaciones pendientes',
    export: 'Exportar',
    exported: 'Lista exportada',
    invite: 'Invitar',
    invited: 'Invitación enviada',
    search: 'Buscar por nombre',
    roleFilter: 'Filtrar por rol',
    everyone: 'Todos',
    selected: ['seleccionada', 'seleccionadas'],
    found: ['persona', 'personas'],
    person: 'Persona',
    role: 'Rol',
    state: 'Estado',
    last: 'Última vez',
    people: [
      ['Laura Martínez', 'laura', 'Diseño', 'active', 'Activa', 'hace 5 min'],
      ['Diego Rojas', 'diego', 'Desarrollo', 'active', 'Activo', 'hace 1 h'],
      ['Sofía Pérez', 'sofia', 'Diseño', 'away', 'Ausente', 'ayer'],
      ['Andrés Torres', 'andres', 'Desarrollo', 'active', 'Activo', 'hace 3 h'],
      ['Camila Ríos', 'camila', 'Ventas', 'invited', 'Invitada', '—'],
      ['Mateo Gil', 'mateo', 'Desarrollo', 'invited', 'Invitado', '—'],
      ['Valentina Cruz', 'valentina', 'Desarrollo', 'active', 'Activa', 'hace 2 h'],
      ['Julián Soto', 'julian', 'Diseño', 'active', 'Activo', 'hace 4 h'],
      ['Paula Vega', 'paula', 'Ventas', 'active', 'Activa', 'hace 6 h'],
      ['Tomás Leal', 'tomas', 'Diseño', 'away', 'Ausente', 'ayer'],
      ['Lucía Mora', 'lucia', 'Ventas', 'active', 'Activa', 'hace 20 min'],
      ['Samuel Ortiz', 'samuel', 'Desarrollo', 'active', 'Activo', 'hace 1 h'],
    ] as readonly (readonly [string, string, string, MemberState, string, string])[],
  },
  settings: {
    title: 'Ajustes',
    text: 'Tu perfil y cómo te avisamos.',
    sections: 'Secciones de los ajustes',
    profile: 'Perfil',
    others: [
      { id: 'account', label: 'Cuenta', text: 'Tu contraseña, tus sesiones abiertas y tus datos.' },
      { id: 'alerts', label: 'Avisos', text: 'Qué te avisamos, cuándo y por dónde.' },
      { id: 'billing', label: 'Facturación', text: 'Tu plan, tu tarjeta y tus facturas.' },
    ],
    photo: 'Foto: JPG o PNG, hasta 2 MB',
    change: 'Cambiar',
    changed: 'Foto cambiada',
    name: 'Nombre',
    surname: 'Apellido',
    email: 'Correo',
    zone: 'Zona horaria',
    zones: ['Bogotá (UTC−5)', 'Ciudad de México (UTC−6)', 'Santiago (UTC−3)', 'Madrid (UTC+1)'],
    about: 'Sobre ti',
    aboutValue: 'Diseñadora de producto en Bogotá.',
    alerts: 'Avisos',
    switches: [
      { label: 'Correo semanal', hint: 'Resumen de lo que pasó', on: true },
      { label: 'Avisos en el teléfono', hint: 'Solo lo urgente', on: false },
      { label: 'Menciones', hint: 'Cuando alguien te nombre', on: true },
    ],
    monday: 'Recibir el resumen los lunes',
    volume: 'Volumen de los sonidos',
    cancel: 'Cancelar',
    cancelled: 'Cambios descartados',
    save: 'Guardar cambios',
    saved: 'Cambios guardados',
    savedText: 'Tu perfil ya está al día.',
    domain: 'ejemplo.com',
  },
};

export type DemoText = typeof ES;

const EN: DemoText = {
  views: {
    panel: 'Dashboard',
    project: 'Project',
    calendar: 'Calendar',
    team: 'Team',
    settings: 'Settings',
  },
  viewsLabel: 'Example views',
  pause: 'Pause the view rotation',
  play: 'Resume the view rotation',
  made: ['Everything you see above is made of Mimi components in size', 'and'],
  locale: 'en-US',
  weekStart: 7,
  panel: {
    overline: 'Overview',
    live: 'Live',
    title: 'Store sales',
    text: 'Orders, customers and returns for this week.',
    search: 'Search orders',
    alerts: 'Alerts, 3 unread',
    alertsToast: 'You have 3 unread alerts',
    range: 'Period',
    periods: { week: 'Week', month: 'Month', year: 'Year' },
    dates: 'Report dates',
    download: 'Download',
    downloaded: 'Report downloaded',
    kpis: [
      { label: 'Revenue', value: '$48.2 M', note: '+12.4%', tone: 'success', icon: 'dollar' },
      { label: 'Orders', value: '1,284', note: '+8.2%', tone: 'success', icon: 'cart' },
      { label: 'New customers', value: '312', note: 'Live', tone: 'primary', icon: 'user-plus' },
      { label: 'Returns', value: '2.4%', note: 'Low', tone: 'success', icon: 'rotate-ccw' },
    ],
    chart: 'Sales per week',
    unit: 'millions of pesos',
    orders: 'Recent orders',
    customer: 'Customer',
    state: 'Status',
    total: 'Total',
    states: { paid: 'Paid', pending: 'Pending', draft: 'Draft' },
    none: 'No orders with that name.',
    found: ['order', 'orders'],
  },
  project: {
    title: 'App launch',
    summary: (total, doing) => `${total} ${total === 1 ? 'task' : 'tasks'} · ${doing} in progress`,
    filter: 'Urgent only',
    shown: (n) => `${n} ${n === 1 ? 'task' : 'tasks'} shown`,
    add: 'New task',
    added: 'New task',
    addedTo: (task, column) => `${task}, in ${column}`,
    addedTag: 'idea',
    columns: [
      {
        name: 'Ideas',
        tasks: [
          {
            tags: ['design', 'web'],
            title: 'Welcome screen with steps',
            priority: 'P2',
            date: '2026-12-14',
            who: 'LM',
          },
          {
            tags: ['research'],
            title: 'Interviews with 5 customers',
            priority: 'P3',
            date: '2026-12-18',
            who: 'SP',
          },
        ],
      },
      {
        name: 'In design',
        tasks: [
          {
            tags: ['mobile'],
            title: 'Bottom menu on the phone',
            priority: 'P1',
            date: '2026-12-10',
            who: 'DR',
          },
          {
            tags: ['web'],
            title: 'Pricing page',
            priority: 'P2',
            date: '2026-12-15',
            who: 'LM',
          },
        ],
      },
      {
        name: 'In progress',
        tasks: [
          {
            tags: ['payments', 'web'],
            title: 'Payment by bank and card',
            priority: 'P1',
            date: '2026-12-09',
            who: 'AT',
          },
          {
            tags: ['email'],
            title: 'Welcome email',
            priority: 'P3',
            date: '2026-12-12',
            who: 'LM',
          },
        ],
      },
      {
        name: 'Done',
        tasks: [
          {
            tags: ['web'],
            title: 'Sign in with Google',
            priority: 'P2',
            date: '2026-12-05',
            who: 'SP',
          },
        ],
      },
    ],
  },
  calendar: {
    title: 'Team calendar',
    text: 'December 2026 · 14 meetings',
    filter: 'Meetings shown',
    all: 'All',
    add: 'Meeting',
    added: 'New meeting',
    addedPlace: 'No room yet',
    count: ['event', 'events'],
    none: 'No meetings on this day.',
    join: 'Join',
    joined: 'You joined the meeting',
    move: 'Move',
    moved: 'Meeting moved to the next day',
    details: 'Meeting details',
    events: [
      {
        time: '9:00',
        end: '10:00',
        title: 'Design review',
        place: 'Andes room',
        team: 'Design',
      },
      {
        time: '11:30',
        end: '12:00',
        title: 'Customer call',
        place: 'Video call',
        team: 'Sales',
      },
      {
        time: '14:00',
        end: '15:00',
        title: 'Sprint planning',
        place: 'Caribbean room',
        team: 'Engineering',
      },
      {
        time: '16:30',
        end: '17:00',
        title: 'Launch demo',
        place: 'Auditorium',
        team: 'Everyone',
      },
    ],
  },
  team: {
    title: 'Team',
    text: '12 people · 2 pending invitations',
    export: 'Export',
    exported: 'List exported',
    invite: 'Invite',
    invited: 'Invitation sent',
    search: 'Search by name',
    roleFilter: 'Filter by role',
    everyone: 'Everyone',
    selected: ['selected', 'selected'],
    found: ['person', 'people'],
    person: 'Person',
    role: 'Role',
    state: 'Status',
    last: 'Last seen',
    people: [
      ['Laura Martínez', 'laura', 'Design', 'active', 'Active', '5 min ago'],
      ['Diego Rojas', 'diego', 'Engineering', 'active', 'Active', '1 h ago'],
      ['Sofía Pérez', 'sofia', 'Design', 'away', 'Away', 'yesterday'],
      ['Andrés Torres', 'andres', 'Engineering', 'active', 'Active', '3 h ago'],
      ['Camila Ríos', 'camila', 'Sales', 'invited', 'Invited', '—'],
      ['Mateo Gil', 'mateo', 'Engineering', 'invited', 'Invited', '—'],
      ['Valentina Cruz', 'valentina', 'Engineering', 'active', 'Active', '2 h ago'],
      ['Julián Soto', 'julian', 'Design', 'active', 'Active', '4 h ago'],
      ['Paula Vega', 'paula', 'Sales', 'active', 'Active', '6 h ago'],
      ['Tomás Leal', 'tomas', 'Design', 'away', 'Away', 'yesterday'],
      ['Lucía Mora', 'lucia', 'Sales', 'active', 'Active', '20 min ago'],
      ['Samuel Ortiz', 'samuel', 'Engineering', 'active', 'Active', '1 h ago'],
    ],
  },
  settings: {
    title: 'Settings',
    text: 'Your profile and how we notify you.',
    sections: 'Settings sections',
    profile: 'Profile',
    others: [
      { id: 'account', label: 'Account', text: 'Your password, your open sessions and your data.' },
      { id: 'alerts', label: 'Alerts', text: 'What we tell you about, when and where.' },
      { id: 'billing', label: 'Billing', text: 'Your plan, your card and your invoices.' },
    ],
    photo: 'Photo: JPG or PNG, up to 2 MB',
    change: 'Change',
    changed: 'Photo changed',
    name: 'First name',
    surname: 'Last name',
    email: 'Email',
    zone: 'Time zone',
    zones: ['Bogotá (UTC−5)', 'Mexico City (UTC−6)', 'Santiago (UTC−3)', 'Madrid (UTC+1)'],
    about: 'About you',
    aboutValue: 'Product designer in Bogotá.',
    alerts: 'Alerts',
    switches: [
      { label: 'Weekly email', hint: 'A summary of what happened', on: true },
      { label: 'Alerts on the phone', hint: 'Only what is urgent', on: false },
      { label: 'Mentions', hint: 'When someone names you', on: true },
    ],
    monday: 'Get the summary on Mondays',
    volume: 'Sound volume',
    cancel: 'Cancel',
    cancelled: 'Changes discarded',
    save: 'Save changes',
    saved: 'Changes saved',
    savedText: 'Your profile is up to date.',
    domain: 'example.com',
  },
};

export const DEMO_TEXT: Readonly<Record<SiteLocale, DemoText>> = { es: ES, en: EN };

export function injectDemoText(): DemoText {
  return DEMO_TEXT[inject(SITE_LOCALE)];
}

/** Las personas de las tarjetas, por sus iniciales. */
export const DEMO_PEOPLE: Readonly<Record<string, string>> = {
  LM: 'Laura Martínez',
  DR: 'Diego Rojas',
  SP: 'Sofía Pérez',
  AT: 'Andrés Torres',
};
