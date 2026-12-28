import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  booleanAttribute,
  computed,
  input,
  model,
  output,
  viewChild,
} from '@angular/core';
import type { FormCheckboxControl } from '@angular/forms/signals';
import { cn } from '@/components/ui/utils/cn';
import { MimiSized } from '@/components/ui/utils/size';
import {
  buttonFocusOutsideStyles,
  controlDisabledStyles,
} from '@/components/ui/utils/control-styles';
import { choicePressStyles } from '@/components/ui/utils/field-styles';
import {
  MIMI_FIELD_CONTROL,
  type MimiFieldControl,
  injectFieldState,
} from '@/components/ui/utils/field-state';

let nextId = 0;

/**
 * La caja de la casilla (22px; marcada o mixta, el color del botón sólido con un anillo por
 * dentro; con el tema «Simple», 16px y `primary` con su sombra), según su
 * `data-state="checked | indeterminate | unchecked"`. La usa también el Tree para dibujar sus
 * casillas sin un control enfocable dentro del nodo.
 */
export const MIMI_CHECKBOX_BOX_STYLES = cn(
  'relative mimi-touch inline-flex size-[var(--mimi-checkbox-s,var(--mimi-checkbox-size,1rem))] shrink-0 items-center justify-center rounded-[var(--mimi-checkbox-radius,var(--mimi-radius-sm))] border-[length:var(--mimi-border-width,1px)] border-[color:var(--mimi-checkbox-border,var(--mimi-input))] bg-input-background text-[color:var(--mimi-checkbox-check,var(--mimi-primary-solid-foreground,var(--mimi-primary-foreground)))]',
  // Clic: se hunde poco y le crece el halo, como Button (utils/field-styles, profundidad B).
  'mimi-transition',
  choicePressStyles,
  'not-data-[state=unchecked]:border-[color:var(--mimi-primary-edge,color-mix(in_srgb,var(--mimi-checkbox-checked-bg,var(--mimi-primary))_var(--mimi-choice-edge,100%),transparent))] not-data-[state=unchecked]:bg-[color:var(--mimi-checkbox-checked-bg,var(--mimi-primary-solid,var(--mimi-primary)))] not-data-[state=unchecked]:shadow-[shadow:var(--mimi-choice-check-shadow,var(--mimi-shadow-primary))]',
);

/**
 * Casilla de verificación:
 * `<mimi-checkbox [(checked)]="recordarme">Recordarme</mimi-checkbox>`.
 *
 * Por dentro es un `<button type="button" role="checkbox">` y no un `<input type="checkbox">`:
 * el check del diseño no se puede dibujar de forma fiable con pseudoelementos sobre un input en
 * todos los navegadores. Se alterna con Espacio (Enter no hace nada, patrón WAI) y con clic en
 * el texto, que va en un `<label for>`.
 *
 * Implementa `FormCheckboxControl`: funciona con `[formField]`, `formControlName` y
 * `[(ngModel)]` sin adaptador (spec, sección 8).
 */
