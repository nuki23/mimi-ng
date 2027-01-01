import {
  DestroyRef,
  InjectionToken,
  type Signal,
  afterEveryRender,
  computed,
  inject,
  signal,
} from '@angular/core';
import {
  type AbstractControl,
  FormResetEvent,
  NgControl,
  type ValidationErrors,
} from '@angular/forms';
import { FORM_FIELD } from '@angular/forms/signals';

/**
 * Un error del campo, igual para los tres sistemas de formularios.
 *
 * - `kind`: la clave del error en minúsculas (`required`, `email`, `minlength`…). Signal Forms
 *   usa `minLength` / `maxLength`; se normalizan a los nombres de Reactive Forms.
 * - `message`: el texto que trae el error (Signal Forms, desde el esquema de validación).
 * - `params`: los datos del error con los nombres de Reactive Forms (`requiredLength`,
 *   `actualLength`, `min`, `max`, `requiredPattern`…).
 */
export interface MimiFieldError {
  kind: string;
  message?: string;
  params: Record<string, unknown>;
}

/** Estado de un campo de formulario, como signals (spec, sección 8). */
export interface MimiFieldState {
  invalid: Signal<boolean>;
  touched: Signal<boolean>;
  dirty: Signal<boolean>;
  disabled: Signal<boolean>;
  /** Inválido y ya tocado o modificado: el momento de mostrar el error. */
  showError: Signal<boolean>;
  /** Errores actuales, en orden. */
  errors: Signal<readonly MimiFieldError[]>;
}

/**
 * Lo que un control le cuenta a `mimi-form-field`: su elemento (para el `id` y el
 * `aria-describedby`), su estado y si muestra el error (el formulario o `showError` a mano).
 * Lo proveen Input, Textarea, Switch y Checkbox.
 */
export interface MimiFieldControl {
  readonly controlElement: HTMLElement;
  readonly fieldState: MimiFieldState;
  readonly showInvalid: Signal<boolean>;
  /** El control ya dice «obligatorio» por su cuenta: `mimi-form-field` no lo quita. */
  readonly required?: Signal<boolean>;
  /**
   * Lo que nombra la etiqueta, si no es `controlElement` (el grupo de un Slider de rango). Un
   * elemento que no es un campo no se nombra con `<label for>`: lleva `aria-labelledby`.
   */
  readonly labelledElement?: HTMLElement;
  /** Otros elementos con la misma ayuda y el mismo error (el segundo pulgar de un rango). */
  readonly describedElements?: readonly HTMLElement[];
  /**
   * Suele ir al lado de otro campo (la moneda de un precio, el árbol de un filtro): con otro control
   * en el mismo `mimi-form-field`, la etiqueta, la ayuda y el error son del otro.
   */
  readonly companion?: boolean;
}

export const MIMI_FIELD_CONTROL = new InjectionToken<MimiFieldControl>('MIMI_FIELD_CONTROL');

interface Snapshot {
  invalid: boolean;
  touched: boolean;
  dirty: boolean;
  disabled: boolean;
  pending: boolean;
  errors: readonly MimiFieldError[];
}

const EMPTY: Snapshot = {
  invalid: false,
  touched: false,
  dirty: false,
  disabled: false,
  pending: false,
  errors: [],
};

/** El estado que da Mimi: `MimiFieldState` y si hay una validación asíncrona en curso. */
export interface MimiLiveFieldState extends MimiFieldState {
  /** Un validador asíncrono todavía no responde. */
  readonly pending: Signal<boolean>;
}

/**
 * Lee el estado del campo del elemento actual, sea cual sea el sistema de formularios:
 *
 * - Signal Forms (`[formField]`): usa `FormField.state()`, que ya son signals.
 * - Reactive Forms (`formControlName`, `[formControl]`) y `[(ngModel)]`: se suscribe a
 *   `control.events` (los flags de AbstractControl no son signals).
 * - Sin formulario: todo en `false`.
 *
 * Con `formControlName` / `[formControl]` el control existe recién después de que esa directiva
 * procesa sus entradas, y **puede cambiar** (otro `[formControl]`, una fila quitada de un
 * `FormArray` con `track $index`). Esa directiva no lo avisa, así que se compara después de cada
 * render: si es otro, se suelta el viejo y se escucha el nuevo.
 *
 * `onReset` se llama cuando se reinicia el control con Reactive Forms o `ngModel`, para vaciar lo
 * que se estaba escribiendo. Con Signal Forms lo hace Angular, con el `reset()` del control.
 *
 * Debe llamarse en un contexto de inyección (inicializador de una propiedad).
 */
