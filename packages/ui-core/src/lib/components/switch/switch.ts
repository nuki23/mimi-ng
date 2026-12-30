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
 * Interruptor encendido/apagado:
 * `<mimi-switch [(checked)]="avion">Modo avión</mimi-switch>`.
 *
 * Por dentro es un `<button type="button" role="switch">` y no un `<input type="checkbox">`:
 * el pulgar del diseño no se puede dibujar de forma fiable con pseudoelementos sobre un input
 * en todos los navegadores. El texto va en un `<label for>` que también lo alterna.
 *
 * Implementa `FormCheckboxControl`: funciona con `[formField]`, `formControlName` y
 * `[(ngModel)]` sin adaptador (spec, sección 8).
 */
@Component({
  selector: 'mimi-switch',
  hostDirectives: [{ directive: MimiSized, inputs: ['size'] }],
  // mimi-form-field lo encuentra por este token para mostrar el mensaje de error.
  providers: [{ provide: MIMI_FIELD_CONTROL, useExisting: MimiSwitch }],
  template: `
    <button
      #control
      type="button"
      role="switch"
      [id]="controlId()"
      [class]="trackClasses"
      [disabled]="disabled()"
      [attr.aria-checked]="!!checked()"
      [attr.aria-invalid]="showInvalid() || null"
      [attr.aria-required]="required() || null"
      [attr.aria-readonly]="readonly() || null"
      [attr.aria-label]="ariaLabel() || null"
      [attr.aria-labelledby]="ariaLabelledby() || null"
      [attr.aria-describedby]="ariaDescribedby() || null"
      [attr.data-state]="state()"
      (click)="toggle()"
      (blur)="touch.emit()"
    >
      <span [class]="thumbClasses"></span>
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
export class MimiSwitch implements FormCheckboxControl, MimiFieldControl {
  /** Encendido o apagado. Con `[(checked)]` o un formulario. */
  readonly checked = model(false);
  readonly disabled = input(false, { transform: booleanAttribute });
  /** Solo lectura:el valor se ve y se puede enfocar, pero no cambia ni abre el panel. */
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
  readonly fieldState = injectFieldState();

  /** El botón interno: mimi-form-field le agrega el aria-describedby del mensaje. */
  get controlElement(): HTMLElement {
    return this.control().nativeElement;
  }
  private readonly autoId = `mimi-switch-${nextId++}`;

  protected readonly controlId = computed(() => this.id() || this.autoId);
  protected readonly state = computed(() => (this.checked() ? 'checked' : 'unchecked'));
  /** Error visible (inválido y tocado o modificado). Lo lee también mimi-form-field. */
  readonly showInvalid = computed(() => this.invalid() && (this.touched() || this.dirty()));

  protected readonly classes = computed(() =>
    cn(
      'group/switch inline-flex items-center gap-2.5 text-[length:var(--mimi-size-text,0.875rem)]',
      this.userClass(),
    ),
  );

  // Pista: 38×22 (--mimi-switch-width/-height), 2px hasta el pulgar (borde y padding). Encendida:
  // teñida, con el pulgar de color (con «Simple», 36×20 y primary con su sombra: las mezclas con
  // sus respaldos). El borde transparente del pulgar solo se ve en alto contraste, donde el
  // navegador quita los fondos.
  protected readonly trackClasses = cn(
    'peer group relative mimi-touch inline-flex h-[var(--mimi-switch-h,var(--mimi-switch-height,1.25rem))] w-[var(--mimi-switch-w,var(--mimi-switch-width,2.25rem))] shrink-0 items-center rounded-[var(--mimi-radius-full,9999px)] border-[length:var(--mimi-border-width,1px)] border-[color:var(--mimi-choice-switch-border,transparent)] bg-[color:var(--mimi-switch-track-off,var(--mimi-switch-off))] p-[calc(0.125rem_-_var(--mimi-border-width,1px))]',
    // Clic: se hunde poco y le crece el halo, como Button (utils/field-styles, profundidad B).
    'mimi-transition',
    choicePressStyles,
    'data-[state=checked]:border-[color:var(--mimi-primary-edge,color-mix(in_srgb,var(--mimi-switch-track-on,var(--mimi-primary))_var(--mimi-choice-edge,0%),transparent))] data-[state=checked]:bg-[color:color-mix(in_srgb,var(--mimi-switch-track-on,var(--mimi-primary))_var(--mimi-choice-tint,100%),var(--mimi-card))] data-[state=checked]:shadow-[shadow:var(--mimi-choice-on-shadow,var(--mimi-shadow-primary))] disabled:shadow-none',
    // Hover sutil (13/11/2026), con el ratón sobre todo el control: la pista se intensifica un poco
    // hacia `foreground`, apagada y encendida (sigue al color de la pista si lo cambiaste).
    'group-hover/switch:not-disabled:not-aria-readonly:data-[state=unchecked]:bg-[color:color-mix(in_oklab,var(--mimi-switch-track-off,var(--mimi-switch-off))_82%,var(--mimi-foreground))]',
    'group-hover/switch:not-disabled:not-aria-readonly:data-[state=checked]:bg-[color:color-mix(in_srgb,color-mix(in_oklab,var(--mimi-switch-track-on,var(--mimi-primary))_88%,var(--mimi-foreground))_var(--mimi-choice-tint,100%),var(--mimi-card))]',
    'group-hover/switch:not-disabled:not-aria-readonly:[--tw-inset-shadow:var(--mimi-choice-halo,0_0_transparent)]',
    // Error: la pista no tiene borde, así que lleva un filo rojo de 2px (el grosor
    // del borde de los demás campos con error).
    'aria-invalid:ring-[length:var(--mimi-tone-border-width,calc(var(--mimi-border-width,1px)_+_1px))] aria-invalid:ring-[color:var(--mimi-input-error,var(--mimi-destructive))] aria-invalid:[--tw-ring-offset-shadow:var(--mimi-choice-error-shadow,0_0_transparent)]',
    // Por fuera: la pista es más baja que un contorno por dentro con su pulgar.
    buttonFocusOutsideStyles,
    controlDisabledStyles,
  );

  // Pulgar: alto de la pista menos el padding (16px); al encender se desplaza ancho − alto (16px).
  protected readonly thumbClasses = cn(
    // Para temas: más margen hasta la pista (`--mimi-thumb-inset`) y su radio (`--mimi-thumb-radius`).
    'm-[var(--mimi-thumb-inset,0px)] pointer-events-none block size-[calc(var(--mimi-switch-h,var(--mimi-switch-height,1.25rem))_-_0.25rem_-_2*var(--mimi-thumb-inset,0px))] rounded-[var(--mimi-thumb-radius,var(--mimi-radius-full,9999px))] border-[length:var(--mimi-border-width,1px)] border-transparent bg-[color:var(--mimi-switch-thumb,var(--mimi-choice-thumb,var(--mimi-background)))] shadow-thumb mimi-transition',
    'group-data-[state=checked]:translate-x-[calc(var(--mimi-switch-w,var(--mimi-switch-width,2.25rem))_-_var(--mimi-switch-h,var(--mimi-switch-height,1.25rem)))] group-data-[state=checked]:bg-[color:color-mix(in_srgb,var(--mimi-switch-track-on,var(--mimi-primary))_var(--mimi-choice-dot-mix,0%),var(--mimi-primary-foreground))]',
    'group-disabled:shadow-none',
  );

  /** Alterna el estado (no hace nada si está deshabilitado). */
  toggle(): void {
    if (this.disabled() || this.readonly()) return;
    this.checked.update((value) => !value);
  }

  /** Enfoca el botón. Lo usa Signal Forms para llevar el foco al campo con error. */
  focus(options?: FocusOptions): void {
    this.control().nativeElement.focus(options);
  }
}
