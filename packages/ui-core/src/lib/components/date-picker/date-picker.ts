import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  LOCALE_ID,
  booleanAttribute,
  computed,
  effect,
  inject,
  input,
  model,
  output,
  signal,
  viewChild,
} from '@angular/core';
import type { FormValueControl } from '@angular/forms/signals';
import { MimiCalendar } from '@/components/ui/calendar/calendar';
import { MIMI_CALENDAR_TEXT } from '@/components/ui/calendar/calendar-texts';
import { type MimiDate, mimiFormatDate, mimiIsDate } from '@/components/ui/calendar/dates';
import { MimiPopover, MimiPopoverContent, MimiPopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/components/ui/utils/cn';
import { MimiLight } from '@/components/ui/utils/light';
import { MimiSized } from '@/components/ui/utils/size';
import type { MimiOverlayPresentation } from '@/components/ui/utils/overlay-config';
import { fieldTriggerStyles } from '@/components/ui/utils/field-styles';
import {
  MIMI_FIELD_CONTROL,
  type MimiFieldControl,
  injectFieldState,
} from '@/components/ui/utils/field-state';

/*
 * Date Picker (prefijo de tokens `date`, spec 13): un botón con la fecha que abre el calendario
 * en un Popover (`role="dialog"`). No se escribe la fecha a mano en la 0.3.0 (como el diseño).
 */

/**
 * El disparador: la caja de Input con un botón (los estados de Input, spec 13, «Campos»).
 * @internal Lo usa también Date Range.
 */
export const MIMI_DATE_TRIGGER_CLASSES = cn(
  'flex h-[var(--mimi-size-height,var(--mimi-control-height,2.5rem))] w-full min-w-0 cursor-pointer items-center gap-2 px-[var(--mimi-input-px,var(--mimi-input-px-s,0.75rem))] text-left font-sans text-[length:var(--mimi-field-text,0.875rem)] leading-5 text-foreground',
  'rounded-[var(--mimi-input-radius,var(--mimi-field-radius,var(--mimi-radius,0.75rem)))] [&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:text-muted-foreground',
  // Borde, hover, foco (solo con el teclado), clic (se hunde y crece el halo), error,
  // deshabilitado y solo lectura: los de todos los campos (utils/field-styles).
  fieldTriggerStyles,
);

/**
 * El panel del Popover con los tokens del calendario.
 * @internal Lo usa también Date Range.
 */
export const MIMI_DATE_PANEL_CLASSES =
  'w-auto gap-2 p-[var(--mimi-date-picker-padding,12px)] bg-[color:var(--mimi-date-picker-menu-bg,var(--mimi-popover))] shadow-[shadow:var(--mimi-date-picker-menu-shadow,var(--mimi-float-shadow,var(--mimi-shadow-popover)))]';

/** Formato del disparador por defecto: «30 sept 2026». */
const DEFAULT_FORMAT: Intl.DateTimeFormatOptions = {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
};

let nextId = 0;

/** `null` y la cadena vacía son «sin límite». */
const toDate = (value: unknown): MimiDate | undefined =>
  value === null || value === undefined || value === '' ? undefined : String(value);

/**
 * Date Picker:
 *
 * ```html
 * <mimi-date-picker aria-label="Fecha de entrega" [(value)]="fecha" [isDateDisabled]="finDeSemana" />
 * ```
 *
 * `value` es una fecha ISO (`'2026-09-30'`; `toMimiDate` y `fromMimiDate` convierten de y a
 * `Date`). Implementa `FormValueControl`: funciona con `[formField]`, `formControlName` y
 * `[(ngModel)]` (spec 8). `class` va al disparador y `panelClass` al panel.
 */
@Component({
  selector: 'mimi-date-picker',
  hostDirectives: [{ directive: MimiSized, inputs: ['size'] }],
  imports: [MimiLight, MimiPopover, MimiPopoverTrigger, MimiPopoverContent, MimiCalendar],
  providers: [{ provide: MIMI_FIELD_CONTROL, useExisting: MimiDatePicker }],
  template: `
    <mimi-popover
      align="start"
      [arrow]="false"
      [class]="panelClasses()"
      [(open)]="open"
      [blocked]="readonly()"
      [presentation]="presentation()"
      mobilePresentation="sheet"
      [sheetTitle]="sheetLabel(trigger)"
      (openChange)="onOpenChange($event)"
      aria-label="{{ texts.pickDate }}"
    >
      <button
        #trigger
        type="button"
        mimiPopoverTrigger
        mimiLight
        [id]="controlId()"
        [class]="classes()"
        [disabled]="disabled()"
        [attr.aria-labelledby]="labelledBy()"
        [attr.aria-describedby]="userDescribedby() + valueDescriptionId + ' ' + requiredId"
        [attr.aria-invalid]="showInvalid() || null"
        [attr.aria-disabled]="readonly() || null"
        [attr.data-readonly]="readonly() ? '' : null"
        [attr.data-placeholder]="label() ? null : ''"
        (blur)="open() || touch.emit()"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <!-- Lucide calendar (ISC) -->
          <path d="M8 2v4" />
          <path d="M16 2v4" />
          <rect width="18" height="18" x="3" y="4" rx="2" />
          <path d="M3 10h18" />
        </svg>
        <span
          class="min-w-0 flex-1 truncate tabular-nums"
          [class.text-muted-foreground]="!label()"
          [id]="valueId"
          >{{ label() || placeholder() }}</span
        >
        <!-- Un <button> no admite aria-required (axe, aria-allowed-attr): «obligatorio»
             va en la descripción. Oculto: no forma parte del nombre. -->
        <!-- Siempre en el DOM y siempre en el aria-describedby (vacío si no es obligatorio): si
             el atributo cambiara con required(), Angular lo reescribiría entero y borraría los
             ids que agrega Form Field (la ayuda, el error; revisor de la 0.9.0). -->
        <span [id]="requiredId" data-slot="required-text" hidden>{{
          required() ? texts.required : ''
        }}</span>
      </button>
      <ng-template mimiPopoverContent>
        <mimi-calendar
          [fill]="inSheet()"
          [size]="sized.effective()"
          [value]="calendarValue()"
          [minDate]="minDate() ?? null"
          [maxDate]="maxDate() ?? null"
          [isDateDisabled]="isDateDisabled()"
          [locale]="lang()"
          [weekStart]="weekStart()"
          (selected)="pick($event)"
        />
      </ng-template>
    </mimi-popover>
    <!-- WCAG 2.5.3 (axe, label-content-name-mismatch): con aria-label o aria-labelledby, el nombre
         es esa etiqueta y el texto visible (el valor). Con un <label for> (Form Field), el nombre
         es la etiqueta y el valor va en la descripción. Fuera del botón: no son su contenido. -->
    <span [id]="nameId" hidden>{{ ariaLabel() }}</span>
    <span [id]="valueDescriptionId" hidden>{{ labelledBy() ? '' : label() || placeholder() }}</span>
  `,
  host: {
    class: 'block w-full min-w-0',
    '[attr.class]': 'null',
    '[attr.id]': 'null',
    '[attr.aria-label]': 'null',
    '[attr.aria-labelledby]': 'null',
    '[attr.aria-describedby]': 'null',
    '[attr.data-state]': 'open() ? "open" : "closed"',
    '[attr.data-invalid]': 'showInvalid() ? "" : null',
    '[attr.data-disabled]': 'disabled() ? "" : null',
    '[attr.data-readonly]': 'readonly() ? "" : null',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MimiDatePicker implements FormValueControl<MimiDate | null>, MimiFieldControl {
  private readonly defaultLocale = inject(LOCALE_ID);
  protected readonly texts = inject(MIMI_CALENDAR_TEXT);
  /** El panel va en un overlay, fuera del anfitrión: el calendario recibe el tamaño. */
  protected readonly sized = inject(MimiSized);

  /** La fecha elegida (`'2026-09-30'`), o `null`. Con `[(value)]` o un formulario. */
  readonly value = model<MimiDate | null>(null);
  /**
   * Primera y última fecha que se pueden elegir (incluidas). `minDate`/`maxDate` y no `min`/`max`
   * (api-1.0, C2): el mismo nombre en Calendar y Date Range, y con `[formField]` se pueden
   * enlazar (Signal Forms no deja enlazar `[min]`/`[max]` en un control de formulario, NG8022).
   * La validación de los límites sigue en el esquema del formulario (spec 8).
   */
  readonly minDate = input<MimiDate | undefined, unknown>(undefined, { transform: toDate });
  readonly maxDate = input<MimiDate | undefined, unknown>(undefined, { transform: toDate });
  /** Fechas que no se pueden elegir (por ejemplo, los fines de semana). */
  readonly isDateDisabled = input<((date: MimiDate) => boolean) | null>(null);
  /** Idioma (nombres, formato y primer día de la semana). Por defecto, `LOCALE_ID`. */
  readonly locale = input<string>();
  /** Primer día de la semana (1 = lunes … 7 = domingo). Por defecto, el del idioma. */
  readonly weekStart = input<number>();
  /** Formato del disparador (opciones de `Intl.DateTimeFormat`). Por defecto, «30 sept 2026». */
  readonly format = input<Intl.DateTimeFormatOptions>(DEFAULT_FORMAT);
  readonly placeholder = input('');
  readonly disabled = input(false, { transform: booleanAttribute });
  /**
   * Solo lectura: el valor se ve y se puede enfocar, pero no cambia ni abre el panel. El
   * disparador es un `button`, que no admite `aria-readonly`: lleva `aria-disabled` (sigue
   * enfocable y su nombre dice el valor) y `data-readonly` para el aspecto, como File Upload.
   */
  readonly readonly = input(false, { transform: booleanAttribute });
  /** Los pasa el formulario. Se muestra el error si es inválido y se tocó o modificó. */
  readonly invalid = input(false, { transform: booleanAttribute });
  readonly touched = input(false, { transform: booleanAttribute });
  readonly dirty = input(false, { transform: booleanAttribute });
  readonly required = input(false, { transform: booleanAttribute });
  readonly id = input<string>();
  readonly ariaLabel = input<string>(undefined, { alias: 'aria-label' });
  readonly ariaLabelledby = input<string>(undefined, { alias: 'aria-labelledby' });
  /** Ids de textos que describen el control: se suman a los propios y a los de Form Field. */
  readonly ariaDescribedby = input<string>(undefined, { alias: 'aria-describedby' });
  /** Clases del disparador, mezcladas con `cn()`. */
  readonly userClass = input('', { alias: 'class' });
  /** Clases del panel. */
  readonly panelClass = input('');
  /** Cómo se abre el calendario:`auto` = hoja inferior por debajo de 640 px. */
  readonly presentation = input<MimiOverlayPresentation>('auto');
  /** Título de la hoja en el teléfono. Por defecto, el `aria-label` o el `<label for>` (C9). */
  readonly sheetTitle = input<string>();

  /** Se cerró el panel, o el foco salió sin abrirlo: marca el control como tocado. */
  readonly touch = output<void>();

  private readonly trigger = viewChild.required<ElementRef<HTMLButtonElement>>('trigger');
  private readonly popover = viewChild.required(MimiPopover);
  /** Abierto en la hoja (el teléfono): el calendario se estira a lo ancho. */
  protected readonly inSheet = computed(() => this.popover().presentationMode() !== 'popover');
  readonly fieldState = injectFieldState();
  get controlElement(): HTMLElement {
    return this.trigger().nativeElement;
  }

  private readonly baseId = `mimi-date-picker-${nextId++}`;
  protected readonly controlId = computed(() => this.id() || this.baseId);
  protected readonly valueId = `${this.baseId}-value`;
  protected readonly nameId = `${this.baseId}-name`;
  /** Los ids del usuario, delante de los propios, con su espacio. */
  protected readonly userDescribedby = computed(() =>
    this.ariaDescribedby() ? `${this.ariaDescribedby()} ` : '',
  );
  protected readonly valueDescriptionId = `${this.baseId}-value-description`;
  /** La etiqueta (la del usuario, o `aria-label` en un texto oculto) y el valor visible. */
  protected readonly labelledBy = computed(() => {
    const label = this.ariaLabelledby() || (this.ariaLabel() ? this.nameId : '');
    return label ? `${label} ${this.valueId}` : null;
  });
  protected readonly requiredId = `${this.baseId}-required`;
  readonly showInvalid = computed(() => this.invalid() && (this.touched() || this.dirty()));

  protected readonly open = signal(false);
  /** Si se deshabilita o pasa a solo lectura con el panel abierto, se cierra. */
  private readonly closeWhenLocked = effect(() => {
    if (this.disabled() || this.readonly()) this.open.set(false);
  });
  protected readonly lang = computed(() => this.locale() || this.defaultLocale);
  protected readonly classes = computed(() => cn(MIMI_DATE_TRIGGER_CLASSES, this.userClass()));
  protected readonly panelClasses = computed(() => cn(MIMI_DATE_PANEL_CLASSES, this.panelClass()));

  /** Solo una fecha válida llega al calendario (un valor raro del formulario se muestra igual). */
  protected readonly calendarValue = computed(() => {
    const value = this.value();
    return mimiIsDate(value) ? value : null;
  });
  /**
   * Texto del disparador. El valor vive en Mimi (spec 4): una fecha fuera de `min`/`max` o no
   * disponible que llega del formulario se muestra igual; el formulario decide si es un error.
   */
  protected readonly label = computed(() => {
    const value = this.calendarValue();
    return value ? mimiFormatDate(value, this.lang(), this.format()) : '';
  });

  /** El título de la hoja: `sheetTitle`, el `aria-label` o el texto del `<label for>`. */
  protected sheetLabel(trigger: HTMLButtonElement): string {
    return this.sheetTitle() || this.ariaLabel() || trigger.labels?.[0]?.textContent?.trim() || '';
  }

  /** Enfoca el disparador. Lo usa Signal Forms para llevar el foco al campo con error. */
  focus(options?: FocusOptions): void {
    this.trigger().nativeElement.focus(options);
  }

  protected pick(date: MimiDate): void {
    if (this.disabled() || this.readonly()) return;
    this.value.set(date);
    this.setOpen(false);
  }

  /** Lo llama el Popover (clic, Escape, clic fuera). */
  protected onOpenChange(open: boolean): void {
    if (!open) this.touch.emit();
  }

  private setOpen(open: boolean): void {
    if (this.open() === open) return;
    this.open.set(open);
    if (!open) this.touch.emit();
  }
}
