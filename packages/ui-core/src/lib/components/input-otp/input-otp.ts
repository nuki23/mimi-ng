import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  ElementRef,
  TemplateRef,
  ViewContainerRef,
  booleanAttribute,
  computed,
  contentChild,
  effect,
  inject,
  input,
  model,
  numberAttribute,
  output,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import type { FormValueControl } from '@angular/forms/signals';
import { cn } from '@/components/ui/utils/cn';
import { MimiSized } from '@/components/ui/utils/size';
import {
  MIMI_FIELD_CONTROL,
  injectFieldState,
  type MimiFieldControl,
} from '@/components/ui/utils/field-state';

/*
 * Input OTP (prefijo de tokens `otp`, spec 13). **Un solo `<input>` real**, transparente y
 * encima de las casillas (como el diseño): el lector lee un campo con el código entero,
 * y pegar, borrar y el autocompletado del SMS (`autocomplete="one-time-code"`) son los nativos.
 * Las casillas son `aria-hidden`.
 */

/**
 * Cada casilla, con los estados de todos los campos (utils/field-styles; 12/11/2026): borde y hover
 * de Input (el hover, con el puntero sobre la fila), solo lectura con el fondo propio y deshabilitado
 * en la fila. Es un campo de escribir: no se hunde.
 */
const BOX_BASE =
  'relative flex min-w-0 shrink items-center justify-center shadow-[shadow:var(--mimi-shadow-field,0_0_transparent)] border-[length:var(--mimi-field-edge,var(--mimi-input-border-width,var(--mimi-border-width,1px)))] font-[family-name:var(--mimi-font-number,revert-layer)] font-semibold tabular-nums text-foreground mimi-transition w-[var(--mimi-otp-w,var(--mimi-otp-width,46px))] h-[var(--mimi-otp-h,var(--mimi-otp-height,54px))] rounded-[var(--mimi-otp-radius,var(--mimi-code-radius,var(--mimi-radius,0.75rem)))] text-[length:var(--mimi-otp-text,var(--mimi-otp-font-size,1.375rem))] bg-[color:var(--mimi-otp-bg,var(--mimi-input-bg,var(--mimi-input-background)))] group-data-[readonly]/otp:bg-[color:var(--mimi-input-readonly)]';
/**
 * Borde y anillo de cada casilla según el estado (elegidos en TypeScript: menos CSS global). El
 * error es el de todos los campos: borde rojo siempre y el halo de error solo con el foco.
 */
const BOX_STATE = {
  idle: 'border-[color:var(--mimi-otp-border,var(--mimi-input-border,var(--mimi-input)))]',
  /** En reposo y editable: el borde de hover con el puntero sobre la fila. */
  idleHover:
    'border-[color:var(--mimi-otp-border,var(--mimi-input-border,var(--mimi-input)))] group-hover/otp:border-[color:var(--mimi-input-border-hover,var(--mimi-input-hover))]',
  // En alto contraste no hay anillo (es una sombra): un contorno, como los demás campos.
  active:
    'forced-colors:[outline:2px_solid_Highlight] shadow-[shadow:var(--mimi-input-focus-shadow,var(--mimi-shadow-field,0_0_transparent))] border-[color:var(--mimi-input-border-focus,var(--mimi-ring))] ring-[length:var(--mimi-input-focus-ring-width,var(--mimi-focus-ring-width,3px))] ring-ring-soft',
  success:
    '[--mimi-field-edge:var(--mimi-tone-border-width)] border-success ring-[length:var(--mimi-input-focus-ring-width,var(--mimi-focus-ring-width,3px))] ring-success-ring',
  error:
    '[--mimi-field-edge:var(--mimi-tone-border-width,calc(var(--mimi-border-width,1px)_+_1px))] border-[color:var(--mimi-input-error,var(--mimi-destructive))]',
  errorActive:
    'forced-colors:[outline:2px_solid_Highlight] shadow-[shadow:var(--mimi-input-focus-shadow,var(--mimi-shadow-field,0_0_transparent))] [--mimi-field-edge:var(--mimi-tone-border-width,calc(var(--mimi-border-width,1px)_+_1px))] border-[color:var(--mimi-input-error,var(--mimi-destructive))] ring-[length:var(--mimi-input-focus-ring-width,var(--mimi-focus-ring-width,3px))] ring-destructive-ring',
} as const;

