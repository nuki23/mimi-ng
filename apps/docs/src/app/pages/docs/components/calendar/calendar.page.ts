import type { DocPage } from '../../../../doc-page/doc-page.types';
import { CalendarDemoExample } from './examples/calendar-demo.example';
import { CalendarFillExample } from './examples/calendar-fill.example';
import { CalendarLimitsExample } from './examples/calendar-limits.example';
import { CalendarRangeExample } from './examples/calendar-range.example';
// El código de cada ejemplo se importa también como texto: la pestaña Código muestra el
// archivo real. TypeScript todavía no tipa los import attributes (spec, sección 10).
// @ts-expect-error
import demoSource from './examples/calendar-demo.example' with { loader: 'text' };
// @ts-expect-error
import fillSource from './examples/calendar-fill.example' with { loader: 'text' };
// @ts-expect-error
import limitsSource from './examples/calendar-limits.example' with { loader: 'text' };
// @ts-expect-error
import rangeSource from './examples/calendar-range.example' with { loader: 'text' };

/** La página de Calendar (0.13.0, N 75), con la plantilla de página. */
export const CALENDAR_PAGE: DocPage = {
  name: 'Calendar',
  lead: 'Un mes a la vista para elegir un día o mostrar un periodo, siempre abierto en la página.',
  purpose: 'Muestra un mes para elegir un día o un periodo, sin botón ni panel',
  whenToUse: [
    'Una agenda o una reserva, con el calendario siempre a la vista',
    'Un panel lateral que filtra por día',
  ],
  whenNotToUse: [
    { when: 'Una fecha dentro de un formulario', use: ['date-picker'] },
    { when: 'Un periodo dentro de un formulario', use: ['date-range'] },
  ],
  keywords: ['calendario', 'mes', 'agenda', 'reserva', 'fecha', 'día'],
  demo: {
    id: 'demo',
    title: '',
    sentence: 'Un día elegido, con `[(value)]`. El título cambia a la vista de meses y de años.',
    component: CalendarDemoExample,
    source: demoSource as string,
  },
  install: 'calendar',
  usage: {
    code: [
      "import { MimiCalendar, type MimiDate } from '@/components/ui/calendar';",
      '',
      '@Component({',
      "  selector: 'app-agenda',",
      '  imports: [MimiCalendar],',
      '  template: `<mimi-calendar [(value)]="day" />`,',
      '})',
      'export class AgendaComponent {',
      "  day = signal<MimiDate | null>('2026-09-30');",
      '}',
    ].join('\n'),
    note: "La fecha es una cadena ISO sin hora (`'2026-09-30'`), como en [Date Picker](/docs/components/date-picker).",
  },
  examples: {
    variants: [
      {
        id: 'range',
        title: 'Un periodo',
        sentence:
          'Con `mode="range"` pinta de `[rangeStart]` a `[rangeEnd]`; `(selected)` da cada día y tú decides el periodo.',
        component: CalendarRangeExample,
        source: rangeSource as string,
      },
    ],
    states: [
      {
        id: 'limits',
        title: 'Días no disponibles',
        sentence: 'Entre `minDate` y `maxDate`, y sin fines de semana con `[isDateDisabled]`.',
        component: CalendarLimitsExample,
        source: limitsSource as string,
      },
    ],
    custom: [
      {
        id: 'fill',
        title: 'A todo el ancho',
        sentence:
          'Con `fill`, los días se reparten el ancho; `[weekStart]="7"` empieza en domingo.',
        component: CalendarFillExample,
        source: fillSource as string,
      },
    ],
  },
  accessibility: {
    points: [
      'La cuadrícula lleva el nombre del mes y es una sola parada de Tab: ← y → mueven un día, ↑ y ↓ una semana.',
      'Inicio y Fin van al principio y al fin de la semana; Re Pág y Av Pág, un mes, y con Mayús, un año. Enter o Espacio eligen.',
      'Cada día se lee completo («30 de septiembre de 2026»); hoy lleva `aria-current="date"`.',
      'Los días no disponibles se anuncian así y reciben el foco, pero no se eligen. El cambio de mes se anuncia.',
      'En un documento de derecha a izquierda, ← y → se invierten.',
    ],
  },
  api: {
    inputs: [
      {
        name: 'value',
        type: "MimiDate | null ('2026-09-30')",
        default: 'null',
        description: 'El día elegido, como cadena ISO sin hora. Con `[(value)]`.',
      },
      {
        name: 'mode',
        type: "'single' | 'range'",
        default: "'single'",
        description: '`range` pinta el periodo y no cambia `value`: el periodo lo llevas tú.',
      },
      {
        name: 'rangeStart, rangeEnd',
        type: 'MimiDate | null',
        default: 'null',
        description: 'El periodo que se pinta con `mode="range"`.',
      },
      {
        name: 'minDate, maxDate',
        type: 'MimiDate | null',
        default: 'null',
        description: 'Primera y última fecha elegibles, incluidas.',
      },
      {
        name: 'isDateDisabled',
        type: '(date: MimiDate) => boolean',
        default: 'null',
        description: 'Fechas que no se pueden elegir (fines de semana, feriados).',
      },
      {
        name: 'locale',
        type: 'string',
        default: 'LOCALE_ID',
        description: 'Idioma de los nombres y del primer día de la semana.',
      },
      {
        name: 'weekStart',
        type: '1 … 7',
        default: 'el del idioma',
        description: 'Primer día de la semana (1 = lunes, 7 = domingo).',
      },
      {
        name: 'fill',
        type: 'boolean',
        default: 'false',
        description: 'Ocupa todo el ancho: las columnas se reparten el espacio.',
      },
      {
        name: 'size',
        type: "'sm' | 'md' | 'lg'",
        default: "'md' (o el del contenedor con mimiSize)",
        description: 'Tamaño de las celdas.',
      },
      {
        name: 'class',
        type: 'string',
        default: "''",
        description: 'Clases del calendario, mezcladas con `cn()`: las tuyas ganan.',
      },
    ],
    outputs: [
      {
        name: 'selected',
        type: 'MimiDate',
        description: 'Se eligió un día disponible, con el puntero, Enter o Espacio.',
      },
    ],
    dataAttributes: ['data-view', 'data-fill'],
  },
  texts: [
    {
      constant: 'MIMI_CALENDAR_TEXT_ES',
      provider: 'provideMimiCalendarText',
      path: 'calendar/calendar-texts',
      note: 'los del calendario, el Date Picker y el Date Range',
    },
  ],
  tokens: 'date',
  related: [
    {
      name: 'Date Picker',
      path: '/docs/components/date-picker',
      text: 'El mismo calendario, detrás de un botón y con formularios.',
    },
    {
      name: 'Date Range',
      path: '/docs/components/date-range',
      text: 'Un periodo completo, con atajos.',
    },
  ],
};