@Component({
  selector: 'mimi-checkbox',
  hostDirectives: [{ directive: MimiSized, inputs: ['size'] }],
  // mimi-form-field lo encuentra por este token para mostrar el mensaje de error.
  providers: [{ provide: MIMI_FIELD_CONTROL, useExisting: MimiCheckbox }],
  template: `
    <button
      #control
      type="button"
      role="checkbox"
      [id]="controlId()"
      [class]="boxClasses"
      [disabled]="disabled()"
      [attr.aria-checked]="indeterminate() ? 'mixed' : !!checked()"
      [attr.aria-invalid]="showInvalid() || null"
      [attr.aria-required]="required() || null"
      [attr.aria-readonly]="readonly() || null"
      [attr.aria-label]="ariaLabel() || null"
      [attr.aria-labelledby]="ariaLabelledby() || null"
      [attr.aria-describedby]="ariaDescribedby() || null"
      [attr.data-state]="state()"
      (click)="toggle()"
      (keydown.enter)="$event.preventDefault()"
      (blur)="touch.emit()"
    >
      @switch (state()) {
        @case ('checked') {
          <!-- Lucide check -->
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="3"
            stroke-linecap="round"
            stroke-linejoin="round"
            class="size-3"
            aria-hidden="true"
          >
            <path d="M20 6 9 17l-5-5" />
          </svg>
        }
        @case ('indeterminate') {
          <!-- Lucide minus -->
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="3"
            stroke-linecap="round"
            stroke-linejoin="round"
            class="size-3"
            aria-hidden="true"
          >
            <path d="M5 12h14" />
          </svg>
        }
      }
    </button>
    <label
      [for]="controlId()"
      class="cursor-pointer empty:hidden peer-disabled:cursor-not-allowed peer-disabled:opacity-[var(--mimi-disabled-opacity,0.5)] peer-aria-readonly:cursor-default"
      ><ng-content
    /></label>
  `,
  host: {
    '[class]': 'classes()',
    '[attr.data-state]': 'state()',
    '[attr.data-disabled]': 'disabled() || null',
    // id y aria-* se pasan al botón: fuera del anfitrión, para no duplicarlos.
    '[attr.id]': 'null',
    '[attr.aria-label]': 'null',
    '[attr.aria-labelledby]': 'null',
    '[attr.aria-describedby]': 'null',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MimiCheckbox implements FormCheckboxControl, MimiFieldControl {
  /** Marcada o no. Con `[(checked)]` o un formulario. */
  readonly checked = model(false);
  /** Estado mixto ("algunos"): gana a `checked`. Al hacer clic se marca y deja de ser mixto. */
  readonly indeterminate = model(false);
  readonly disabled = input(false, { transform: booleanAttribute });
  /** Solo lectura: el valor se ve y se puede enfocar, pero no cambia ni abre el panel. */
  readonly readonly = input(false, { transform: booleanAttribute });
  /** Los pasa el formulario. Se muestra el error si es inválido y se tocó o modificó. */
  readonly invalid = input(false, { transform: booleanAttribute });
  readonly touched = input(false, { transform: booleanAttribute });
  readonly dirty = input(false, { transform: booleanAttribute });
  readonly required = input(false, { transform: booleanAttribute });
  /** id del botón, para una etiqueta externa (`<label for>`). */
  readonly id = input<string>();
  readonly ariaLabel = input<string>(undefined, { alias: 'aria-label' });
  readonly ariaLabelledby = input<string>(undefined, { alias: 'aria-labelledby' });
  /** Ids de textos que describen el control: se suman a los propios y a los de Form Field. */
  readonly ariaDescribedby = input<string>(undefined, { alias: 'aria-describedby' });
  readonly userClass = input('', { alias: 'class' });

  /** Se emite al perder el foco: marca el control como tocado. */
  readonly touch = output<void>();

  private readonly control = viewChild.required<ElementRef<HTMLButtonElement>>('control');

  /** Estado del formulario, con los errores, para el mensaje de mimi-form-field. */
  readonly fieldState = injectFieldState(() => this.reset());

  /** El botón interno: mimi-form-field le agrega el aria-describedby del mensaje. */
  get controlElement(): HTMLElement {
    return this.control().nativeElement;
  }
  private readonly autoId = `mimi-checkbox-${nextId++}`;

  protected readonly controlId = computed(() => this.id() || this.autoId);
  protected readonly state = computed(() =>
    this.indeterminate() ? 'indeterminate' : this.checked() ? 'checked' : 'unchecked',
  );
  /** Error visible (inválido y tocado o modificado). Lo lee también mimi-form-field. */
  readonly showInvalid = computed(() => this.invalid() && (this.touched() || this.dirty()));

  protected readonly classes = computed(() =>
    cn(
      'group/checkbox inline-flex items-center gap-2.5 text-[length:var(--mimi-size-text,0.875rem)]',
      this.userClass(),
    ),
  );

  protected readonly boxClasses = cn(
    'peer',
    MIMI_CHECKBOX_BOX_STYLES,
    'data-[state=unchecked]:focus-visible:border-ring',
    // Hover como los campos, sin marcar: el borde de hover (no en deshabilitado ni solo lectura),
    // con el ratón sobre todo el control, también la etiqueta (13/11/2026).
    'group-hover/checkbox:not-disabled:not-aria-readonly:data-[state=unchecked]:border-[color:var(--mimi-choice-border-hover,var(--mimi-input-border-hover,var(--mimi-input-hover)))]',
    // Marcada o mixta: el relleno se intensifica un poco hacia `foreground`, como la pista del Switch.
    'group-hover/checkbox:not-disabled:not-aria-readonly:not-data-[state=unchecked]:bg-[color:color-mix(in_oklab,var(--mimi-checkbox-checked-bg,var(--mimi-primary-solid,var(--mimi-primary)))_88%,var(--mimi-foreground))] group-hover/checkbox:not-disabled:not-aria-readonly:not-aria-invalid:not-data-[state=unchecked]:border-[color:var(--mimi-primary-edge,color-mix(in_oklab,var(--mimi-checkbox-checked-bg,var(--mimi-primary))_88%,var(--mimi-foreground)))]',
    // Y un halo suave alrededor (en la ranura `--tw-inset-shadow`, que `box-shadow` ya suma).
    'group-hover/checkbox:not-disabled:not-aria-readonly:[--tw-inset-shadow:var(--mimi-choice-halo,0_0_transparent)]',
    // Error, la forma de todos los campos: borde rojo, también marcada o mixta.
    'aria-invalid:border-[color:var(--mimi-input-error,var(--mimi-destructive))] not-data-[state=unchecked]:aria-invalid:border-[color:var(--mimi-input-error,var(--mimi-destructive))]',
    // Con un tema cuyo error es del color de todo lo demás, un recuadro aparte.
    'data-[state=unchecked]:aria-invalid:shadow-[shadow:var(--mimi-choice-error-shadow,0_0_transparent)] not-data-[state=unchecked]:aria-invalid:shadow-[shadow:var(--mimi-choice-error-shadow,var(--mimi-choice-check-shadow,var(--mimi-shadow-primary)))]',
    // Por fuera: sobre el relleno violeta, un contorno por dentro no se vería.
    buttonFocusOutsideStyles,
    controlDisabledStyles,
  );

  /** Alterna el estado (no hace nada si está deshabilitada). Desde mixta, pasa a marcada. */
  toggle(): void {
    if (this.disabled() || this.readonly()) return;
    if (this.indeterminate()) {
      this.indeterminate.set(false);
      this.checked.set(true);
      return;
    }
    this.checked.update((value) => !value);
  }

  /** Lo llama el formulario al reiniciarse: deja de ser mixta. */
  reset(): void {
    this.indeterminate.set(false);
  }

  /** Enfoca el botón. Lo usa Signal Forms para llevar el foco al campo con error. */
  focus(options?: FocusOptions): void {
    this.control().nativeElement.focus(options);
  }
}
