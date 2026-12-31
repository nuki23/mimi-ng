import type { GuidePage } from '../../../guide-page/guide-page.types';

const p = (path: string, name: string) => `[${name}](/docs/components/${path})`;

/** Componentes: Mimi, PrimeNG y NG-ZORRO. «—»: no hay uno equivalente. */
const COMPONENTS: readonly (readonly string[])[] = [
  [p('button', 'Button'), '`p-button`, `pButton`', '`button[nz-button]`'],
  [p('input', 'Input'), '`pInputText`', '`input[nz-input]`'],
  [p('textarea', 'Textarea'), '`pTextarea`', '`textarea[nz-input]`'],
  [
    p('form-field', 'FormField'),
    '`p-floatlabel`, `p-iftalabel` y `p-message`',
    '`nz-form-item` y `nz-form-control`',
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
    '`[nz-dropdown]` con `nz-menu`',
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
  [p('table', 'Table'), '`p-table` (sin opciones)', '`nz-table` (sin opciones)'],
  [
    p('data-table', 'Data Table'),
    '`p-table` con orden, filtros y paginación',
    '`nz-table` con `nzData`',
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
  [p('sidebar', 'Sidebar'), '`p-panelmenu`', '`nz-sider` con `nz-menu`'],
];

/** API: lo mismo dicho en cada librería. */
const API: readonly (readonly string[])[] = [
  ['Abrir y cerrar', '`[(visible)]`', '`[(nzVisible)]`', '`[(open)]`'],
  ['Texto de un botón', '`label="Guardar"`', 'el contenido', 'el contenido'],
  [
    'Ícono',
    '`icon="pi pi-check"`',
    '`<nz-icon nzType="check" />`',
    'un `<svg>` dentro ([Iconos](/docs/icons))',
  ],
  ['Color', '`severity="danger"`', '`nzDanger`', '`tone="danger"`'],
  [
    'Estilo',
    '`[outlined]`, `[text]`, `[link]`',
    '`nzType="default"`, `"text"`, `"link"`',
    '`variant="outline"`, `"ghost"`, `"link"`',
  ],
  [
    'Tamaño',
    '`size="small"`, `"large"`',
    '`nzSize="small"`, `"large"`',
    '`size="sm"`, `"lg"`, o `mimiSize` en un contenedor',
  ],
  ['Cargando', '`[loading]`', '`[nzLoading]`', '`loading`'],
  [
    'Opciones',
    '`[options]`, `optionLabel`, `optionValue`',
    '`<nz-option nzLabel nzValue>`',
    '`[options]` con `{ label, value }`, o `<mimi-option value>`',
  ],
  [
    'Error de un campo',
    '`p-message` a mano',
    '`nzErrorTip`',
    '`mimi-form-field`: el mensaje sale de la clave del error',
  ],
  [
    'Eventos',
    '`(onClick)`, `(onChange)`',
    '`(nzOnOk)`, `(ngModelChange)`',
    '`(click)`, `[(value)]`, `(closed)`',
  ],
  [
    'Tema',
    '`providePrimeNG({ theme: { preset } })`',
    'variables Less o CSS',
    '`provideMimiTheme(preset)` o variables `--mimi-*`',
  ],
];

const BEFORE_AFTER = `<!-- PrimeNG -->
<p-button label="Borrar" icon="pi pi-trash" severity="danger" [outlined]="true" />
<!-- NG-ZORRO -->
<button nz-button nzDanger nzType="default"><nz-icon nzType="delete" /> Borrar</button>
<!-- Mimi -->
<button mimiBtn variant="outline" tone="danger"><svg lucideTrash2 aria-hidden="true"></svg> Borrar</button>`;

const FORM = `<!-- PrimeNG -->
<p-select formControlName="country" [options]="countries" optionLabel="name" optionValue="code" />
<!-- NG-ZORRO -->
<nz-form-item>
  <nz-form-control nzErrorTip="Elige un país">
    <nz-select formControlName="country" [nzOptions]="countries" />
  </nz-form-control>
</nz-form-item>
<!-- Mimi: el mismo formControlName; opciones { label, value } -->
<mimi-form-field label="País">
  <mimi-select formControlName="country" [options]="countries" />
</mimi-form-field>`;

const SERVICES = `// PrimeNG: this.confirmationService.confirm({ message, accept: () => this.delete() });
// NG-ZORRO: this.modal.confirm({ nzTitle, nzOnOk: () => this.delete() });
// Mimi: una promesa con la respuesta
import { Component } from '@angular/core';
import { injectMimiConfirm } from '@/components/ui/confirm';
import { injectMimiToast } from '@/components/ui/toast';

@Component({
  selector: 'app-remove-project',
  template: \`<button (click)="remove()">Borrar</button>\`,
})
export class RemoveProjectComponent {
  private readonly confirm = injectMimiConfirm();
  private readonly toast = injectMimiToast();

  async remove() {
    if (await this.confirm({ title: '¿Borrar el proyecto?', tone: 'danger' })) {
      this.delete();
      this.toast.success('Proyecto borrado');
    }
  }

  private delete() {}
}`;

/** Migrar desde PrimeNG / NG-ZORRO (5.5): equivalencias de componentes y de API, con ejemplos. */
export const MIGRATION_ES: GuidePage = {
  group: 'Guías',
  name: 'Migrar desde PrimeNG / NG-ZORRO',
  lead: 'Qué componente de Mimi reemplaza a cada uno de PrimeNG y NG-ZORRO, cómo se traducen sus entradas más comunes y qué cambia al pasar.',
  sections: [
    {
      id: 'differences',
      title: 'Lo que cambia',
      blocks: [
        {
          kind: 'list',
          items: [
            'No se instala una librería: `ng g mimi select` copia el componente a tu proyecto, y es tuyo.',
            'El aspecto sale de Tailwind y de variables CSS, no de un CSS cerrado: `class` en cada componente y el preset en [Personalización](/docs/customization).',
            'Los campos nativos siguen siendo nativos (`input[mimiInput]`): `formControlName`, `[(ngModel)]` y `[formField]` funcionan igual.',
            'Un prefijo para todo, `mimi`, y nombres sin el de la librería: `tone`, `variant`, `size`, `open`.',
            'Se puede migrar por partes: Mimi convive con PrimeNG o NG-ZORRO en la misma app.',
          ],
        },
      ],
    },
    {
      id: 'components',
      title: 'Componentes',
      blocks: [
        {
          kind: 'table',
          table: {
            label: 'Equivalencias de componentes',
            columns: ['Mimi', 'PrimeNG', 'NG-ZORRO'],
            rows: COMPONENTS,
          },
        },
        {
          kind: 'note',
          text: '«—»: la librería no tiene uno equivalente. Las equivalencias son aproximadas: cada página de componente dice qué hace y qué no.',
        },
      ],
    },
    {
      id: 'api',
      title: 'API',
      blocks: [
        {
          kind: 'table',
          table: {
            label: 'Equivalencias de API',
            columns: ['Qué', 'PrimeNG', 'NG-ZORRO', 'Mimi'],
            rows: API,
          },
        },
      ],
    },
    {
      id: 'examples',
      title: 'Ejemplos',
      blocks: [
        { kind: 'subtitle', id: 'example-button', title: 'Un botón' },
        { kind: 'code', code: BEFORE_AFTER, lang: 'angular-html' },
        { kind: 'subtitle', id: 'example-form', title: 'Un campo de formulario' },
        { kind: 'code', code: FORM, lang: 'angular-html' },
        { kind: 'subtitle', id: 'example-services', title: 'Confirmar y avisar' },
        { kind: 'code', code: SERVICES, lang: 'angular-ts' },
      ],
    },
    {
      id: 'steps',
      title: 'Por dónde empezar',
      blocks: [
        {
          kind: 'list',
          ordered: true,
          items: [
            '[Instala](/docs/installation) Mimi en el mismo proyecto (`ng add @mimi-ng/cli`).',
            'Ajusta el tema a tu marca con el preset, para que lo nuevo y lo viejo se parezcan.',
            'Reemplaza pantalla por pantalla, empezando por los formularios: los controles nativos son lo más directo.',
            'Quita el paquete viejo cuando ya no lo importe nadie.',
          ],
        },
      ],
    },
  ],
};
