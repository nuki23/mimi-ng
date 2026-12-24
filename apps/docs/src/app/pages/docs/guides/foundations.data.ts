/** Paquete de Angular que un componente instala además de los de `ng add`. */
export type FoundationPackage = 'forms' | 'cdk' | 'aria';

/**
 * Qué paquetes llegan con cada componente (contando los componentes y utilidades que trae). Lo
 * compara con el registro de la CLI `foundations-page.spec.ts`: si se agrega un componente y no
 * está aquí, la prueba falla.
 */
export const FOUNDATION_PACKAGES: Record<string, readonly FoundationPackage[]> = {
  accordion: [],
  stepper: [],
  avatar: [],
  badge: [],
  button: [],
  'button-group': [],
  card: [],
  table: [],
  loading: ['cdk'],
  progress: [],
  separator: [],
  skeleton: [],
  empty: [],
  timeline: [],
  'image-preview': ['cdk'],
  sidebar: ['cdk'],
  input: ['forms'],
  'input-group': ['forms'],
  textarea: ['forms'],
  switch: ['forms'],
  checkbox: ['forms'],
  'form-field': ['forms'],
  'number-input': ['forms'],
  'input-mask': ['forms'],
  'input-otp': ['forms'],
  'tags-input': ['forms', 'cdk'],
  slider: ['forms', 'cdk'],
  password: ['forms', 'cdk'],
  popover: ['cdk'],
  sheet: ['cdk'],
  tooltip: ['cdk'],
  dialog: ['cdk'],
  confirm: ['cdk'],
  toast: ['cdk'],
  toolbar: ['cdk'],
  'toggle-group': ['forms', 'cdk'],
  'radio-group': ['forms', 'cdk'],
  'scroll-area': [],
  select: ['forms', 'cdk', 'aria'],
  combobox: ['forms', 'cdk', 'aria'],
  command: ['cdk', 'aria'],
  'data-table': ['forms', 'cdk', 'aria'],
  calendar: ['cdk'],
  'date-picker': ['forms', 'cdk'],
  'date-range': ['forms', 'cdk'],
  'time-picker': ['forms', 'cdk'],
  rating: ['forms', 'cdk'],
  'file-upload': ['forms', 'cdk'],
  'color-picker': ['forms', 'cdk'],
  tree: ['forms', 'cdk'],
  'sortable-list': ['cdk'],
  'dropdown-menu': ['cdk', 'aria'],
  'context-menu': ['cdk', 'aria'],
  tabs: ['cdk', 'aria'],
  pagination: ['forms', 'cdk', 'aria'],
};

