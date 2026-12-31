import type { Translation } from '../../../i18n/translate';
import type { MIGRATION_ES } from './migration.es';

const p = (path: string, name: string) => `[${name}](/docs/components/${path})`;

/** Componentes: Mimi, PrimeNG y NG-ZORRO, en inglés (las mismas filas que `migration.es.ts`). */
const COMPONENTS: readonly (readonly string[])[] = [
  [p('button', 'Button'), '`p-button`, `pButton`', '`button[nz-button]`'],
  [p('input', 'Input'), '`pInputText`', '`input[nz-input]`'],
  [p('textarea', 'Textarea'), '`pTextarea`', '`textarea[nz-input]`'],
  [
    p('form-field', 'FormField'),
    '`p-floatlabel`, `p-iftalabel` and `p-message`',
    '`nz-form-item` and `nz-form-control`',
  ],
  [p('select', 'Select'), '`p-select`', '`nz-select`'],
  [p('combobox', 'Combobox'), '`p-autocomplete`', '`nz-autocomplete`'],
  [p('tags-input', 'Tags Input'), '`p-autocomplete [multiple]`', '`nz-select nzMode="tags"`'],
  [p('checkbox', 'Checkbox'), '`p-checkbox`', '`label[nz-checkbox]`'],
  [p('switch', 'Switch'), '`p-toggleswitch`', '`nz-switch`'],
  [p('toggle-group', 'Toggle Group'), '`p-selectbutton`', '`nz-segmented`'],
  [p('slider', 'Slider'), '`p-slider`', '`nz-slider`'],
  [p('number-input', 'Number Input'), '`p-inputnumber`', '`nz-input-number`'],
  [p('password', 'Password'), '`p-password`', '—'],
  [p('input-mask', 'Input Mask'), '`p-inputmask`', '—'],
  [p('input-otp', 'Input OTP'), '`p-inputotp`', '—'],
  [p('date-picker', 'Date Picker'), '`p-datepicker`', '`nz-date-picker`'],
  [p('date-range', 'Date Range'), '`p-datepicker selectionMode="range"`', '`nz-range-picker`'],
  [p('color-picker', 'Color Picker'), '`p-colorpicker`', '`nz-color-picker`'],
  [p('file-upload', 'File Upload'), '`p-fileupload`', '`nz-upload`'],
  [p('dialog', 'Dialog'), '`p-dialog`, `DialogService`', '`nz-modal`, `NzModalService`'],
  [p('confirm', 'Confirm'), '`p-confirmdialog`, `ConfirmationService`', '`NzModalService.confirm`'],
  [p('sheet', 'Sheet'), '`p-drawer`', '`nz-drawer`'],
  [p('popover', 'Popover'), '`p-popover`', '`[nz-popover]`'],
  [p('tooltip', 'Tooltip'), '`pTooltip`', '`[nz-tooltip]`'],
  [
    p('dropdown-menu', 'Dropdown Menu'),
    '`p-menu [popup]`, `p-tieredmenu`',
    '`[nz-dropdown]` with `nz-menu`',
  ],
  [p('context-menu', 'Context Menu'), '`p-contextmenu`', '`NzContextMenuService`'],
  [
    p('toast', 'Toast'),
    '`p-toast`, `MessageService`',
    '`NzMessageService`, `NzNotificationService`',
  ],
  [p('tabs', 'Tabs'), '`p-tabs`', '`nz-tabset`'],
  [p('accordion', 'Accordion'), '`p-accordion`', '`nz-collapse`'],
  [p('stepper', 'Stepper'), '`p-stepper`', '`nz-steps`'],
  [p('pagination', 'Pagination'), '`p-paginator`', '`nz-pagination`'],
  [p('table', 'Table'), '`p-table` (no options)', '`nz-table` (no options)'],
  [
    p('data-table', 'Data Table'),
    '`p-table` with sorting, filters and pagination',
    '`nz-table` with `nzData`',
  ],
  [p('tree', 'Tree'), '`p-tree`', '`nz-tree`'],
  [p('sortable-list', 'Sortable List'), '`p-orderlist`', '—'],
  [p('command', 'Command'), '—', '—'],
  [p('toolbar', 'Toolbar'), '`p-toolbar`', '—'],
  [p('progress', 'Progress'), '`p-progressbar`, `p-progressspinner`', '`nz-progress`'],
  [p('loading', 'Loading'), '`p-blockui`', '`nz-spin`'],
  [p('skeleton', 'Skeleton'), '`p-skeleton`', '`nz-skeleton`'],
  [p('avatar', 'Avatar'), '`p-avatar`', '`nz-avatar`'],
  [p('badge', 'Badge'), '`p-badge`, `p-tag`', '`nz-badge`, `nz-tag`'],
  [p('card', 'Card'), '`p-card`', '`nz-card`'],
  [p('separator', 'Separator'), '`p-divider`', '`nz-divider`'],
  [p('button-group', 'Button Group'), '`p-buttongroup`', '`nz-button-group`'],
  [p('input-group', 'Input Group'), '`p-inputgroup`', '`nz-input-group`'],
  [p('radio-group', 'Radio Group'), '`p-radiobutton`', '`nz-radio-group`'],
  [p('time-picker', 'Time Picker'), '`p-datepicker [timeOnly]`', '`nz-time-picker`'],
  [p('calendar', 'Calendar'), '`p-datepicker [inline]`', '`nz-calendar`'],
  [p('rating', 'Rating'), '`p-rating`', '`nz-rate`'],
  [p('image-preview', 'Image Preview'), '`p-image [preview]`, `p-galleria`', '`[nz-image]`'],
  [p('empty', 'Empty'), '—', '`nz-empty`'],
  [p('timeline', 'Timeline'), '`p-timeline`', '`nz-timeline`'],
  [p('scroll-area', 'Scroll Area'), '`p-scrollpanel`', '—'],
  [p('sidebar', 'Sidebar'), '`p-panelmenu`', '`nz-sider` with `nz-menu`'],
];

