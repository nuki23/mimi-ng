import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { MimiButton } from '@/components/ui/button';
import { MimiButtonGroup } from '@/components/ui/button-group';
import { MimiColorInput } from '@/components/ui/color-picker';
import { MimiComboboxImports } from '@/components/ui/combobox';
import { MimiDatePicker } from '@/components/ui/date-picker';
import { MimiDateRangePicker } from '@/components/ui/date-range';
import { MimiDropdownMenuImports } from '@/components/ui/dropdown-menu';
import { MimiInput } from '@/components/ui/input';
import { MimiInputGroupImports } from '@/components/ui/input-group';
import { MimiInputMask } from '@/components/ui/input-mask';
import { MimiInputOtp } from '@/components/ui/input-otp';
import { MimiNumberInput } from '@/components/ui/number-input';
import { MimiPagination } from '@/components/ui/pagination';
import { MimiPassword } from '@/components/ui/password';
import { MimiSelectImports } from '@/components/ui/select';
import { MimiTabsImports } from '@/components/ui/tabs';
import { MimiTagsInput } from '@/components/ui/tags-input';
import { MimiTextarea } from '@/components/ui/textarea';
import { MimiTimePicker } from '@/components/ui/time-picker';
import { MimiToggleGroupImports } from '@/components/ui/toggle-group';
import { MimiToolbarImports } from '@/components/ui/toolbar';
import { type MimiSize, MimiSizeScope } from '@/components/ui/utils/size';
import { SizeListRow } from './size-list-row';

