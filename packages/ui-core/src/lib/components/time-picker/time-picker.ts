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
  numberAttribute,
  output,
  signal,
  viewChild,
} from '@angular/core';
import type { FormValueControl } from '@angular/forms/signals';
import { MimiPopover, MimiPopoverContent, MimiPopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/components/ui/utils/cn';
import { MimiLight } from '@/components/ui/utils/light';
import { MimiListPill } from '@/components/ui/utils/list-pill';
import { MimiSized } from '@/components/ui/utils/size';
import type { MimiOverlayPresentation } from '@/components/ui/utils/overlay-config';
import { buttonFocusStyles } from '@/components/ui/utils/control-styles';
import { fieldTriggerStyles } from '@/components/ui/utils/field-styles';
import {
  MIMI_FIELD_CONTROL,
  type MimiFieldControl,
  injectFieldState,
} from '@/components/ui/utils/field-state';
import { MIMI_TIME_PICKER_TEXT } from './time-picker-texts';
import {
  type MimiTime,
  mimiDayPeriods,
  mimiFormatTime,
  mimiIsTime,
  mimiTime,
  mimiTimeToMinutes,
  mimiUses12Hours,
} from './times';

/*
 * Time Picker (prefijo de tokens `time-picker`, spec 13): el disparador de Date Picker con la
 * hora, que abre un Popover (`role="dialog"`) con una columna por parte: horas, minutos y, en
 * 12 horas, a. m. / p. m. Cada columna es un `listbox` (una parada de Tab; ↑ ↓ Inicio y Fin
 * mueven y eligen; Enter cierra). Elegir un minuto con el clic también cierra.
 */

/** El disparador: el mismo de Date Picker (la caja de Input con un botón). */
const TRIGGER = cn(
  'flex h-[var(--mimi-size-height,var(--mimi-control-height,2.5rem))] w-full min-w-0 cursor-pointer items-center gap-2 px-[var(--mimi-input-px,var(--mimi-input-px-s,0.75rem))] text-left font-sans text-[length:var(--mimi-field-text,0.875rem)] leading-5 text-foreground',
  'rounded-[var(--mimi-input-radius,var(--mimi-field-radius,var(--mimi-radius,0.75rem)))] [&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:text-muted-foreground',
  fieldTriggerStyles,
);

// El radio sale del de una opción más lo que las separa: el relleno y los 2 px de la columna.
const PANEL =
  'mimi-list-shape [--mimi-list-padding:calc(var(--mimi-time-picker-padding,8px)_+_2px)] rounded-[var(--mimi-popover-radius,var(--mimi-list-panel-radius,var(--mimi-radius-table,var(--mimi-radius))))] w-auto p-[var(--mimi-time-picker-padding,8px)] bg-[color:var(--mimi-time-picker-menu-bg,var(--mimi-popover))] shadow-[shadow:var(--mimi-time-picker-menu-shadow,var(--mimi-float-shadow,var(--mimi-shadow-popover)))]';

/*
 * Las columnas reparten el ancho del panel (en la hoja del teléfono, el de la hoja) hasta un
 * máximo, y se centran juntas; la opción elegida ocupa el ancho de su columna. Sin barra
 * visible: se desplazan con la rueda, el dedo o las flechas (una barra gris dentro de cada
 * columna las estrechaba).
 */
const COLUMNS =
  'mimi-list-shape flex w-full justify-center gap-[var(--mimi-time-picker-gap,0.5rem)]';
const COLUMN =
  'relative isolate flex max-h-[var(--mimi-time-picker-column-height,14rem)] min-w-[var(--mimi-time-picker-column-width,4.5rem)] max-w-[var(--mimi-time-picker-column-max-width,7rem)] flex-1 flex-col gap-0.5 overflow-y-auto overscroll-contain px-0.5 py-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden';

const OPTION = cn(
  'flex h-[var(--mimi-time-picker-option-height,var(--mimi-list-h,2rem))] w-full shrink-0 cursor-pointer items-center justify-center rounded-[var(--mimi-list-radius,var(--mimi-radius-group-item,var(--mimi-radius-sm)))] px-2 font-[family-name:var(--mimi-font-number,revert-layer)] text-[length:var(--mimi-field-text,0.875rem)] tabular-nums select-none mimi-transition',
  buttonFocusStyles,
  'focus-visible:outline-offset-[-2px]',
);
const OPTION_OFF =
  'text-foreground hover:bg-[image:var(--mimi-hover-pattern,none)] hover:[background-size:var(--mimi-pattern-size,auto)] hover:bg-[color:var(--mimi-pill-paint,var(--mimi-highlight-bg,var(--mimi-accent)))] hover:text-accent-foreground';
// El anillo de la elegida va por dentro, sobre su fondo: del color de su texto, no del anillo de
// siempre (que en oscuro es el mismo color que primary). El borde transparente solo se ve en alto
// contraste, donde el navegador quita el fondo.
const OPTION_ON =
  'border-[length:calc(var(--mimi-border-width,1px)*2)] border-transparent bg-[color:var(--mimi-time-picker-selected,var(--mimi-pill-paint,var(--mimi-selected-bg,var(--mimi-primary))))] font-[weight:var(--mimi-selected-font-weight,400)] text-[color:var(--mimi-time-picker-selected-foreground,var(--mimi-selected-fg,var(--mimi-primary-foreground)))] shadow-[shadow:var(--mimi-pill-edge,var(--mimi-selected-shadow,var(--mimi-shadow-primary)))] focus-visible:outline-[color:var(--mimi-time-picker-selected-foreground,var(--mimi-selected-fg,var(--mimi-primary-foreground)))]';
const OPTION_DISABLED = 'cursor-not-allowed opacity-[var(--mimi-disabled-opacity,0.5)]';

interface Option {
  value: number;
  label: string;
  disabled: boolean;
}
type Part = 'hours' | 'minutes' | 'period';

let nextId = 0;

const toTime = (value: unknown): number | null => mimiTimeToMinutes(value);

/**
 * Time Picker:
 *
 * ```html
 * <mimi-time-picker aria-label="Hora de la cita" [(value)]="hora" minuteStep="15" />
 * ```
 *
 * `value` es una hora `'HH:mm'` en 24 horas (`'09:30'`), sea cual sea el formato que se ve.
 * Implementa `FormValueControl`: funciona con `[formField]`, `formControlName` y `[(ngModel)]`.
 * `class` va al disparador y `panelClass` al panel.
 */
@Component({
  selector: 'mimi-time-picker',
  hostDirectives: [{ directive: MimiSized, inputs: ['size'] }],
  imports: [MimiLight, MimiListPill, MimiPopover, MimiPopoverTrigger, MimiPopoverContent],
  providers: [{ provide: MIMI_FIELD_CONTROL, useExisting: MimiTimePicker }],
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
      aria-label="{{ texts.pickTime }}"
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
          <!-- Lucide clock (ISC) -->
          <circle cx="12" cy="12" r="10" />
          <path d="M12 6v6l4 2" />
        </svg>
        <span
          class="min-w-0 flex-1 truncate tabular-nums"
          [class.text-muted-foreground]="!label()"
          [id]="valueId"
          >{{ label() || placeholder() }}</span
        >
        <span [id]="requiredId" data-slot="required-text" hidden>{{
          required() ? texts.required : ''
        }}</span>
      </button>
      <ng-template mimiPopoverContent>
        <div
          #columnList
          data-slot="columns"
          [class]="columnsClasses"
          [attr.data-size]="sized.effective()"
        >
          @for (column of columns(); track column.part) {
            <div
              role="listbox"
              mimiListPill="return"
              [attr.aria-label]="column.label"
              [attr.data-part]="column.part"
              [class]="columnClasses"
              (keydown)="onColumnKeydown($event, column.part, column.options)"
            >
              @for (option of column.options; track option.value) {
                <div
                  role="option"
                  [attr.aria-selected]="option.value === column.selected"
                  [attr.aria-disabled]="option.disabled || null"
                  [attr.tabindex]="option.value === column.focus ? 0 : -1"
                  [attr.autofocus]="
                    column.part === 'hours' && option.value === column.focus ? '' : null
                  "
                  [attr.data-value]="option.value"
                  [class]="optionClasses(option, column.selected)"
                  (click)="choose(column.part, option, true)"
                >
                  {{ option.label }}
                </div>
              }
            </div>
          }
        </div>
      </ng-template>
    </mimi-popover>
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
export class MimiTimePicker implements FormValueControl<MimiTime | null>, MimiFieldControl {
  private readonly defaultLocale = inject(LOCALE_ID);
  protected readonly texts = inject(MIMI_TIME_PICKER_TEXT);
  /** El panel va en un overlay, fuera del anfitrión: recibe el tamaño. */
  protected readonly sized = inject(MimiSized);

  /** La hora elegida (`'09:30'`, en 24 horas), o `null`. Con `[(value)]` o un formulario. */
  readonly value = model<MimiTime | null>(null);
  /** Primera y última hora que se pueden elegir (incluidas), `'HH:mm'`. */
  readonly minTime = input<MimiTime | null>(null);
  readonly maxTime = input<MimiTime | null>(null);
  /** Cada cuántos minutos hay una opción. Por defecto, 5. */
  readonly minuteStep = input(5, { transform: numberAttribute });
  /** `12` o `24` horas. Por defecto, las del idioma. */
  readonly hourCycle = input<12 | 24 | undefined, unknown>(undefined, {
    transform: (v: unknown) =>
      v === 12 || v === '12' ? 12 : v === 24 || v === '24' ? 24 : undefined,
  });
  /** Idioma del formato. Por defecto, `LOCALE_ID`. */
  readonly locale = input<string>();
  readonly placeholder = input('');
  readonly disabled = input(false, { transform: booleanAttribute });
  /** Solo lectura: se ve y se enfoca, pero no abre el panel (como Date Picker). */
  readonly readonly = input(false, { transform: booleanAttribute });
  readonly invalid = input(false, { transform: booleanAttribute });
  readonly touched = input(false, { transform: booleanAttribute });
  readonly dirty = input(false, { transform: booleanAttribute });
  readonly required = input(false, { transform: booleanAttribute });
  readonly id = input<string>();
  readonly ariaLabel = input<string>(undefined, { alias: 'aria-label' });
  readonly ariaLabelledby = input<string>(undefined, { alias: 'aria-labelledby' });
  readonly ariaDescribedby = input<string>(undefined, { alias: 'aria-describedby' });
  readonly userClass = input('', { alias: 'class' });
  readonly panelClass = input('');
  /** Cómo se abre el panel: `auto` = hoja inferior por debajo de 640 px. */
  readonly presentation = input<MimiOverlayPresentation>('auto');
  /** Título de la hoja en el teléfono. Por defecto, el `aria-label` o el `<label for>`. */
  readonly sheetTitle = input<string>();

  /** Se cerró el panel, o el foco salió sin abrirlo: marca el control como tocado. */
  readonly touch = output<void>();

  private readonly trigger = viewChild.required<ElementRef<HTMLButtonElement>>('trigger');
  /** Las columnas del panel (en el overlay, pero declaradas en esta plantilla). */
  private readonly columnsRef = viewChild<ElementRef<HTMLElement>>('columnList');
  readonly fieldState = injectFieldState();
  get controlElement(): HTMLElement {
    return this.trigger().nativeElement;
  }

  private readonly baseId = `mimi-time-picker-${nextId++}`;
  protected readonly controlId = computed(() => this.id() || this.baseId);
  protected readonly valueId = `${this.baseId}-value`;
  protected readonly nameId = `${this.baseId}-name`;
  protected readonly valueDescriptionId = `${this.baseId}-value-description`;
  protected readonly requiredId = `${this.baseId}-required`;
  protected readonly userDescribedby = computed(() =>
    this.ariaDescribedby() ? `${this.ariaDescribedby()} ` : '',
  );
  protected readonly labelledBy = computed(() => {
    const label = this.ariaLabelledby() || (this.ariaLabel() ? this.nameId : '');
    return label ? `${label} ${this.valueId}` : null;
  });
  readonly showInvalid = computed(() => this.invalid() && (this.touched() || this.dirty()));

  protected readonly open = signal(false);
  /** Si se deshabilita o pasa a solo lectura con el panel abierto, se cierra. */
  private readonly closeWhenLocked = effect(() => {
    if (this.disabled() || this.readonly()) this.open.set(false);
  });
  protected readonly lang = computed(() => this.locale() || this.defaultLocale);
  protected readonly hour12 = computed(() => {
    const cycle = this.hourCycle();
    return cycle ? cycle === 12 : mimiUses12Hours(this.lang());
  });
  protected readonly classes = computed(() => cn(TRIGGER, this.userClass()));
  protected readonly panelClasses = computed(() => cn(PANEL, this.panelClass()));
  protected readonly columnsClasses = COLUMNS;
  protected readonly columnClasses = COLUMN;

  /** Minutos desde las 00:00 del valor (solo si es una hora válida). */
  private readonly current = computed(() => toTime(this.value()));
  protected readonly label = computed(() => {
    const value = this.value();
    return mimiIsTime(value) ? mimiFormatTime(value, this.lang(), this.hour12()) : '';
  });

  private allowed(minutes: number): boolean {
    const min = toTime(this.minTime());
    const max = toTime(this.maxTime());
    return (min === null || minutes >= min) && (max === null || minutes <= max);
  }
  private readonly minuteValues = computed(() => {
    const step = Math.min(60, Math.max(1, Math.floor(this.minuteStep()) || 1));
    return Array.from({ length: Math.ceil(60 / step) }, (_, i) => i * step);
  });

  /** Las columnas del panel, con sus opciones y la elegida. */
  protected readonly columns = computed(() => {
    const current = this.current();
    const hour = current === null ? null : Math.floor(current / 60);
    const minute = current === null ? null : current % 60;
    const minutes = this.minuteValues();
    const twelve = this.hour12();
    const pm = hour !== null && hour >= 12;
    const hourOption = (h: number): Option => ({
      value: h,
      label: twelve ? String(h % 12 === 0 ? 12 : h % 12) : String(h).padStart(2, '0'),
      disabled: !minutes.some((m) => this.allowed(h * 60 + m)),
    });
    // En 12 horas, la columna muestra las 12 de la mitad del día elegida.
    const hours = twelve
      ? Array.from({ length: 12 }, (_, i) => (pm ? 12 : 0) + i).map(hourOption)
      : Array.from({ length: 24 }, (_, i) => hourOption(i));
    const minuteOptions = minutes.map<Option>((m) => ({
      value: m,
      label: String(m).padStart(2, '0'),
      disabled: hour !== null && !this.allowed(hour * 60 + m),
    }));
    // La parada de Tab de una columna: la elegida. Si no está entre las opciones (un minuto fuera
    // del paso), la habilitada más cercana; sin hora, la primera habilitada.
    const stop = (options: Option[], selected: number | null) => {
      if (options.some((o) => o.value === selected)) return selected;
      const far = (o: Option) => Math.abs(o.value - (selected ?? 0));
      const enabled = options.filter((o) => !o.disabled);
      return enabled.length ? enabled.reduce((a, b) => (far(b) < far(a) ? b : a)).value : null;
    };
    const columns = [
      { part: 'hours' as Part, label: this.texts.hours, options: hours, selected: hour },
      {
        part: 'minutes' as Part,
        label: this.texts.minutes,
        options: minuteOptions,
        selected: minute,
      },
    ];
    if (twelve) {
      const [am, pmName] = mimiDayPeriods(this.lang());
      // Una mitad del día sin ninguna hora posible queda deshabilitada.
      const half = (from: number) =>
        !Array.from({ length: 12 }, (_, i) => from + i).some((h) =>
          minutes.some((m) => this.allowed(h * 60 + m)),
        );
      const periods: Option[] = [
        { value: 0, label: am, disabled: half(0) },
        { value: 1, label: pmName, disabled: half(12) },
      ];
      columns.push({
        part: 'period',
        label: this.texts.period,
        options: periods,
        selected: hour === null ? null : pm ? 1 : 0,
      });
    }
    return columns.map((column) => ({
      ...column,
      focus: stop(column.options, column.selected),
    }));
  });

  protected optionClasses(option: Option, selected: number | null): string {
    return cn(
      OPTION,
      option.value === selected ? OPTION_ON : OPTION_OFF,
      option.disabled && OPTION_DISABLED,
    );
  }

  /** Elige una parte de la hora. Sin hora todavía, las otras partes toman la primera posible. */
  protected choose(part: Part, option: Option, click = false): void {
    if (option.disabled || this.disabled() || this.readonly()) return;
    const current = this.current();
    let hour = current === null ? null : Math.floor(current / 60);
    let minute = current === null ? null : current % 60;
    if (part === 'hours') hour = option.value;
    if (part === 'minutes') minute = option.value;
    if (part === 'period') {
      // La misma hora en la otra mitad del día; si queda fuera del rango, la primera posible.
      const half = option.value === 1 ? 12 : 0;
      const fits = (h: number) => this.minuteValues().some((m) => this.allowed(h * 60 + m));
      hour = ((hour ?? 0) % 12) + half;
      if (!fits(hour)) hour = Array.from({ length: 12 }, (_, i) => half + i).find(fits) ?? hour;
    }
    hour ??= this.firstHour(option.value);
    minute ??= this.minuteValues().find((m) => this.allowed(hour! * 60 + m)) ?? 0;
    // Al cambiar la hora, un minuto fuera del rango pasa al primero posible.
    if (!this.allowed(hour * 60 + minute)) {
      minute = this.minuteValues().find((m) => this.allowed(hour! * 60 + m)) ?? minute;
    }
    this.value.set(mimiTime(hour, minute));
    if (click && part === 'minutes') this.setOpen(false);
  }

  private firstHour(minute: number): number {
    for (let h = 0; h < 24; h++) if (this.allowed(h * 60 + minute)) return h;
    return 0;
  }

  /** ↑ ↓ Inicio y Fin mueven y eligen (sin los deshabilitados); Enter cierra. */
  protected onColumnKeydown(event: KeyboardEvent, part: Part, options: Option[]): void {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      const target = (event.target as HTMLElement).closest<HTMLElement>('[role="option"]');
      const option = options.find((o) => String(o.value) === target?.dataset['value']);
      if (option) this.choose(part, option);
      if (event.key === 'Enter') this.setOpen(false);
      return;
    }
    const enabled = options.filter((o) => !o.disabled);
    if (!enabled.length) return;
    const list = event.currentTarget as HTMLElement;
    const focused = (event.target as HTMLElement).dataset['value'];
    const index = enabled.findIndex((o) => String(o.value) === focused);
    let next: Option | undefined;
    if (event.key === 'ArrowDown') next = enabled[Math.min(enabled.length - 1, index + 1)];
    else if (event.key === 'ArrowUp') next = enabled[Math.max(0, index - 1)];
    else if (event.key === 'Home') next = enabled[0];
    else if (event.key === 'End') next = enabled[enabled.length - 1];
    if (!next) return;
    event.preventDefault();
    this.choose(part, next);
    // En 12 horas, la columna de horas puede cambiar de mitad: se busca la opción al dibujar.
    queueMicrotask(() =>
      list
        .querySelector<HTMLElement>(`[data-value="${next.value}"]`)
        ?.focus({ preventScroll: false }),
    );
  }

  protected sheetLabel(trigger: HTMLButtonElement): string {
    return this.sheetTitle() || this.ariaLabel() || trigger.labels?.[0]?.textContent?.trim() || '';
  }

  /** Enfoca el disparador. Lo usa Signal Forms para llevar el foco al campo con error. */
  focus(options?: FocusOptions): void {
    this.trigger().nativeElement.focus(options);
  }

  /** Lo llama el Popover (clic, Escape, clic fuera). */
  protected onOpenChange(open: boolean): void {
    if (open) {
      // La elegida de cada columna, centrada en su columna (sin mover la página).
      setTimeout(() => {
        for (const list of Array.from(
          this.columnsRef()?.nativeElement.querySelectorAll<HTMLElement>('[role="listbox"]') ?? [],
        )) {
          const option = list.querySelector<HTMLElement>('[aria-selected="true"]');
          if (option) {
            list.scrollTop = option.offsetTop - (list.clientHeight - option.offsetHeight) / 2;
          }
        }
      });
      return;
    }
    this.touch.emit();
  }

  private setOpen(open: boolean): void {
    if (this.open() === open) return;
    this.open.set(open);
    if (!open) this.touch.emit();
  }
}
