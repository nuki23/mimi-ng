import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  afterEveryRender,
  booleanAttribute,
  computed,
  contentChild,
  contentChildren,
  inject,
  input,
  signal,
} from '@angular/core';
import { cn } from '@/components/ui/utils/cn';
import { MIMI_FIELD_CONTROL } from '@/components/ui/utils/field-state';
import { MIMI_ERROR_MESSAGES, type MimiErrorMessages, mimiErrorText } from './error-messages';
import { MIMI_FORM_FIELD_CONTEXT, type MimiFormFieldContext, MimiFormError } from './form-error';

/** Los roles de los controles de Mimi que no admiten `aria-required`. */
const NO_REQUIRED_ROLES = ['button', 'slider', 'group', 'img'];
/** Lo que nombra un `<label for>`. */
const LABELABLE = /^(INPUT|TEXTAREA|SELECT|BUTTON)$/;

let nextId = 0;

/**
 * Agrupa etiqueta, control y mensaje de error, sin escribir un solo `@if`:
 *
 * ```html
 * <mimi-form-field label="Correo">
 *   <input mimiInput type="email" formControlName="email" />
 * </mimi-form-field>
 * ```
 *
 * - Encuentra el control (Input, Textarea, Switch o Checkbox) por `MIMI_FIELD_CONTROL`.
 * - `label` dibuja un `<label for>`; si proyectas tu propio `<label>` sin `for`, se lo asigna.
 *   Si el control no tiene `id`, le pone uno.
 * - Con error, la etiqueta se pone roja y aparece el mensaje del primer error. El control
 *   lleva el mensaje en su `aria-describedby`.
 * - Para cambiar el texto o la posición del mensaje, escribe `<mimi-form-error>`.
 */
