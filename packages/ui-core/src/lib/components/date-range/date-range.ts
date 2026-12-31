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
import {
  type MimiDate,
  type MimiDateRange,
  mimiDaysBetween,
  mimiFormatDate,
  mimiIsDate,
} from '@/components/ui/calendar/dates';
import {
  MIMI_DATE_PANEL_CLASSES,
  MIMI_DATE_TRIGGER_CLASSES,
} from '@/components/ui/date-picker/date-picker';
import { MimiPopover, MimiPopoverContent, MimiPopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/components/ui/utils/cn';
import { MimiLight } from '@/components/ui/utils/light';
import { MimiSized } from '@/components/ui/utils/size';
import type { MimiOverlayPresentation } from '@/components/ui/utils/overlay-config';
import { buttonFocusStyles } from '@/components/ui/utils/control-styles';
import {
  MIMI_FIELD_CONTROL,
  type MimiFieldControl,
  injectFieldState,
} from '@/components/ui/utils/field-state';

/*
 * Date Range (prefijo de tokens `date`, spec 13): un botón con el periodo y la cuenta de días que
 * abre el calendario en modo rango, con atajos opcionales. Componente aparte del Date Picker,
 * con el mismo calendario.
 *
 * Elección: el primer clic marca el inicio; el segundo, el fin (si es anterior, se intercambian);
 * el siguiente empieza otro periodo. El modelo cambia solo con los dos extremos: lo que se ve con solo el inicio vive en Mimi.
 */

/** Un atajo: texto y periodo (`{ label: 'Últimos 7 días', range: { start, end } }`). */
export interface MimiDateRangePreset {
  label: string;
  range: MimiDateRange;
}

const DEFAULT_FORMAT: Intl.DateTimeFormatOptions = {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
};

const PRESET_BASE = cn(
  'mimi-list-shape h-[var(--mimi-list-h,2rem)] cursor-pointer rounded-[var(--mimi-list-radius,var(--mimi-radius-group-item,var(--mimi-radius-sm)))] border-0 px-[var(--mimi-list-px,0.5rem)] text-left text-[length:var(--mimi-list-text,0.8125rem)] text-foreground mimi-transition hover:bg-[color:var(--mimi-highlight-bg,var(--mimi-accent))] active:scale-(--mimi-press-scale)',
  buttonFocusStyles,
);
const PRESET = {
  on: cn(
    PRESET_BASE,
    'forced-colors:border-[length:calc(var(--mimi-border-width,1px)*2)] forced-colors:border-[color:Highlight] bg-[color:var(--mimi-selected-bg,var(--mimi-accent))] font-semibold text-[color:var(--mimi-selected-fg,var(--mimi-foreground))] shadow-[shadow:var(--mimi-selected-shadow,0_0_transparent)] hover:bg-[color:var(--mimi-selected-bg,var(--mimi-accent))]',
  ),
  off: cn(PRESET_BASE, 'bg-transparent'),
} as const;

const toDate = (value: unknown): MimiDate | undefined =>
  value === null || value === undefined || value === '' ? undefined : String(value);

const isRange = (value: unknown): value is MimiDateRange =>
  !!value &&
  typeof value === 'object' &&
  mimiIsDate((value as MimiDateRange).start) &&
  mimiIsDate((value as MimiDateRange).end);

let nextId = 0;

/**
 * Date Range:
 *
 * ```html
 * <mimi-date-range-picker aria-label="Periodo" [(value)]="periodo" [maxDate]="hoy" [presets]="atajos" />
 * ```
 *
 * `value` es `{ start, end }` con fechas ISO (`MimiDateRange`), o `null`. Implementa
 * `FormValueControl`. `class` va al disparador y `panelClass` al panel.
 */
@Component({
  selector: 'mimi-date-range-picker',
  hostDirectives: [{ directive: MimiSized, inputs: ['size'] }],
  imports: [MimiLight, MimiPopover, MimiPopoverTrigger, MimiPopoverContent, MimiCalendar],
  providers: [{ provide: MIMI_FIELD_CONTROL, useExisting: MimiDateRangePicker }],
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
      aria-label="{{ texts.pickRange }}"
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
          <!-- Lucide calendar-range (ISC) -->
          <rect width="18" height="18" x="3" y="4" rx="2" />
          <path d="M16 2v4" />
          <path d="M3 10h18" />
          <path d="M8 2v4" />
          <path d="M17 14h-6" />
          <path d="M13 18H7" />
          <path d="M7 14h.01" />
          <path d="M17 18h.01" />
        </svg>
        <span [id]="valueId" class="flex min-w-0 flex-1 items-center gap-2">
          <span
            class="min-w-0 flex-1 truncate tabular-nums"
            [class.text-muted-foreground]="!label()"
            >{{ label() || placeholder() }}</span
          >
          @if (days(); as days) {
            <!-- La coma separa la fecha de los días para el lector (el espacio lo da el flex).
                 &ngsp; deja un espacio de verdad en el texto (el flex no lo pinta): sin él, axe
                 lee «20267 días» como texto visible (label-content-name-mismatch). -->
            <span class="sr-only">,</span>&ngsp;
            <span data-slot="days" class="shrink-0 text-xs text-muted-foreground">{{ days }}</span>
          }
        </span>
        <!-- Un <button> no admite aria-required (axe, aria-allowed-attr): «obligatorio»
             va en la descripción. Oculto: no forma parte del nombre. -->
        <!-- Siempre presente (vacío si no es obligatorio): ver Date Picker (revisor de la 0.9.0). -->
        <span [id]="requiredId" data-slot="required-text" hidden>{{
          required() ? texts.required : ''
        }}</span>
      </button>
      <ng-template mimiPopoverContent>
        @if (presets().length) {
          <div data-slot="presets" [class]="presetsClasses()">
            @for (preset of presets(); track preset.label) {
              <button
                type="button"
                [class]="
                  isPreset(preset)
                    ? inSheet()
                      ? sheetPresetOn
                      : presetOn
                    : inSheet()
                      ? sheetPresetOff
                      : presetOff
                "
                [attr.aria-pressed]="isPreset(preset)"
                (click)="pickPreset(preset)"
              >
                {{ preset.label }}
              </button>
            }
          </div>
        }
        <!-- En la pantalla completa, el panel no lleva relleno (p-0): lo pone cada parte. -->
        <!-- En la hoja, el mismo relleno que Date Picker: el calendario queda igual de ancho. -->
        <div class="flex flex-col gap-2" [class]="inSheet() ? sheetPadding : calendarPadding">
          <!-- La ayuda, encima del calendario: el pie («Hoy», «Ir a hoy») cierra el panel, como
               en Date Picker. -->
          <span data-slot="help" class="text-xs text-muted-foreground" aria-live="polite">{{
            startPick() ? texts.pickEnd : texts.pickStart
          }}</span>
          <mimi-calendar
            mode="range"
            [fill]="inSheet()"
            [size]="sized.effective()"
            [rangeStart]="shownStart()"
            [rangeEnd]="shownEnd()"
            [minDate]="minDate() ?? null"
            [maxDate]="maxDate() ?? null"
            [isDateDisabled]="isDateDisabled()"
            [locale]="lang()"
            [weekStart]="weekStart()"
            (selected)="pickDay($event)"
          />
        </div>
      </ng-template>
    </mimi-popover>
    <!-- WCAG 2.5.3: el nombre lleva la etiqueta y el texto visible (ver Date Picker). -->
    <span [id]="nameId" hidden>{{ ariaLabel() }}</span>
    <span [id]="valueDescriptionId" hidden>{{
      labelledBy() ? '' : (label() || placeholder()) + (days() ? ', ' + days() : '')
    }}</span>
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
export class MimiDateRangePicker
  implements FormValueControl<MimiDateRange | null>, MimiFieldControl
{
  private readonly defaultLocale = inject(LOCALE_ID);
  protected readonly texts = inject(MIMI_CALENDAR_TEXT);
  /** El panel va en un overlay, fuera del anfitrión: el calendario recibe el tamaño. */
  protected readonly sized = inject(MimiSized);

  /** El periodo (`{ start: '2026-09-24', end: '2026-09-30' }`), o `null`. */
  readonly value = model<MimiDateRange | null>(null);
  /**
   * Primera y última fecha que se pueden elegir. No se llaman `min`/`max`: `FormValueControl` les
   * daría el tipo del valor (un periodo).
   */
  readonly minDate = input<MimiDate | undefined, unknown>(undefined, { transform: toDate });
  readonly maxDate = input<MimiDate | undefined, unknown>(undefined, { transform: toDate });
  /** Fechas que no se pueden elegir como inicio o fin. */
  readonly isDateDisabled = input<((date: MimiDate) => boolean) | null>(null);
  /** Atajos de la columna izquierda. Sin atajos, no hay columna. */
  readonly presets = input<readonly MimiDateRangePreset[]>([]);
  readonly locale = input<string>();
  readonly weekStart = input<number>();
  /** Formato de cada fecha en el botón (opciones de `Intl.DateTimeFormat`). */
  readonly format = input<Intl.DateTimeFormatOptions>(DEFAULT_FORMAT);
  readonly placeholder = input('');
  readonly disabled = input(false, { transform: booleanAttribute });
  /**
   * Solo lectura: el valor se ve y se puede enfocar, pero no cambia ni abre el panel. El
   * disparador lleva `aria-disabled` y `data-readonly` (un `button` no admite `aria-readonly`).
   */
  readonly readonly = input(false, { transform: booleanAttribute });
  readonly invalid = input(false, { transform: booleanAttribute });
  readonly touched = input(false, { transform: booleanAttribute });
  readonly dirty = input(false, { transform: booleanAttribute });
  readonly required = input(false, { transform: booleanAttribute });
  readonly id = input<string>();
  readonly ariaLabel = input<string>(undefined, { alias: 'aria-label' });
  readonly ariaLabelledby = input<string>(undefined, { alias: 'aria-labelledby' });
  /** Ids de textos que describen el control: se suman a los propios y a los de Form Field. */
  readonly ariaDescribedby = input<string>(undefined, { alias: 'aria-describedby' });
  readonly userClass = input('', { alias: 'class' });
  readonly panelClass = input('');
  /** Cómo se abre: `auto` = pantalla completa por debajo de 640 px (un mes debajo del otro). */
  readonly presentation = input<MimiOverlayPresentation>('auto');
  /** Título de la hoja en el teléfono. Por defecto, el `aria-label` o el `<label for>`. */
  readonly sheetTitle = input<string>();

  /** Se cerró el panel, o el foco salió sin abrirlo: marca el control como tocado. */
  readonly touch = output<void>();

  private readonly trigger = viewChild.required<ElementRef<HTMLButtonElement>>('trigger');
  private readonly popover = viewChild.required(MimiPopover);
  /**
   * Abierto a pantalla completa (el teléfono): el calendario se estira y los atajos van en
   * una fila a lo ancho, encima (en una columna de 130px quedaban estrechos, con un hueco al lado).
   */
  protected readonly inSheet = computed(() => this.popover().presentationMode() !== 'popover');
  protected readonly calendarPadding = 'p-[var(--mimi-date-picker-padding,12px)]';
  protected readonly sheetPadding =
    'px-[var(--mimi-date-picker-padding,12px)] pt-3 pb-[var(--mimi-date-picker-padding,12px)]';
  protected readonly presetsClasses = computed(() =>
    this.inSheet()
      ? // En la hoja, una sola fila que se desliza de lado (el alto es del calendario; antes, con
        // flex-wrap, los atajos ocupaban dos o tres filas). Sin borde: la hoja ya separa.
        'flex w-full shrink-0 flex-row flex-nowrap gap-1.5 overflow-x-auto overscroll-x-contain px-[var(--mimi-date-picker-padding,12px)] pb-1 [scrollbar-width:none]'
      : // Al lado del calendario. Crece si un atajo no cabe en una línea: su alto es el de una.
        'flex w-[var(--mimi-date-range-presets-width,max(8.125rem,var(--mimi-list-h,0px)*4.2))] min-w-max shrink-0 flex-col gap-0.5 border-e-[length:var(--mimi-border-width,1px)] border-border p-2',
  );
  readonly fieldState = injectFieldState(() => this.reset());
  get controlElement(): HTMLElement {
    return this.trigger().nativeElement;
  }

  private readonly baseId = `mimi-date-range-${nextId++}`;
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
  /** Inicio elegido mientras falta el fin (no está en el modelo). */
  protected readonly startPick = signal<MimiDate | null>(null);
  /** Si se deshabilita o pasa a solo lectura con el panel abierto, se cierra. */
  private readonly closeWhenLocked = effect(() => {
    if (!this.disabled() && !this.readonly()) return;
    this.startPick.set(null);
    this.open.set(false);
  });
  protected readonly presetOn = PRESET.on;
  protected readonly presetOff = PRESET.off;
  /** En la fila de la hoja, cada atajo con borde y el alto de una opción (44 con el dedo). */
  protected readonly sheetPresetOn = cn(
    PRESET.on,
    'h-[var(--mimi-list-h,2.25rem)] shrink-0 border-[length:var(--mimi-border-width,1px)] border-border px-3',
  );
  protected readonly sheetPresetOff = cn(
    PRESET.off,
    'h-[var(--mimi-list-h,2.25rem)] shrink-0 border-[length:var(--mimi-border-width,1px)] border-border px-3',
  );

  protected readonly lang = computed(() => this.locale() || this.defaultLocale);
  protected readonly classes = computed(() => cn(MIMI_DATE_TRIGGER_CLASSES, this.userClass()));
  protected readonly panelClasses = computed(() =>
    cn(
      MIMI_DATE_PANEL_CLASSES,
      'flex-row gap-0 overflow-hidden p-0 data-full:*:shrink',
      this.panelClass(),
    ),
  );

  private readonly range = computed(() => {
    const value = this.value();
    return isRange(value) ? value : null;
  });
  protected readonly shownStart = computed(() => this.startPick() ?? this.range()?.start ?? null);
  protected readonly shownEnd = computed(() =>
    this.startPick() ? null : (this.range()?.end ?? null),
  );

  protected readonly label = computed(() => {
    const range = this.range();
    if (!range) return '';
    const format = (date: MimiDate) => mimiFormatDate(date, this.lang(), this.format());
    return `${format(range.start)} – ${format(range.end)}`;
  });
  protected readonly days = computed(() => {
    const range = this.range();
    return range ? this.texts.days(mimiDaysBetween(range.start, range.end)) : '';
  });

  protected isPreset(preset: MimiDateRangePreset): boolean {
    const range = this.range();
    return !!range && range.start === preset.range.start && range.end === preset.range.end;
  }

  /** El título de la hoja: `sheetTitle`, el `aria-label` o el texto del `<label for>`. */
  protected sheetLabel(trigger: HTMLButtonElement): string {
    return this.sheetTitle() || this.ariaLabel() || trigger.labels?.[0]?.textContent?.trim() || '';
  }

  focus(options?: FocusOptions): void {
    this.trigger().nativeElement.focus(options);
  }

  /** Lo llama el formulario al reiniciarse: descarta el inicio elegido sin fin. */
  reset(): void {
    this.startPick.set(null);
  }

  protected pickDay(date: MimiDate): void {
    if (this.disabled() || this.readonly()) return;
    const start = this.startPick();
    if (start === null) {
      this.startPick.set(date);
      return;
    }
    this.startPick.set(null);
    this.value.set(date < start ? { start: date, end: start } : { start, end: date });
  }

  protected pickPreset(preset: MimiDateRangePreset): void {
    if (this.disabled() || this.readonly()) return;
    this.startPick.set(null);
    this.value.set({ ...preset.range });
  }

  protected onOpenChange(open: boolean): void {
    if (open) return;
    this.startPick.set(null);
    this.touch.emit();
  }
}
