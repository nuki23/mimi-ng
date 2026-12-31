// Los datos de la guía de Tamaños (R.1 y R.8; la guía, en `sizes.es.ts`).

/** Una fila de la escala: lo que vale cada variable en cada tamaño. */
export interface SizeScaleRow {
  /** Variable del tema (sin `--mimi-`). */
  variable: string;
  what: string;
  sm: string;
  md: string;
  lg: string;
}

/**
 * La escala común (`theme-base.css`, bloques `[data-size]`). La compara con el CSS
 * `sizes-page.spec.ts`: si el tema cambia y esto no, la prueba falla.
 */
export const SIZE_SCALE: readonly SizeScaleRow[] = [
  {
    variable: 'size-height',
    what: 'Alto de un control',
    sm: '2.125rem',
    md: '2.75rem',
    lg: '3.125rem',
  },
  { variable: 'size-px', what: 'Relleno horizontal', sm: '0.75rem', md: '1rem', lg: '1.5rem' },
  {
    variable: 'size-text',
    what: 'Tamaño del texto',
    sm: '0.8125rem',
    md: '0.875rem',
    lg: '0.9375rem',
  },
  { variable: 'size-icon', what: 'Ícono', sm: '0.875rem', md: '1rem', lg: '1.125rem' },
  {
    variable: 'size-gap',
    what: 'Hueco entre ícono y texto',
    sm: '0.375rem',
    md: '0.5rem',
    lg: '0.5rem',
  },
];

/** Una fila de «qué cambia en cada componente». */
export interface SizeComponentRow {
  component: string;
  /** Qué medida cambia con el tamaño, `sm / md / lg`. */
  changes: string;
}