@Component({
  selector: 'mimi-form-field',
  imports: [MimiFormError],
  template: `
    @if (label()) {
      <label [attr.for]="controlId()" [class]="labelClasses"
        >{{ label() }}
        @if (required()) {
          <span data-slot="required" aria-hidden="true" class="text-destructive"> *</span>
        }
      </label>
    }
    @if (description()) {
      <p data-slot="description" [id]="descriptionId" [class]="helpClasses">{{ description() }}</p>
    }
    <ng-content />
    @if (hint()) {
      <p data-slot="hint" [id]="hintId" [class]="helpClasses">{{ hint() }}</p>
    }
    @if (required()) {
      <!-- Para los controles que son un <button> (Date Picker, Color Picker…), que no admiten
           aria-required (axe, aria-allowed-attr): «obligatorio» va en su descripción. -->
      <span data-slot="required-text" [id]="requiredId" hidden>{{ requiredText() }}</span>
    }
    @if (!ownError()) {
      <mimi-form-error />
    }
  `,
  providers: [{ provide: MIMI_FORM_FIELD_CONTEXT, useExisting: MimiFormField }],
  host: {
    '[class]': 'classes()',
    '[attr.data-invalid]': 'showError() ? "" : null',
    '[attr.data-disabled]': 'disabled() ? "" : null',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MimiFormField implements MimiFormFieldContext {
  /** Texto de la etiqueta. También puedes proyectar tu propio `<label>`. */
  readonly label = input<string>();
  /**
   * Mensajes de error de este campo, por clave (`required`, `email`, `minlength`…): un texto o una
   * función con los datos del error. Lo que no esté sigue en `provideMimiErrorMessages`. Sirve en
   * los tres sistemas de formularios; en Signal Forms y Reactive, el `message` del propio
   * validador gana (`withMessage`).
   */
  readonly errors = input<MimiErrorMessages>();
  /** Texto de ayuda entre la etiqueta y el control (qué se pide). Va en el `aria-describedby`. */
  readonly description = input<string>();
  /** Texto de ayuda debajo del control (formato, límites). Va en el `aria-describedby`. */
  readonly hint = input<string>();
  /**
   * Campo obligatorio: asterisco en la etiqueta (los lectores no lo leen) y `aria-required` en el
   * control. La validación sigue siendo la de tu formulario.
   */
  readonly required = input(false, { transform: booleanAttribute });
  /**
   * Muestra el mensaje a mano, para un error que no es de este control (dos contraseñas distintas,
   * que valida el grupo). `undefined`, por defecto: decide el control. `false`: no se muestra.
   */
  readonly showErrorInput = input<boolean | undefined>(undefined, { alias: 'showError' });
  readonly userClass = input('', { alias: 'class' });

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly messages = inject(MIMI_ERROR_MESSAGES);
  private readonly controls = contentChildren(MIMI_FIELD_CONTROL, { descendants: true });
  /** El primero que no sea un acompañante; si solo hay acompañantes, el primero. */
  private readonly control = computed(() => {
    const controls = this.controls();
    return controls.find((control) => !control.companion) ?? controls.at(0);
  });
  protected readonly ownError = contentChild(MimiFormError, { descendants: true });

  private readonly baseId = `mimi-form-field-${nextId++}`;
  readonly errorId = `${this.baseId}-error`;
  protected readonly descriptionId = `${this.baseId}-description`;
  protected readonly hintId = `${this.baseId}-hint`;
  protected readonly requiredId = `${this.baseId}-required`;
  protected readonly requiredText = computed(() =>
    mimiErrorText({ kind: 'required', params: {} }, this.messages),
  );
  protected readonly helpClasses = 'text-[0.8125rem] text-muted-foreground';
  /** id del control (el suyo o el que le asigna el form-field). */
  protected readonly controlId = signal<string | null>(null);

  readonly showError = computed(
    () => this.showErrorInput() ?? this.control()?.showInvalid() ?? false,
  );
  protected readonly disabled = computed(() => this.control()?.fieldState.disabled() ?? false);
  readonly message = computed(() => {
    const error = this.control()?.fieldState.errors()[0];
    if (!error) return mimiErrorText({ kind: 'default', params: {} }, this.messages);
    // Orden: <mimi-form-error> explícito > `message` del validador > `errors` del campo >
    // provideMimiErrorMessages > predeterminado.
    if (error.message) return error.message;
    const local = this.errors();
    if (local) {
      const entry = Object.entries(local).find(([key]) => key.toLowerCase() === error.kind)?.[1];
      if (entry !== undefined) return typeof entry === 'function' ? entry(error.params) : entry;
    }
    return mimiErrorText(error, this.messages);
  });

  protected readonly classes = computed(() =>
    cn(
      // La etiqueta (la de label="…" o la tuya) se pone roja con error.
      'flex flex-col gap-[var(--mimi-field-gap,0.375rem)] [&[data-invalid]>label]:text-[color:var(--mimi-field-error,var(--mimi-destructive))]',
      this.userClass(),
    ),
  );

  protected readonly labelClasses =
    'font-[family-name:var(--mimi-font-label,revert-layer)] text-[length:var(--mimi-field-label-size,0.875rem)] leading-[calc(1.25/0.875)] font-[weight:var(--mimi-field-label-weight,500)] tracking-[var(--mimi-label-tracking,revert-layer)] [text-transform:var(--mimi-label-case,revert-layer)]';

  /** Las etiquetas del usuario a las que se les puso el `for`: si el control cambia, se actualiza. */
  private readonly linkedLabels = new WeakSet<Element>();
  /** El elemento al que se le puso `aria-required`, para quitarlo cuando deja de ser obligatorio. */
  private requiredElement: Element | null = null;
  /** El elemento al que se le puso `aria-labelledby`, y el valor. */
  private named: { element: Element; id: string } | null = null;

  constructor() {
    // Conecta el control: id, etiquetas propias sin `for`, nombre y aria-describedby del mensaje.
    // Después de cada render y no solo cuando cambia algo de aquí: el control enlaza sus propios
    // aria-* y, al cambiar uno, Angular reescribe el atributo entero y borra lo agregado.
    afterEveryRender({ mixedReadWrite: () => this.connect() });
  }

  private connect(): void {
    const control = this.control();
    if (!control) {
      this.controlId.set(null);
      return;
    }
    const element = control.controlElement;
    if (!element.id) element.id = `${this.baseId}-control`;
    this.controlId.set(element.id);

    const labels = Array.from(this.host.querySelectorAll<HTMLLabelElement>(':scope > label'));
    for (const label of labels) {
      if (!label.hasAttribute('for')) this.linkedLabels.add(label);
      if (this.linkedLabels.has(label) && label.htmlFor !== element.id) label.htmlFor = element.id;
    }
    this.nameFrom(
      labels.find((label) => label.htmlFor === element.id),
      control.labelledElement ?? element,
    );

    // Un <button>, un slider o un grupo no admiten aria-required (axe, aria-allowed-attr): en su
    // lugar, el texto «obligatorio» va en su descripción.
    const canRequire =
      element.tagName !== 'BUTTON' &&
      !NO_REQUIRED_ROLES.includes(element.getAttribute('role') ?? '');
    // Si el control ya dice «obligatorio» (su propio `required`), no se repite.
    const ownRequired = !!element.querySelector('[data-slot="required-text"]')?.textContent?.trim();
    // La descripción y la ayuda, antes del error; cada id una sola vez.
    const wanted = [
      this.description() ? this.descriptionId : null,
      this.hint() ? this.hintId : null,
      this.required() && !canRequire && !ownRequired ? this.requiredId : null,
      this.errorId,
    ].filter((id): id is string => !!id);
    this.describe(element, wanted);
    for (const other of control.describedElements ?? []) this.describe(other, wanted);

    if (this.required() && canRequire) {
      if (!element.hasAttribute('aria-required')) {
        element.setAttribute('aria-required', 'true');
        this.requiredElement = element;
      }
    } else if (this.requiredElement) {
      if (!control.required?.()) this.requiredElement.removeAttribute('aria-required');
      this.requiredElement = null;
    }
  }

  /** Suma los ids de este campo. Los que ya no existen se quitan (no quedan colgando). */
  private describe(element: HTMLElement, wanted: readonly string[]): void {
    const current = (element.getAttribute('aria-describedby') ?? '').split(/\s+/).filter(Boolean);
    const ours = [this.descriptionId, this.hintId, this.requiredId];
    const kept = current.filter((id) => !ours.includes(id) || wanted.includes(id));
    const missing = wanted.filter((id) => !kept.includes(id));
    if (missing.length || kept.length !== current.length) {
      element.setAttribute('aria-describedby', [...kept, ...missing].join(' '));
    }
  }

  /**
   * `<label for>` solo nombra a un campo o un botón. Un grupo, un árbol o un slider sin nombre
   * propio se nombra con `aria-labelledby`; si después recibe uno, se quita.
   */
  private nameFrom(label: HTMLLabelElement | undefined, element: HTMLElement): void {
    const stale =
      this.named?.element !== element ||
      this.named.id !== label?.id ||
      element.hasAttribute('aria-label');
    if (this.named && stale) {
      const { element: old, id } = this.named;
      if (old.getAttribute('aria-labelledby') === id) old.removeAttribute('aria-labelledby');
      this.named = null;
    }
    if (!label || LABELABLE.test(element.tagName)) return;
    if (element.hasAttribute('aria-label') || element.hasAttribute('aria-labelledby')) return;
    if (!label.id) label.id = `${this.baseId}-label`;
    element.setAttribute('aria-labelledby', label.id);
    this.named = { element, id: label.id };
  }
}

/** Todas las piezas de FormField, para importarlas juntas. */
export const MimiFormFieldImports = [MimiFormField, MimiFormError] as const;