/** Todo lo que se pone uno al lado del otro, con el mismo `size` (o ninguno, para heredarlo). */
@Component({
  selector: 'app-size-row',
  imports: [
    MimiButton,
    MimiButtonGroup,
    MimiColorInput,
    MimiComboboxImports,
    MimiDatePicker,
    MimiDateRangePicker,
    MimiDropdownMenuImports,
    MimiInput,
    MimiInputGroupImports,
    MimiInputMask,
    MimiInputOtp,
    MimiNumberInput,
    MimiPagination,
    MimiPassword,
    MimiSelectImports,
    MimiTabsImports,
    MimiTagsInput,
    MimiTextarea,
    MimiTimePicker,
    MimiToggleGroupImports,
    MimiToolbarImports,
  ],
  template: `
    <button data-piece-name="button" mimiBtn [size]="size()">Save</button>
    <!-- size="icon" es una forma: el tamaño lo da el contenedor. -->
    <span style="display: contents" [attr.data-size]="size()">
      <button data-piece-name="button-icon" mimiBtn variant="outline" size="icon">+</button>
    </span>
    <div data-piece-name="button-group" mimiButtonGroup [size]="size()" aria-label="Actions">
      <button mimiBtn variant="outline">Copy</button>
      <button mimiBtn variant="outline">Paste</button>
    </div>
    <input data-piece-name="input" mimiInput [size]="size()" aria-label="Name" value="Ana" />
    <mimi-input-mask
      data-piece-name="input-mask"
      [size]="size()"
      aria-label="Phone"
      mask="000 000"
      value="551234"
    />
    <mimi-password data-piece-name="password" [size]="size()">
      <input mimiInput type="password" aria-label="Password" value="secret" />
    </mimi-password>
    <mimi-number-input
      data-piece-name="number-input"
      [size]="size()"
      aria-label="Amount"
      [value]="3"
    />
    <div data-piece-name="input-group" mimiInputGroup [size]="size()">
      <span mimiInputGroupText>$</span>
      <input mimiInput aria-label="Price" value="120" />
      <button mimiInputGroupButton>Copy</button>
    </div>
    <mimi-select data-piece-name="select" [size]="size()" aria-label="Plan" value="b" search>
      <mimi-option value="a">Basic</mimi-option>
      <mimi-option value="b">Team</mimi-option>
      <mimi-option value="c">Company</mimi-option>
    </mimi-select>
    <mimi-combobox data-piece-name="combobox" [size]="size()" aria-label="City" value="a">
      <mimi-option value="a">Lima</mimi-option>
      <mimi-option value="b">Quito</mimi-option>
    </mimi-combobox>
    <mimi-tags-input
      data-piece-name="tags-input"
      [size]="size()"
      aria-label="Tags"
      hint=""
      [value]="tags"
    />
    <textarea
      data-piece-name="textarea"
      mimiTextarea
      [size]="size()"
      aria-label="Note"
      rows="1"
    ></textarea>
    <mimi-date-picker
      data-piece-name="date-picker"
      [size]="size()"
      aria-label="Date"
      locale="en"
      value="2026-10-05"
    />
    <mimi-date-range-picker
      data-piece-name="date-range"
      [size]="size()"
      aria-label="Trip"
      locale="en"
      [value]="trip"
      [presets]="presets"
    />
    <mimi-time-picker
      data-piece-name="time-picker"
      [size]="size()"
      aria-label="Time"
      locale="en"
      value="09:00"
    />
    <mimi-color-input
      data-piece-name="color-input"
      [size]="size()"
      aria-label="Color"
      value="#4f46e5"
    />
    <mimi-toggle-group
      data-piece-name="toggle-group"
      [size]="size()"
      aria-label="View"
      value="list"
    >
      <button mimiToggleGroupItem="list">List</button>
      <button mimiToggleGroupItem="board">Board</button>
    </mimi-toggle-group>
    <mimi-tabs data-piece-name="tabs-pill" [size]="size()" variant="pill" aria-label="Period">
      <ng-template mimiTab="day" label="Day"></ng-template>
      <ng-template mimiTab="week" label="Week"></ng-template>
    </mimi-tabs>
    <mimi-tabs data-piece-name="tabs-underline" [size]="size()" aria-label="Section">
      <ng-template mimiTab="one" label="One"></ng-template>
      <ng-template mimiTab="two" label="Two"></ng-template>
    </mimi-tabs>
    <mimi-pagination
      data-piece-name="pagination"
      [size]="size()"
      aria-label="Pages"
      [page]="2"
      [pageSize]="10"
      [pageSizeOptions]="[10, 25]"
      [total]="50"
    />
    <mimi-toolbar data-piece-name="toolbar" [size]="size()" aria-label="Format">
      <button mimiToolbarItem="bold" aria-label="Bold">B</button>
      <button mimiToolbarItem="italic" aria-label="Italic">I</button>
    </mimi-toolbar>
    <mimi-input-otp
      data-piece-name="input-otp"
      [size]="size()"
      aria-label="Code"
      value="2468"
      length="4"
    />
    <mimi-dropdown-menu data-piece-name="dropdown-menu" [size]="size()" aria-label="More">
      <button mimiBtn variant="outline" [size]="size()" mimiDropdownMenuTrigger>More</button>
      <ng-template mimiDropdownMenuContent>
        <mimi-menu-item>Copy</mimi-menu-item>
        <mimi-menu-item>Paste</mimi-menu-item>
      </ng-template>
    </mimi-dropdown-menu>
  `,
  // El ancho de cada pieza, en estilos propios: la página no suma clases a las hojas del sitio.
  styles: `
    :host {
      display: flex;
      flex-wrap: wrap;
      align-items: flex-start;
      gap: 16px;
      padding: 16px;
    }
    :host > :is(input, textarea, [data-piece-name='input-group']),
    mimi-input-mask,
    mimi-password,
    mimi-number-input,
    mimi-select,
    mimi-combobox,
    mimi-tags-input,
    mimi-date-picker,
    mimi-date-range-picker,
    mimi-time-picker,
    mimi-color-input,
    mimi-tabs {
      width: 210px;
    }
    mimi-tags-input {
      width: 320px;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SizeRow {
  readonly size = input<MimiSize>();
  protected readonly tags = ['Angular'];
  protected readonly trip = { start: '2026-10-05', end: '2026-10-11' };
  protected readonly presets = [
    { label: 'This week', range: this.trip },
    { label: 'Next week', range: { start: '2026-10-12', end: '2026-10-18' } },
  ];
}

/**
 * Página interna (sin enlaces): los controles que se ponen uno al lado del otro, todos juntos, para
 * medirlos con Playwright (`e2e/size-rows.ts`). `?mode=own` (por defecto) da el `size` a cada uno;
 * `inherit`, lo da el contenedor (`mimiSize`); `global`, una sola fila con el tamaño del sitio;
 * `lists`, las listas sin campo (Command, Sidebar y Tree).
 */
@Component({
  selector: 'app-size-row-page',
  imports: [SizeListRow, SizeRow, MimiSizeScope],
  template: `
    @if (mode === 'global') {
      <app-size-row data-row="global" />
    } @else {
      @for (size of sizes; track size) {
        @if (mode === 'inherit') {
          <div [mimiSize]="size"><app-size-row [attr.data-row]="size" /></div>
        } @else if (mode === 'lists') {
          <app-size-list-row [attr.data-row]="size" [size]="size" />
        } @else {
          <app-size-row [attr.data-row]="size" [size]="size" />
        }
      }
    }
  `,
  host: { 'data-components-scope': '', style: 'display: block' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SizeRowPage {
  protected readonly mode = inject(ActivatedRoute).snapshot.queryParamMap.get('mode') ?? 'own';
  protected readonly sizes: readonly MimiSize[] = ['sm', 'md', 'lg'];
}