export function injectFieldState(onReset?: () => void): MimiLiveFieldState {
  // El token y no la clase `FormField`: con ella, un Input sin formulario carga Signal Forms entero.
  const formField = inject(FORM_FIELD, { optional: true, self: true });
  if (formField) {
    const state = computed(() => formField.state());
    return build(
      computed<Snapshot>(() => ({
        invalid: state().invalid(),
        touched: state().touched(),
        dirty: state().dirty(),
        disabled: state().disabled(),
        pending: state().pending(),
        errors: state()
          .errors()
          .map((error) => fromSignalError(error)),
      })),
    );
  }

  const ngControl = inject(NgControl, { optional: true, self: true });
  if (!ngControl) return build(signal(EMPTY));

  const live = signal<Snapshot | null>(null);
  let connected: AbstractControl | null = null;
  let subscription: { unsubscribe(): void } | undefined;
  const connect = () => {
    // `undefined` hasta que la directiva procesa sus entradas.
    const control = ngControl.control ?? null;
    if (control === connected) return;
    subscription?.unsubscribe();
    connected = control;
    live.set(snapshotOf(control));
    subscription = control?.events.subscribe((event) => {
      live.set(snapshotOf(control));
      if (event instanceof FormResetEvent) onReset?.();
    });
  };
  connect();
  afterEveryRender({ earlyRead: connect });
  inject(DestroyRef).onDestroy(() => subscription?.unsubscribe());
  // Hasta el primer render (y en el servidor, donde no hay «después»), se lee al pintar.
  return build(computed(() => live() ?? snapshotOf(ngControl.control)));
}

function snapshotOf(control: AbstractControl | null | undefined): Snapshot {
  if (!control) return EMPTY;
  return {
    invalid: control.invalid,
    touched: control.touched,
    dirty: control.dirty,
    disabled: control.disabled,
    pending: control.pending,
    errors: fromValidationErrors(control.errors),
  };
}

/** Estado vacío (sin formulario). Útil para controles que todavía no conocen su formulario. */
export function emptyFieldState(): MimiLiveFieldState {
  return build(signal(EMPTY));
}

function build(snapshot: Signal<Snapshot>): MimiLiveFieldState {
  return {
    invalid: computed(() => snapshot().invalid),
    touched: computed(() => snapshot().touched),
    dirty: computed(() => snapshot().dirty),
    disabled: computed(() => snapshot().disabled),
    pending: computed(() => snapshot().pending),
    showError: computed(() => snapshot().invalid && (snapshot().touched || snapshot().dirty)),
    errors: computed(() => snapshot().errors, { equal: sameErrors }),
  };
}

const sameErrors = (a: readonly MimiFieldError[], b: readonly MimiFieldError[]) =>
  a.length === b.length &&
  a.every(
    (e, i) =>
      e.kind === b[i].kind && e.message === b[i].message && sameParams(e.params, b[i].params),
  );

/** Con otro límite u otro largo, el mensaje cambia («Usa al menos 10»). */
const sameParams = (a: Record<string, unknown>, b: Record<string, unknown>) => {
  const keys = Object.keys(a);
  return keys.length === Object.keys(b).length && keys.every((key) => Object.is(a[key], b[key]));
};

/** Error de Signal Forms → MimiFieldError (nombres de Reactive Forms en params). */
function fromSignalError(error: { kind: string; message?: string }): MimiFieldError {
  const data = error as unknown as Record<string, unknown>;
  const kind = error.kind.toLowerCase();
  const params: Record<string, unknown> = { ...data };
  if (kind === 'minlength') params['requiredLength'] = data['minLength'];
  if (kind === 'maxlength') params['requiredLength'] = data['maxLength'];
  delete params['fieldTree'];
  return { kind, message: error.message, params };
}

/** ValidationErrors de Reactive Forms / ngModel → MimiFieldError[], en orden. */
function fromValidationErrors(errors: ValidationErrors | null): MimiFieldError[] {
  if (!errors) return [];
  return Object.entries(errors).map(([key, value]) => {
    const params = value && typeof value === 'object' ? (value as Record<string, unknown>) : {};
    // El validador puede llevar su mensaje: `{ taken: { message: 'Ese usuario ya existe.' } }` o
    // `withMessage(Validators.required, '…')`.
    const message = typeof params['message'] === 'string' ? params['message'] : undefined;
    return { kind: key.toLowerCase(), message, params };
  });
}