/** Los `provide…` de textos de la página (los comprueba la prueba contra ui-core). */
export const FOUNDATION_TEXTS = [
  {
    component: 'FormField',
    provider: 'provideMimiErrorMessages',
    spanish: 'MIMI_ERROR_MESSAGES_ES',
    file: 'form-field/error-messages',
  },
  {
    component: 'Select',
    provider: 'provideMimiSelectText',
    spanish: 'MIMI_SELECT_TEXT_ES',
    file: 'select/select-texts',
  },
  {
    component: 'Dialog',
    provider: 'provideMimiDialogText',
    spanish: 'MIMI_DIALOG_TEXT_ES',
    file: 'dialog/dialog-texts',
  },
  {
    component: 'Confirm',
    provider: 'provideMimiConfirmText',
    spanish: 'MIMI_CONFIRM_TEXT_ES',
    file: 'confirm/confirm-texts',
  },
  {
    component: 'Toast',
    provider: 'provideMimiToastText',
    spanish: 'MIMI_TOAST_TEXT_ES',
    file: 'toast/toast-texts',
  },
  {
    component: 'Number Input',
    provider: 'provideMimiNumberInputText',
    spanish: 'MIMI_NUMBER_INPUT_TEXT_ES',
    file: 'number-input/number-input-texts',
  },
  {
    component: 'Password',
    provider: 'provideMimiPasswordText',
    spanish: 'MIMI_PASSWORD_TEXT_ES',
    file: 'password/password-texts',
  },
  {
    component: 'Tags Input',
    provider: 'provideMimiTagsInputText',
    spanish: 'MIMI_TAGS_INPUT_TEXT_ES',
    file: 'tags-input/tags-input-texts',
  },
  {
    component: 'Chip (Tags Input y Combobox)',
    provider: 'provideMimiChipText',
    spanish: 'MIMI_CHIP_TEXT_ES',
    file: 'chip/chip-texts',
  },
  {
    component: 'Combobox',
    provider: 'provideMimiComboboxText',
    spanish: 'MIMI_COMBOBOX_TEXT_ES',
    file: 'combobox/combobox-texts',
  },
  {
    component: 'Command',
    provider: 'provideMimiCommandText',
    spanish: 'MIMI_COMMAND_TEXT_ES',
    file: 'command/command-texts',
  },
  {
    component: 'Data Table',
    provider: 'provideMimiDataTableText',
    spanish: 'MIMI_DATA_TABLE_TEXT_ES',
    file: 'data-table/data-table-texts',
  },
  {
    component: 'Calendario, Date Picker y Date Range',
    provider: 'provideMimiCalendarText',
    spanish: 'MIMI_CALENDAR_TEXT_ES',
    file: 'calendar/calendar-texts',
  },
  {
    component: 'Time Picker',
    provider: 'provideMimiTimePickerText',
    spanish: 'MIMI_TIME_PICKER_TEXT_ES',
    file: 'time-picker/time-picker-texts',
  },
  {
    component: 'Rating',
    provider: 'provideMimiRatingText',
    spanish: 'MIMI_RATING_TEXT_ES',
    file: 'rating/rating-texts',
  },
  {
    component: 'Timeline',
    provider: 'provideMimiTimelineText',
    spanish: 'MIMI_TIMELINE_TEXT_ES',
    file: 'timeline/timeline-texts',
  },
  {
    component: 'Image Preview',
    provider: 'provideMimiImagePreviewText',
    spanish: 'MIMI_IMAGE_PREVIEW_TEXT_ES',
    file: 'image-preview/image-preview-texts',
  },
  {
    component: 'Sidebar',
    provider: 'provideMimiSidebarText',
    spanish: 'MIMI_SIDEBAR_TEXT_ES',
    file: 'sidebar/sidebar-texts',
  },
  {
    component: 'Color Picker',
    provider: 'provideMimiColorPickerText',
    spanish: 'MIMI_COLOR_PICKER_TEXT_ES',
    file: 'color-picker/color-picker-texts',
  },
  {
    component: 'Loading',
    provider: 'provideMimiLoadingText',
    spanish: 'MIMI_LOADING_TEXT_ES',
    file: 'loading/loading-texts',
  },
  {
    component: 'Sortable List',
    provider: 'provideMimiSortableText',
    spanish: 'MIMI_SORTABLE_TEXT_ES',
    file: 'sortable-list/sortable-list-texts',
  },
  {
    component: 'Tree',
    provider: 'provideMimiTreeText',
    spanish: 'MIMI_TREE_TEXT_ES',
    file: 'tree/tree-texts',
  },
  {
    component: 'Stepper',
    provider: 'provideMimiStepperText',
    spanish: 'MIMI_STEPPER_TEXT_ES',
    file: 'stepper/stepper-texts',
  },
  {
    component: 'File Upload',
    provider: 'provideMimiFileUploadText',
    spanish: 'MIMI_FILE_UPLOAD_TEXT_ES',
    file: 'file-upload/file-upload-texts',
  },
  {
    component: 'Slider',
    provider: 'provideMimiSliderText',
    spanish: 'MIMI_SLIDER_TEXT_ES',
    file: 'slider/slider-texts',
  },
  {
    component: 'Pagination',
    provider: 'provideMimiPaginationText',
    spanish: 'MIMI_PAGINATION_TEXT_ES',
    file: 'pagination/pagination-texts',
  },
] as const;

/**
 * Los códigos y las filas de las tablas de Fundamentos (tarea G1.12; la guía, en
 * `foundations.es.ts`). Cada dato está comprobado contra el código (spec 4, 5, 6, 8, 10, 12 y 13).
 */
export class FoundationData {
  static readonly tree = [
    'src/app/components/ui/',
    '├── theme/              # ng add',
    '│   ├── theme-base.css   # variables --mimi-*, modo oscuro y @theme inline',
    '│   ├── types.ts         # los tipos del preset',
    '│   ├── provider.ts      # provideMimiTheme()',
    '│   └── index.ts',
    '├── utils/',
    '│   ├── cn.ts            # ng add: mezcla clases (clsx + tailwind-merge)',
    '│   ├── control-styles.ts # ng add: foco, deshabilitado y presión compartidos',
    '│   ├── field-state.ts   # con Select: el estado del formulario',
    '│   └── overlay.ts       # con Select: posición y animación del panel',
    '└── select/             # ng g mimi select',
    '    ├── select.ts',
    '    ├── select-texts.ts',
    '    └── index.ts',
  ].join('\n');

  static readonly importsExample = [
    "import { MimiPopoverImports } from '@/components/ui/popover';",
    '',
    '@Component({',
    '  // Todas las piezas: mimi-popover, mimiPopoverTrigger, mimiPopoverContent…',
    '  imports: [MimiPopoverImports],',
    '  template: `',
    '    <mimi-popover>',
    '      <button mimiBtn mimiPopoverTrigger>Invitar</button>',
    '      <ng-template mimiPopoverContent>…</ng-template>',
    '    </mimi-popover>',
    '  `,',
    '})',
  ].join('\n');

