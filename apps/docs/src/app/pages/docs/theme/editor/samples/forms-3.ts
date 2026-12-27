import { ChangeDetectionStrategy, Component, computed, inject, linkedSignal } from '@angular/core';
import type { MimiDateRange } from '@/components/ui/calendar';
import { MimiColorPicker } from '@/components/ui/color-picker';
import { MimiComboboxImports } from '@/components/ui/combobox';
import { MimiCommandImports } from '@/components/ui/command';
import { MimiDateRangePicker } from '@/components/ui/date-range';
import { MimiFormFieldImports } from '@/components/ui/form-field';
import { MimiToggleGroupImports } from '@/components/ui/toggle-group';
import { MimiTreeImports, type MimiTreeNode } from '@/components/ui/tree';
import { EditorState } from '../editor-state';
import { FORMS_TEXT } from './forms.text';
import { Sample, injectSampleText } from './sample-ui';

const FOLDERS: MimiTreeNode[] = [
  {
    id: 'src',
    label: 'src',
    children: [
      {
        id: 'components',
        label: 'components',
        children: [
          { id: 'button', label: 'button.ts' },
          { id: 'select', label: 'select.ts' },
        ],
      },
      { id: 'pages', label: 'pages', children: [{ id: 'home', label: 'home.ts' }] },
    ],
  },
];
/** Fechas fijas, las de la vista: el ejemplo no cambia con el día. */
const RANGES: readonly MimiDateRange[] = [
  { start: '2026-12-18', end: '2026-12-18' },
  { start: '2026-12-15', end: '2026-12-18' },
  { start: '2026-12-01', end: '2026-12-31' },
];

/** «Formularios y datos», columna 3: los comandos, la ciudad, las fechas, las carpetas y el color. */
@Component({
  selector: 'app-forms-3',
  imports: [
    MimiColorPicker,
    MimiComboboxImports,
    MimiCommandImports,
    MimiDateRangePicker,
    MimiFormFieldImports,
    MimiToggleGroupImports,
    MimiTreeImports,
    Sample,
  ],
  template: `
    <app-sample [label]="t.commands" uses="Command">
      <mimi-command
        [aria-label]="t.commands"
        [placeholder]="t.commandPlaceholder"
        [items]="t.commandItems"
      />
    </app-sample>

    <app-sample heading="Combobox" uses="Form Field · Combobox">
      <mimi-form-field [label]="t.city">
        <mimi-combobox [value]="2">
          @for (name of t.cities; track name) {
            <mimi-option [value]="$index">{{ name }}</mimi-option>
          }
        </mimi-combobox>
      </mimi-form-field>
      <mimi-form-field [label]="t.area">
        <mimi-combobox [placeholder]="t.areaPlaceholder" invalid touched>
          @for (name of t.areas; track name) {
            <mimi-option [value]="$index">{{ name }}</mimi-option>
          }
        </mimi-combobox>
        <mimi-form-error>{{ t.areaError }}</mimi-form-error>
      </mimi-form-field>
    </app-sample>

    <app-sample [heading]="t.range" uses="Date Range · Toggle Group">
      <mimi-date-range-picker [aria-label]="t.range" [locale]="t.locale" [(value)]="range" />
      <mimi-toggle-group size="sm" [aria-label]="t.rangeShort" [(value)]="quick">
        @for (name of t.ranges; track name) {
          <button [mimiToggleGroupItem]="$index">{{ name }}</button>
        }
      </mimi-toggle-group>
    </app-sample>

    <app-sample [heading]="t.folders" uses="Tree">
      <mimi-tree
        [aria-label]="t.folders"
        [nodes]="folders"
        [expanded]="['src', 'components']"
        value="button"
      />
    </app-sample>

    <app-sample [heading]="t.brand" uses="Color Picker">
      <mimi-color-picker
        class="w-full"
        [showRecent]="false"
        [swatches]="swatches()"
        [(value)]="brand"
      />
    </app-sample>
  `,
  host: { class: 'flex min-w-0 flex-col gap-5 [&>:last-child]:flex-1' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Forms3 {
  protected readonly t = injectSampleText(FORMS_TEXT);
  protected readonly folders = FOLDERS;
  private readonly state = inject(EditorState);

  protected readonly quick = linkedSignal<unknown>(() => 1);
  protected readonly range = linkedSignal<MimiDateRange | null>(
    () => RANGES[Number(this.quick())] ?? null,
  );
  private readonly color = (name: string) => computed(() => this.state.hex(name) ?? '#793eea');
  private readonly primary = this.color('--mimi-primary');
  /** Parte del color principal del tema. */
  protected readonly brand = linkedSignal(() => this.primary());
  private readonly palette = ['--mimi-info', '--mimi-success', '--mimi-warning'].map(this.color);
  protected readonly swatches = computed(() => [
    ...new Set([this.primary(), ...this.palette.map((color) => color())]),
  ]);
}