/** API: lo mismo dicho en cada librería, en inglés. */
const API: readonly (readonly string[])[] = [
  ['Open and close', '`[(visible)]`', '`[(nzVisible)]`', '`[(open)]`'],
  ['Button text', '`label="Save"`', 'the content', 'the content'],
  [
    'Icon',
    '`icon="pi pi-check"`',
    '`<nz-icon nzType="check" />`',
    'an `<svg>` inside ([Icons](/docs/icons))',
  ],
  ['Color', '`severity="danger"`', '`nzDanger`', '`tone="danger"`'],
  [
    'Style',
    '`[outlined]`, `[text]`, `[link]`',
    '`nzType="default"`, `"text"`, `"link"`',
    '`variant="outline"`, `"ghost"`, `"link"`',
  ],
  [
    'Size',
    '`size="small"`, `"large"`',
    '`nzSize="small"`, `"large"`',
    '`size="sm"`, `"lg"`, or `mimiSize` on a container',
  ],
  ['Loading', '`[loading]`', '`[nzLoading]`', '`loading`'],
  [
    'Options',
    '`[options]`, `optionLabel`, `optionValue`',
    '`<nz-option nzLabel nzValue>`',
    '`[options]` with `{ label, value }`, or `<mimi-option value>`',
  ],
  [
    'Field error',
    '`p-message` by hand',
    '`nzErrorTip`',
    '`mimi-form-field`: the message comes from the error key',
  ],
  [
    'Events',
    '`(onClick)`, `(onChange)`',
    '`(nzOnOk)`, `(ngModelChange)`',
    '`(click)`, `[(value)]`, `(closed)`',
  ],
  [
    'Theme',
    '`providePrimeNG({ theme: { preset } })`',
    'Less or CSS variables',
    '`provideMimiTheme(preset)` or `--mimi-*` variables',
  ],
];

/** Migrar desde PrimeNG / NG-ZORRO en inglés (1.0-22): solo los textos, con la forma de `migration.es.ts`. */
export const MIGRATION_EN: Translation<typeof MIGRATION_ES> = {
  group: 'Guides',
  name: 'Migrate from PrimeNG / NG-ZORRO',
  lead: 'Which Mimi component replaces each one from PrimeNG and NG-ZORRO, how their most common inputs translate and what changes when you switch.',
  sections: [
    {
      title: 'What changes',
      blocks: [
        {
          items: [
            'You do not install a library: `ng g mimi select` copies the component into your project, and it is yours.',
            'The look comes from Tailwind and CSS variables, not from closed CSS: `class` on every component and the preset in [Customization](/docs/customization).',
            'Native fields stay native (`input[mimiInput]`): `formControlName`, `[(ngModel)]` and `[formField]` work the same.',
            'One prefix for everything, `mimi`, and names without the library’s: `tone`, `variant`, `size`, `open`.',
            'You can migrate in parts: Mimi lives alongside PrimeNG or NG-ZORRO in the same app.',
          ],
        },
      ],
    },
    {
      title: 'Components',
      blocks: [
        {
          table: {
            label: 'Component equivalents',
            columns: ['Mimi', 'PrimeNG', 'NG-ZORRO'],
            rows: COMPONENTS,
          },
        },
        {
          text: '"—": the library has no equivalent. The equivalents are approximate: each component page says what it does and doesn’t.',
        },
      ],
    },
    {
      title: 'API',
      blocks: [
        {
          table: {
            label: 'API equivalents',
            columns: ['What', 'PrimeNG', 'NG-ZORRO', 'Mimi'],
            rows: API,
          },
        },
      ],
    },
    {
      title: 'Examples',
      blocks: [
        { title: 'A button' },
        {},
        { title: 'A form field' },
        {},
        { title: 'Confirm and notify' },
        {},
      ],
    },
    {
      title: 'Where to start',
      blocks: [
        {
          items: [
            '[Install](/docs/installation) Mimi in the same project (`ng add @mimi-ng/cli`).',
            'Adjust the theme to your brand with the preset, so the new and the old look alike.',
            'Replace screen by screen, starting with the forms: native controls are the most direct.',
            'Remove the old package once nothing imports it.',
          ],
        },
      ],
    },
  ],
};