/**
 * Contenido propio del separador, en lugar del guion (un ícono, por ejemplo). Se repite en cada
 * separación de `separatorAfter`:
 *
 * ```html
 * <mimi-input-otp [length]="8" [separatorAfter]="4">
 *   <ng-template mimiInputOtpSeparator><svg lucideDot></svg></ng-template>
 * </mimi-input-otp>
 * ```
 */
@Directive({ selector: 'ng-template[mimiInputOtpSeparator]' })
export class MimiInputOtpSeparator {
  readonly templateRef = inject<TemplateRef<unknown>>(TemplateRef);
}

/**
 * Uso interno: pinta la plantilla del separador (lo mismo que NgTemplateOutlet, sin
 * @angular/common).
 * @internal No forma parte de la API de Mimi.
 */
@Directive({ selector: '[mimiOtpOutlet]' })
export class MimiOtpOutlet {
  readonly template = input.required<TemplateRef<unknown>>({ alias: 'mimiOtpOutlet' });
  private readonly viewContainer = inject(ViewContainerRef);

  private readonly render = effect(() => {
    const template = this.template();
    untracked(() => {
      this.viewContainer.clear();
      this.viewContainer.createEmbeddedView(template);
    });
  });
}

const SEPARATOR_CLASSES =
  'inline-flex shrink-0 items-center justify-center text-lg font-semibold text-muted-foreground [&_svg]:size-4';

/**
 * Input OTP:
 *
 * ```html
 * <mimi-input-otp aria-label="Código de verificación" [length]="6" [separatorAfter]="3"
 *   formControlName="code" />
 * ```
 *
 * Implementa `FormValueControl<string>`: funciona con `[formField]`, `formControlName` y
 * `[(ngModel)]`. El valor son los caracteres escritos, sin espacios ni guiones.
 */