export const SIZE_COMPONENTS: readonly SizeComponentRow[] = [
  {
    component:
      'Button, Input, Input Group, Textarea, Select, Combobox, Number Input, Password, Input Mask, Tags Input, Date Picker, Date Range, Time Picker, Color Picker',
    changes:
      'Alto 34 / 44 / 50 px (Textarea, su alto mínimo): quedan alineados al píxel. Texto de 13,5 / 14,5 / 16 px. Button cambia además el relleno (14 / 18 / 24 px).',
  },
  { component: 'Avatar', changes: 'Diámetro 32 / 40 / 56 px y texto de las iniciales.' },
  { component: 'Switch', changes: 'Pista 32×18 / 38×22 / 44×26 px.' },
  { component: 'Checkbox', changes: 'Casilla 18 / 22 / 26 px.' },
  { component: 'Badge', changes: 'Alto 18 / 22 / 26 px, relleno y texto (11 / 12 / 12 px).' },
  {
    component: 'Chip',
    changes:
      'Alto 22 / 26 / 30 px y texto 12 / 13 / 14 px. Dentro de un Combobox o Tags Input toma su tamaño.',
  },
  {
    component: 'Tabs',
    changes: 'Alto 34 / 44 / 50 px, el de un campo; pestaña en píldora 24 / 34 / 40 px.',
  },
  {
    component: 'Toggle Group',
    changes:
      'Alto 34 / 44 / 50 px, el de un campo; botón 24 / 34 / 40 px, relleno y texto (12,5 / 13,5 / 13,5 px).',
  },
  {
    component: 'Pagination, Progress',
    changes:
      'Pagination: alto 34 / 44 / 50 px, el de un campo; botón 24 / 34 / 40 px e ícono 16 / 18 / 20 px (en el pie de Data Table, `sm`). Progress: barra de 4 / 8 / 12 px y círculo de 44 / 76 / 96 px.',
  },
  {
    component: 'Toast',
    changes:
      'Ancho 288 / 340 / 400 px y alto mínimo. `provideMimiToast({ size })` para todos, `size` por aviso.',
  },
  {
    component: 'Dialog',
    changes: 'Ancho 360 / 420 / 560 px (`size` en `service.open` y en `mimi-dialog`).',
  },
  {
    component: 'Confirm',
    changes:
      'Los anchos de Dialog, con `sm` por defecto (`size` en las opciones). `--mimi-confirm-width` gana si lo defines.',
  },
  {
    component: 'Card',
    changes:
      'Relleno de las piezas 16 / 24 / 32 px y hueco entre ellas 12 / 16 / 20 px; los controles de dentro toman el mismo tamaño.',
  },
  {
    component: 'Input OTP',
    changes:
      'Casilla 34 / 44 / 50 px, el alto de un campo; texto 16 / 18 / 20 px y hueco 6 / 8 / 10 px.',
  },
  {
    component: 'File Upload',
    changes:
      'Zona: alto mínimo 136 / 176 / 216 px, relleno 12 / 16 / 24 px, ícono 40 / 48 / 56 px y textos (título 13,5 / 14,5 / 16 px, ayuda 12 / 12,5 / 13,5 px). La lista de archivos no cambia.',
  },
  { component: 'Slider', changes: 'Pista 4 / 8 / 8 px y pulgar 16 / 24 / 24 px.' },
  { component: 'Rating', changes: 'Estrella 16 / 20 / 24 px.' },
  {
    component: 'Toolbar',
    changes: 'Alto 34 / 44 / 50 px, el de un campo; botón 24 / 34 / 40 px e ícono 16 / 18 / 20 px.',
  },
  {
    component: 'Calendar, Date Picker, Date Range',
    changes: 'Celda del día 32 / 36 / 40 px y botones de navegación 28 / 30 / 34 px.',
  },
  {
    component: 'Dropdown Menu, Context Menu',
    changes: 'Alto del ítem 34 / 40 / 46 px y texto 13,5 / 14,5 / 16 px.',
  },
  {
    component: 'Select, Combobox, Time Picker, Date Range',
    changes:
      'En su lista: alto de la opción, del buscador y del atajo 34 / 40 / 46 px, texto 13,5 / 14,5 / 16 px e ícono 14 / 16 / 18 px. En la hoja del teléfono, 44 px como mínimo.',
  },
  {
    component: 'Command',
    changes: 'Buscador 34 / 44 / 50 px, ítem 34 / 40 / 46 px y texto 13,5 / 14,5 / 16 px.',
  },
  { component: 'Tree', changes: 'Fila 34 / 40 / 46 px y texto 13 / 14 / 15,5 px.' },
  {
    component: 'Sidebar',
    changes: 'Ítem 34 / 40 / 46 px, texto 13 / 14 / 15,5 px y ancho plegada 55 / 61 / 67 px.',
  },
  {
    component: 'Sortable List',
    changes: 'Alto mínimo del ítem 44 / 56 / 68 px y separación 6 / 8 / 10 px.',
  },
  {
    component: 'Data Table',
    changes:
      '`size` fija la base: texto (12 / 13 / 14 px), controles y alto de fila (34 / 42 / 50 px) y de cabecera (32 / 38 / 44 px). `density` solo ajusta el relleno sobre esa base: `compact` resta 4px a la fila (2px a la cabecera) y `comfortable` suma 8px (4px).',
  },
  {
    component: 'Table',
    changes:
      '`size` en `mimiTable`: alto de fila (34 / 42 / 50 px) y de cabecera (32 / 38 / 44 px), como Data Table.',
  },
  {
    component: 'Loading',
    changes:
      'Anillo 20 / 28 / 40 px y texto 12 / 14 / 16 px (`mimiBlockSize` o `size` en `show()`).',
  },
  {
    component: 'Tooltip',
    changes:
      'Texto 11,5 / 12,5 / 13,5 px y relleno. Toma el tamaño del contenedor del disparador; `mimiTooltipSize` lo fija.',
  },
  { component: 'Popover', changes: 'Ancho 260 / 300 / 360 px.' },
  {
    component: 'Accordion',
    changes:
      'Cabecera 44 / 52 / 60 px, relleno 12 / 16 / 20 px, título 13,5 / 14,5 / 16 px y contenido 13 / 13,5 / 15 px.',
  },
  {
    component: 'Stepper',
    changes:
      'Círculo 28 / 32 / 40 px, número 12 / 13 / 15 px, título 12,5 / 13 / 15 px y texto de debajo 11 / 11,5 / 13 px.',
  },
  {
    component: 'Empty',
    changes:
      'Relleno 24 / 32 / 48 px, círculo del ícono 36 / 44 / 52 px, título 15 / 16 / 18 px y texto 13 / 14 / 15 px.',
  },
  {
    component: 'Radio Group',
    changes: 'Círculo 18 / 22 / 26 px (el de Checkbox) y texto 13 / 14 / 15 px.',
  },
];

/** Cómo se pide un tamaño (los tres modos). */
export const SIZE_HOW = [
  '<!-- 1. En un control -->',
  '<button mimiBtn size="sm">Guardar</button>',
  '<mimi-select size="lg">',
  '  <mimi-option value="admin">Admin</mimi-option>',
  '</mimi-select>',
  '',
  '<!-- 2. En un contenedor: todos los controles de dentro, sin repetirlo. Necesita el import -->',
  "<!--    import { MimiSizeScope } from '@/components/ui/utils/size'; -->",
  '<form mimiSize="sm">',
  '  <input mimiInput />',
  '  <mimi-select>',
  '    <mimi-option value="admin">Admin</mimi-option>',
  '  </mimi-select>',
  '  <button mimiBtn>Enviar</button>',
  '</form>',
  '',
  '<!-- 3. Con CSS, en cualquier contenedor: lo hereda todo lo de dentro -->',
  '<section data-size="lg">…</section>',
].join('\n');

/** Cambiar una medida en una zona: lo que llega y lo que no. */
export const SIZE_ZONE = [
  '<!-- Llega: el contenedor lleva data-size (o mimiSize) -->',
  '<section data-size="md" style="--mimi-button-height: 2.25rem">',
  '  <button mimiBtn>Guardar</button>',
  '</section>',
  '',
  '<!-- No llega: sin data-size, el botón usa la medida calculada en :root -->',
  '<section style="--mimi-button-height: 2.25rem">…</section>',
].join('\n');
