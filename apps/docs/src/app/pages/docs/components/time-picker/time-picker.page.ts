import type { DocPage } from '../../../../doc-page/doc-page.types';
import { TimePickerDemoExample } from './examples/time-picker-demo.example';
import { TimePickerLocaleExample } from './examples/time-picker-locale.example';
import { TimePickerPhoneExample } from './examples/time-picker-phone.example';
import { TimePickerSizesExample } from './examples/time-picker-sizes.example';
import { TimePickerStatesExample } from './examples/time-picker-states.example';
// El código de cada ejemplo se importa también como texto: la pestaña Código muestra el
// archivo real. TypeScript todavía no tipa los import attributes (spec, sección 10).
// @ts-expect-error
import demoSource from './examples/time-picker-demo.example' with { loader: 'text' };
// @ts-expect-error
import localeSource from './examples/time-picker-locale.example' with { loader: 'text' };
// @ts-expect-error
import phoneSource from './examples/time-picker-phone.example' with { loader: 'text' };
// @ts-expect-error
import sizesSource from './examples/time-picker-sizes.example' with { loader: 'text' };
// @ts-expect-error
import statesSource from './examples/time-picker-states.example' with { loader: 'text' };

/** La página de Time Picker, con la plantilla de página. */
export const TIME_PICKER_PAGE: DocPage = {
  name: 'Time Picker',
  lead: 'Un botón con la hora que abre un panel con una columna por parte: horas, minutos y, en 12 horas, a. m. o p. m.',
  purpose: 'Elige una hora del día y la guarda en 24 horas, se vea como se vea',
  whenToUse: [
    'La hora de una cita, de una alarma o de apertura',
    'Horas con límites o de 15 en 15 minutos',
  ],
  whenNotToUse: [
    { when: 'Un día del calendario', use: ['date-picker'] },
    { when: 'Una duración, como «3 horas»', use: ['number-input'] },
  ],
  keywords: ['hora', 'reloj', 'horario', 'minutos', 'cita', 'am pm'],
  demo: {
    id: 'demo',
    title: '',
    sentence:
      'En horario de atención y cada 15 minutos, con `minTime`, `maxTime` y `minuteStep`. El valor es «HH:mm».',
    component: TimePickerDemoExample,
    source: demoSource as string,
  },
  install: 'time-picker',
  usage: {
    code: [
      "import { type MimiTime, MimiTimePicker } from '@/components/ui/time-picker';",
      '',
      '@Component({',
      '  imports: [MimiTimePicker],',
      '  template: `<mimi-time-picker aria-label="Alarma" [(value)]="alarm" />`,',
      '})',
      'export class AlarmComponent {',
      "  alarm = signal<MimiTime | null>('07:30');",
      '}',
    ].join('\n'),
    note: "La hora es una cadena `'HH:mm'` en 24 horas (`'07:30'`), aunque se muestre en 12.",
  },
  examples: {
    sizes: [
      {
        id: 'sizes',
        title: 'Tamaños',
        sentence: '`size` cambia el alto del botón (34, 44 o 50 px), como Input y Date Picker.',
        component: TimePickerSizesExample,
        source: sizesSource as string,
      },
    ],
    // El formato de 12 o 24 horas, en su propia categoría (M.41): antes iba en «Avanzado».
    variants: [
      {
        id: 'locale',
        title: '12 o 24 horas',
        sentence:
          'El idioma decide el formato; `hourCycle` lo fija. En 12 horas aparece la columna a. m. / p. m.',
        component: TimePickerLocaleExample,
        source: localeSource as string,
      },
    ],
    states: [
      {
        id: 'states',
        title: 'Estados',
        sentence:
          'Deshabilitado, solo lectura (se enfoca, pero no abre el panel) y con error, como lo deja un formulario.',
        component: TimePickerStatesExample,
        source: statesSource as string,
      },
    ],
    advanced: [
      {
        id: 'phone',
        title: 'En el teléfono',
        sentence:
          'Debajo de 640 px el panel se abre en una hoja inferior; `presentation="sheet"` la pide aquí.',
        component: TimePickerPhoneExample,
        source: phoneSource as string,
      },
    ],
  },
  forms: 'time-picker',
  accessibility: {
    points: [
      'Nómbralo con un `<label for>`, `aria-label` o `aria-labelledby`.',
      'El botón abre un diálogo con el foco en la hora elegida; Escape cierra y el foco vuelve al botón.',
      'Cada columna es una lista (`listbox`) con su nombre y una sola parada de Tab: Tab pasa de horas a minutos.',
      '↑ y ↓ mueven y eligen; Inicio y Fin van a la primera y a la última; Enter cierra.',
      'Las horas fuera de `minTime` y `maxTime` se anuncian como no disponibles y las flechas las saltan.',
    ],
    more: [
      'Con `readonly`, el botón se enfoca y lleva `aria-disabled` (un botón no admite `aria-readonly`), pero no abre el panel.',
    ],
  },
  api: {
    inputs: [
      {
        name: 'value',
        type: "MimiTime | null ('07:30')",
        default: 'null',
        description: 'La hora elegida, `HH:mm` en 24 horas. Con `[(value)]` o un formulario.',
      },
      {
        name: 'minTime, maxTime',
        type: 'MimiTime',
        default: '—',
        description: 'Primera y última hora elegibles, incluidas.',
      },
      {
        name: 'minuteStep',
        type: 'number',
        default: '5',
        description: 'Cada cuántos minutos hay una opción.',
      },
      {
        name: 'hourCycle',
        type: '12 | 24',
        default: 'el del idioma',
        description: 'Formato del botón y de la columna de horas.',
      },
      {
        name: 'locale',
        type: 'string',
        default: 'LOCALE_ID',
        description: 'Idioma del formato y de los nombres de a. m. y p. m.',
      },
      {
        name: 'placeholder',
        type: 'string',
        default: "''",
        description: 'Texto del botón cuando no hay hora.',
      },
      {
        name: 'size',
        type: "'sm' | 'md' | 'lg'",
        default: "'md' (o el del contenedor con mimiSize)",
        description: 'Alto del botón: el mismo que Input.',
      },
      {
        name: 'disabled',
        type: 'boolean',
        default: 'false',
        description: 'No se puede abrir. Un formulario lo pasa solo.',
      },
      {
        name: 'readonly',
        type: 'boolean',
        default: 'false',
        description: 'La hora se ve y se enfoca, pero no cambia ni abre el panel.',
      },
      {
        name: 'invalid, touched, dirty, required',
        type: 'boolean',
        default: 'false',
        description:
          'Los pasa el formulario. El error se muestra si es inválido y se tocó o modificó.',
      },
      {
        name: 'presentation',
        type: "'auto' | 'popover' | 'sheet' | 'fullscreen'",
        default: "'auto'",
        description: 'Cómo se abre. `auto`: hoja inferior debajo de 640 px y panel desde ahí.',
      },
      {
        name: 'sheetTitle',
        type: 'string',
        default: '—',
        description:
          'Título de la hoja. Por defecto, el `aria-label` o el texto del `<label for>`.',
      },
      {
        name: 'id, aria-label, aria-labelledby',
        type: 'string',
        default: '—',
        description: 'Los del botón: `id` para un `<label for>` externo, o el nombre accesible.',
      },
      {
        name: 'class, panelClass',
        type: 'string',
        default: "''",
        description: 'Clases del botón y del panel, mezcladas con `cn()`: las tuyas ganan.',
      },
    ],
    outputs: [
      {
        name: 'touch',
        type: 'void',
        description: 'Se cerró el panel: el formulario marca el campo como tocado.',
      },
    ],
    dataAttributes: ['data-state', 'data-invalid', 'data-disabled', 'data-placeholder'],
  },
  texts: [
    {
      constant: 'MIMI_TIME_PICKER_TEXT_ES',
      provider: 'provideMimiTimePickerText',
      path: 'time-picker/time-picker-texts',
      note: 'el nombre del panel y de cada columna',
    },
  ],
  tokens: 'timePicker',
  playground: {
    inputs: ['size', 'disabled'],
    code: '<mimi-time-picker placeholder="Elige una hora"{attrs} [(value)]="time" />',
  },
  related: [
    {
      name: 'Date Picker',
      path: '/docs/components/date-picker',
      text: 'El mismo botón y el mismo panel, para una fecha.',
    },
  ],
};