@Component({
  selector: 'mimi-input-otp',
  imports: [MimiOtpOutlet],
  // `size`: casillas del alto de un campo, 34 / 44 / 50 px, texto 16 / 18 / 20 y hueco 6 / 8 / 10.
  hostDirectives: [{ directive: MimiSized, inputs: ['size'] }],
  template: `
    @for (box of boxes(); track $index) {
      @if (box.separator) {
        @if (separatorTemplate(); as custom) {
          <span aria-hidden="true" data-slot="separator" [class]="separatorClasses">
            <ng-container [mimiOtpOutlet]="custom.templateRef" />
          </span>
        } @else if (separator()) {
          <span aria-hidden="true" data-slot="separator" [class]="separatorClasses">{{
            separator()
          }}</span>
        } @else {
          <span
            aria-hidden="true"
            data-slot="separator"
            class="h-0.5 w-3 shrink-0 rounded-[2px] bg-[color:var(--mimi-otp-separator,var(--mimi-border))]"
          ></span>
        }
      }
      <span
        aria-hidden="true"
        data-slot="box"
        [class]="box.classes"
        [attr.data-active]="box.active ? '' : null"
      >
        {{ box.char }}
        @if (box.caret) {
          <span
            data-slot="caret"
            class="h-[var(--mimi-otp-text,22px)] w-0.5 rounded-[1px] bg-[color:var(--mimi-otp-caret,var(--mimi-foreground))] forced-colors:bg-[color:CanvasText] animate-[mimi-caret_calc(1s*var(--mimi-motion-scale,1))_steps(1)_infinite] motion-reduce:animate-none"
          ></span>
        }
      </span>
    }
    <input
      #field
      type="text"
      class="absolute inset-0 h-full w-full pointer-coarse:top-1/2 pointer-coarse:h-[max(100%,2.75rem)] pointer-coarse:-translate-y-1/2 cursor-text border-0 bg-transparent p-0 text-base text-transparent caret-transparent opacity-0 outline-none disabled:cursor-not-allowed"
      [id]="controlId()"
      [value]="text()"
      [disabled]="disabled()"
      [readOnly]="readonly()"
      [attr.maxlength]="safeLength()"
      [attr.inputmode]="alphanumeric() ? 'text' : 'numeric'"
      [attr.autocomplete]="autocomplete()"
      [attr.autocapitalize]="alphanumeric() ? 'characters' : null"
      [attr.spellcheck]="false"
      [attr.aria-label]="ariaLabel() || null"
      [attr.aria-labelledby]="ariaLabelledby() || null"
      [attr.aria-describedby]="ariaDescribedby() || null"
      [attr.aria-invalid]="showInvalid() || null"
      [attr.aria-required]="required() || null"
      (input)="onInput()"
      (focus)="focused.set(true)"
      (blur)="focused.set(false); touch.emit()"
    />
  `,
  host: {
    '[class]': 'classes()',
    '[attr.data-state]': 'state()',
    '[attr.data-invalid]': 'showInvalid() ? "" : null',
    '[attr.data-success]': 'success() ? "" : null',
    '[attr.data-disabled]': 'disabled() ? "" : null',
    '[attr.data-readonly]': 'readonly() ? "" : null',
    '[attr.aria-label]': 'null',
    '[attr.aria-labelledby]': 'null',
    '[attr.aria-describedby]': 'null',
    '[attr.id]': 'null',
  },
  providers: [{ provide: MIMI_FIELD_CONTROL, useExisting: MimiInputOtp }],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MimiInputOtp implements FormValueControl<string>, MimiFieldControl {
  /** El código: solo dígitos (o letras y dígitos con `alphanumeric`). */
  readonly value = model('');
  /** Cuántas casillas (6 en el diseño). */
  readonly length = input(6, { transform: numberAttribute });
  /**
   * Después de qué casilla va el guion (3 en el diseño), o una lista (`[3, 6]`, o `"3,6"`).
   * Sin él, no hay guion.
   */
  readonly separatorAfter = input<readonly number[] | undefined, unknown>(undefined, {
    transform: (v: unknown): readonly number[] | undefined => {
      if (v === null || v === undefined || v === '') return undefined;
      const list = Array.isArray(v) ? v : typeof v === 'string' ? v.split(',') : [v];
      const numbers = list.map((n) => numberAttribute(n)).filter((n) => Number.isFinite(n));
      return numbers.length ? numbers : undefined;
    },
  });
  /**
   * Separador propio, como texto (`separator="·"`, `"/"`, `" "`). Sin él, el guion del diseño.
   * Para un ícono u otro contenido, `<ng-template mimiInputOtpSeparator>` (gana sobre este).
   */
  readonly separator = input('');
  /** Letras y dígitos (algunos códigos los tienen). Por defecto, solo dígitos. */
  readonly alphanumeric = input(false, { transform: booleanAttribute });
  /** El código se verificó: borde y anillo `success` (como «Código verificado.» del diseño). */
  readonly success = input(false, { transform: booleanAttribute });
  /** `one-time-code` por defecto: el sistema propone el código del SMS. */
  readonly autocomplete = input('one-time-code');
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly readonly = input(false, { transform: booleanAttribute });
  /** Los pasa el formulario. Se muestra el error si es inválido y se tocó o modificó. */
  readonly invalid = input(false, { transform: booleanAttribute });
  readonly touched = input(false, { transform: booleanAttribute });
  readonly dirty = input(false, { transform: booleanAttribute });
  readonly required = input(false, { transform: booleanAttribute });
  /** id del input, para un `<label for>`. */
  readonly id = input<string>();
  readonly ariaLabel = input<string>(undefined, { alias: 'aria-label' });
  readonly ariaLabelledby = input<string>(undefined, { alias: 'aria-labelledby' });
  readonly ariaDescribedby = input<string>(undefined, { alias: 'aria-describedby' });
  /** Clases de la fila de casillas, mezcladas con `cn()` (gana la del usuario). */
  readonly userClass = input('', { alias: 'class' });

  /** Se emite al salir del campo: marca el control como tocado. */
  readonly touch = output<void>();

  private readonly field = viewChild.required<ElementRef<HTMLInputElement>>('field');
  protected readonly separatorTemplate = contentChild(MimiInputOtpSeparator);
  protected readonly separatorClasses = SEPARATOR_CLASSES;

  readonly fieldState = injectFieldState();
  get controlElement(): HTMLElement {
    return this.field().nativeElement;
  }

  private static nextId = 0;
  private readonly baseId = `mimi-input-otp-${MimiInputOtp.nextId++}`;
  protected readonly controlId = computed(() => this.id() || this.baseId);
  /** A medio escribir todavía no es un error: se muestra al salir, al completarlo o al vaciarlo. */
  readonly showInvalid = computed(
    () => this.invalid() && (this.touched() || (this.dirty() && this.state() !== 'partial')),
  );
  protected readonly focused = signal(false);

  protected readonly safeLength = computed(() => {
    const n = Math.floor(this.length());
    return Number.isFinite(n) && n > 0 ? n : 6;
  });
  /** El valor como texto: un formulario puede mandar `null` o un número. */
  protected readonly text = computed(() => String(this.value() ?? ''));
  private readonly chars = computed(() => this.clean(this.text()));
  protected readonly state = computed(() => {
    const n = this.chars().length;
    return n === 0 ? 'empty' : n >= this.safeLength() ? 'complete' : 'partial';
  });

  protected readonly boxes = computed(() => {
    const chars = this.chars();
    const length = this.safeLength();
    const after = this.separatorAfter();
    // La casilla activa: la siguiente a llenar (la última si está completo), con el foco.
    const activeIndex = Math.min(chars.length, length - 1);
    const status = this.showInvalid() ? 'error' : this.success() ? 'success' : null;
    return Array.from({ length }, (_, i) => {
      const focusedHere = this.focused() && !this.disabled() && i === activeIndex;
      const active = focusedHere && !status;
      const state =
        status === 'error'
          ? focusedHere
            ? 'errorActive'
            : 'error'
          : (status ??
            (active ? 'active' : this.disabled() || this.readonly() ? 'idle' : 'idleHover'));
      return {
        char: chars[i] ?? '',
        separator: !!after && i > 0 && i < length && after.includes(i),
        active,
        caret: active && !chars[i],
        classes: cn(BOX_BASE, BOX_STATE[state]),
      };
    });
  });

  protected readonly classes = computed(() =>
    cn(
      // max-w-full: con muchas casillas (length 10) las casillas se encogen en vez de desbordar.
      'group/otp relative inline-flex max-w-full items-center gap-[var(--mimi-otp-gap-s,var(--mimi-otp-gap,8px))] align-middle font-sans',
      'data-[disabled]:opacity-[var(--mimi-disabled-opacity,0.5)]',
      // Error: la fila se sacude una vez (sin movimiento con «reducir movimiento»).
      'data-[invalid]:animate-[mimi-shake_calc(.4s*var(--mimi-motion-scale,1))] motion-reduce:data-[invalid]:animate-none',
      this.userClass(),
    ),
  );

  /** Enfoca el campo. Lo usa Signal Forms para llevar el foco al campo con error. */
  focus(options?: FocusOptions): void {
    this.field().nativeElement.focus(options);
  }

  /** Solo los caracteres válidos, hasta la longitud (quita espacios y guiones de lo pegado). */
  private clean(text: string): string {
    const pattern = this.alphanumeric() ? /[^\p{L}\p{N}]/gu : /\D/g;
    return text.replace(pattern, '').slice(0, this.safeLength());
  }

  protected onInput(): void {
    const el = this.field().nativeElement;
    const clean = this.clean(el.value);
    if (el.value !== clean) el.value = clean;
    if (clean !== this.value()) this.value.set(clean);
  }
}

/** Input OTP y su separador propio, para importarlos juntos. */
export const MimiInputOtpImports = [MimiInputOtp, MimiInputOtpSeparator] as const;