  static readonly classPlaces = [
    { component: 'Button, Input, Textarea, Badge, Card…', goes: 'class → el elemento' },
    { component: 'Switch y Checkbox', goes: 'class → el envoltorio (con el texto)' },
    { component: 'Select', goes: 'class → el disparador; panelClass → el panel' },
    {
      component: 'Popover, Dropdown Menu, Context Menu, Dialog',
      goes: 'class → el panel (lo único que dibujan; el disparador es tuyo)',
    },
    { component: 'Tabs', goes: 'class → la fila de pestañas; panelClass → los paneles' },
    { component: 'Toolbar y Pagination', goes: 'class → la píldora' },
    { component: 'Tooltip (directiva)', goes: 'mimiTooltipClass → el tooltip' },
    { component: 'Toast y Confirm', goes: 'class como opción de la llamada' },
  ];

  static readonly otherTones = [
    {
      component: 'Toast',
      values:
        'el tono sale del método: success(), info(), warning(), error() (danger); toast(), sin tono · variant: outline, solid',
    },
    { component: 'Confirm', values: 'tone: primary (por defecto), danger' },
    { component: 'Ítems de menú', values: 'tone: danger (sin tone, el color normal)' },
    { component: 'Tabs', values: 'variant: underline, pill (sin tono)' },
    { component: 'Pagination', values: 'variant: inline, floating (sin tono)' },
  ];

  static readonly toneExample = [
    '<button mimiBtn>Guardar</button>                          <!-- solid + primary -->',
    '<button mimiBtn variant="outline">Cancelar</button>        <!-- outline + secondary -->',
    '<button mimiBtn variant="soft" tone="danger">Borrar</button>',
    '<span mimiBadge variant="outline" tone="success">Activo</span>',
  ].join('\n');

  static readonly cssColors = [
    '/* styles.css, después del @import del tema */',
    ':root {',
    '  --mimi-primary: oklch(0.55 0.2 265);',
    '  --mimi-card-bg: oklch(0.99 0 0); /* un color de componente: solo en CSS */',
    '}',
    '.dark {',
    '  --mimi-primary: oklch(0.7 0.16 265);',
    '  --mimi-card-bg: oklch(0.22 0 0);',
    '}',
  ].join('\n');

  static readonly presetExample = [
    '// app.config.ts',
    "import { provideMimiTheme } from '@/components/ui/theme';",
    '',
    'providers: [',
    '  provideMimiTheme({',
    "    radius: '0.5rem',",
    "    colors: { primary: 'oklch(0.55 0.2 265)' },",
    "    darkColors: { primary: 'oklch(0.7 0.16 265)' },",
    "    controls: { height: '2.25rem' },",
    "    components: { button: { radius: '9999px' } },",
    '  }),',
    ']',
  ].join('\n');

  static readonly textsExample = [
    '// app.config.ts: el archivo de textos, no el índice del componente,',
    '// así los textos no llevan el componente al JS inicial.',
    'import {',
    '  MIMI_SELECT_TEXT_ES,',
    '  provideMimiSelectText,',
    "} from '@/components/ui/select/select-texts';",
    '',
    'providers: [',
    '  provideMimiSelectText(MIMI_SELECT_TEXT_ES),',
    '  // Lo que no definas queda en inglés:',
    "  // provideMimiSelectText({ ...MIMI_SELECT_TEXT_ES, loading: 'Cargando países…' }),",
    ']',
  ].join('\n');

  static readonly formsExample = [
    '<!-- Signal Forms -->',
    '<mimi-form-field label="Correo">',
    '  <input mimiInput type="email" [formField]="profile.email" />',
    '</mimi-form-field>',
    '',
    '<!-- Reactive Forms -->',
    '<mimi-form-field label="Correo">',
    '  <input mimiInput type="email" formControlName="email" />',
    '</mimi-form-field>',
    '',
    '<!-- ngModel -->',
    '<mimi-select aria-label="País" [(ngModel)]="country">',
    '  <mimi-option value="CO">Colombia</mimi-option>',
    '  <mimi-option value="MX">México</mimi-option>',
    '</mimi-select>',
  ].join('\n');

  static readonly packageRows = [
    {
      packages: 'Solo Angular y Tailwind',
      components:
        'Avatar, Badge, Button, Button Group, Card, Empty, Scroll Area, Separator, Skeleton y Timeline',
    },
    {
      packages: '@angular/forms (ya está en tu proyecto)',
      components: 'Input, Input Group, Textarea, Switch, Checkbox y FormField',
    },
    {
      packages: '@angular/cdk',
      components:
        'Popover y Tooltip (posición), Dialog, Confirm e Image Preview (diálogo), Sheet y Sidebar (hoja), Toast (anuncios) y Toolbar (FocusKeyManager)',
    },
    {
      packages: '@angular/aria y @angular/cdk',
      components: 'Select, Dropdown Menu, Context Menu y Tabs',
    },
    {
      packages: '@angular/cdk, más Select e Input',
      components: 'Pagination (anuncios; el selector de registros llega con @defer)',
    },
  ];

  static readonly overlayImport = '@import "@angular/cdk/overlay-prebuilt.css";';
}
