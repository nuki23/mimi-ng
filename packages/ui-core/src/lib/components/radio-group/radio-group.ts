import { FocusKeyManager, type FocusableOption } from '@angular/cdk/a11y';
import { Directionality } from '@angular/cdk/bidi';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  Directive,
  ElementRef,
  Injector,
  afterRenderEffect,
  booleanAttribute,
  computed,
  contentChild,
  contentChildren,
  effect,
  inject,
  input,
  isDevMode,
  model,
  output,
  signal,
  untracked,
} from '@angular/core';
import type { FormValueControl } from '@angular/forms/signals';
import { cn } from '@/components/ui/utils/cn';
import { MimiSized } from '@/components/ui/utils/size';
import { buttonFocusStyles } from '@/components/ui/utils/control-styles';
import {
  MIMI_FIELD_CONTROL,
  type MimiFieldControl,
  injectFieldState,
} from '@/components/ui/utils/field-state';

/*
 * Radio Group (prefijo de tokens `radio-group`, spec 13).
 *
 * Patrón «Radio Group» de la APG: `radiogroup` con `radio`, una sola parada de Tab (el elegido
 * o, sin elegido, el primero habilitado), las flechas mueven el foco y eligen (con vuelta, sin
 * los deshabilitados) y Espacio elige el enfocado. El foco itinerante usa el FocusKeyManager de
 * @angular/cdk/a11y, como Toggle Group.
 *
 * Cada opción es el `radio` (no hay un input nativo dentro): su nombre es su texto
 * (`aria-labelledby`) y su descripción, la de `[mimiRadioGroupDescription]`.
 */

/** `list`: un círculo y el texto. `card`: cada opción es una tarjeta. */
export type MimiRadioGroupVariant = 'list' | 'card';
export type MimiRadioGroupOrientation = 'vertical' | 'horizontal';

let nextId = 0;

const GROUP =
  'flex font-sans text-[length:var(--mimi-size-text,0.875rem)] gap-[var(--mimi-radio-group-gap,0.75rem)]';
const ORIENTATION: Record<MimiRadioGroupOrientation, string> = {
  vertical: 'flex-col',
  horizontal: 'flex-row flex-wrap',
};

/*
 * Las clases de cada estado se eligen en TypeScript (no con `data-[…]:` encadenados): el mismo
 * aspecto con menos CSS (spec 10), como Toggle Group.
 */
const ITEM =
  'group/radio relative cursor-pointer items-start text-start select-none mimi-transition';
/** En la lista, el foco se dibuja en el círculo (`CIRCLE_FOCUS`), como Checkbox. */
const LIST_ITEM = 'inline-flex gap-2.5 outline-none';

/** En las tarjetas, el foco es el contorno de los botones en la tarjeta entera. */
const CARD_ITEM = cn(
  'flex gap-3 rounded-[var(--mimi-radio-group-card-radius,var(--mimi-radius-card))] border-[length:var(--mimi-border-width,1px)] bg-[color:var(--mimi-radio-group-card-bg,var(--mimi-card))] p-[var(--mimi-radio-group-card-padding,1rem)]',
  buttonFocusStyles,
);

const ITEM_VARIANT: Record<MimiRadioGroupVariant, string> = { list: LIST_ITEM, card: CARD_ITEM };
const CARD_OFF = 'border-[color:var(--mimi-radio-group-card-border,var(--mimi-border))]';
const CARD_ON =
  'border-[color:var(--mimi-radio-group-checked,var(--mimi-primary-edge,var(--mimi-primary)))] ring-[length:var(--mimi-border-width,1px)] ring-[color:var(--mimi-radio-group-checked,var(--mimi-primary-edge,var(--mimi-primary)))]';
const CARD_HOVER =
  'hover:border-[color:var(--mimi-choice-border-hover,var(--mimi-input-border-hover,var(--mimi-input-hover)))]';
/** La tarjeta se hunde al presionar, como Button. */
const CARD_PRESS = 'active:scale-(--mimi-press-scale)';
const CARD_INVALID =
  'border-[color:var(--mimi-input-error,var(--mimi-destructive))] ring-[color:var(--mimi-input-error,var(--mimi-destructive))]';
const ITEM_DISABLED = 'cursor-not-allowed opacity-[var(--mimi-disabled-opacity,0.5)]';

/** El círculo: el tamaño de la casilla de Checkbox, alineado con la primera línea del texto. */
const CIRCLE =
  'mimi-transition inline-flex size-[var(--mimi-checkbox-s,var(--mimi-checkbox-size,1rem))] mt-[calc((1lh_-_var(--mimi-checkbox-s,var(--mimi-checkbox-size,1rem)))/2)] shrink-0 items-center justify-center rounded-full border-[length:var(--mimi-border-width,1px)]';
const CIRCLE_OFF =
  'border-[color:var(--mimi-radio-group-border,var(--mimi-input))] bg-input-background';
const CIRCLE_ON =
  'border-[color:var(--mimi-primary-edge,color-mix(in_srgb,var(--mimi-radio-group-checked,var(--mimi-primary))_var(--mimi-choice-edge,100%),transparent))] bg-[color:color-mix(in_srgb,var(--mimi-radio-group-checked,var(--mimi-primary))_var(--mimi-choice-tint,100%),var(--mimi-card))] shadow-[shadow:var(--mimi-choice-on-shadow,var(--mimi-shadow-primary))]';
/** El borde de hover de los campos y un halo suave alrededor (0.10.0). */
const CIRCLE_HOVER =
  'group-hover/radio:border-[color:var(--mimi-choice-border-hover,var(--mimi-input-border-hover,var(--mimi-input-hover)))] group-hover/radio:[--tw-inset-shadow:var(--mimi-choice-halo,0_0_transparent)]';
const CIRCLE_INVALID =
  'border-[color:var(--mimi-input-error,var(--mimi-destructive))] shadow-[shadow:var(--mimi-choice-error-shadow,0_0_transparent)]';
/** El elegido conserva su sombra si el tema no pone la del error. */
const CIRCLE_ON_INVALID =
  'shadow-[shadow:var(--mimi-choice-error-shadow,var(--mimi-choice-on-shadow,var(--mimi-shadow-primary)))]';
/** Presionar la opción hunde el círculo y le crece el halo, como la casilla de Checkbox. */
const CIRCLE_PRESS =
  'group-active/radio:scale-(--mimi-press-scale-sm) group-active/radio:ring-[length:var(--mimi-focus-ring-width,3px)] group-active/radio:ring-ring-soft';
/**
 * El punto: siempre está y entra con escala (`mimi-transition` anima `scale`). El borde
 * transparente solo se ve en alto contraste, donde el navegador quita el fondo.
 */
const DOT =
  'size-[var(--mimi-choice-dot-size,40%)] rounded-full border-[length:var(--mimi-border-width,1px)] border-transparent bg-[color:var(--mimi-radio-group-dot,color-mix(in_srgb,var(--mimi-radio-group-checked,var(--mimi-primary))_var(--mimi-choice-dot-mix,0%),var(--mimi-primary-foreground)))] mimi-transition';
const CIRCLE_FOCUS =
  'group-focus-visible/radio:outline-[length:calc(var(--mimi-focus-ring-width,3px)_-_1px)] group-focus-visible/radio:outline-offset-2 group-focus-visible/radio:outline-ring';

/** Texto de la opción: en `card`, el título. */
const LABEL: Record<MimiRadioGroupVariant, string> = {
  list: '',
  card: 'font-medium text-foreground',
};

/** Ícono de la tarjeta: `<span mimiRadioGroupIcon><svg …></svg></span>`. Decorativo. */
@Directive({
  selector: '[mimiRadioGroupIcon]',
  host: {
    'aria-hidden': 'true',
    'data-slot': 'icon',
    '[class]': 'classes()',
  },
})
export class MimiRadioGroupIcon {
  readonly userClass = input('', { alias: 'class' });
  protected readonly classes = computed(() =>
    cn(
      'inline-flex shrink-0 text-muted-foreground group-data-[state=checked]/radio:text-[color:var(--mimi-radio-group-checked,var(--mimi-primary-text,var(--mimi-primary)))] [&_svg]:pointer-events-none [&_svg]:size-5 [&_svg]:shrink-0',
      this.userClass(),
    ),
  );
}

/** Texto de apoyo de una opción: es su descripción accesible (`aria-describedby`). */
@Directive({
  selector: '[mimiRadioGroupDescription]',
  host: {
    'data-slot': 'description',
    '[id]': 'item.descriptionId',
    '[class]': 'classes()',
  },
})
export class MimiRadioGroupDescription {
  protected readonly item = inject(MimiRadioGroupItem);
  readonly userClass = input('', { alias: 'class' });
  protected readonly classes = computed(() =>
    cn('block text-[0.9em] text-muted-foreground', this.userClass()),
  );
}

/**
 * Una opción:
 *
 * ```html
 * <mimi-radio-group-item value="express">
 *   Exprés
 *   <span mimiRadioGroupDescription>Mañana, antes de las 14:00</span>
 * </mimi-radio-group-item>
 * ```
 */
@Component({
  selector: 'mimi-radio-group-item',
  template: `
    <span aria-hidden="true" data-slot="indicator" [class]="circleClasses()">
      <span data-slot="dot" [class]="dotClasses()"></span>
    </span>
    <ng-content select="[mimiRadioGroupIcon]" />
    <span class="flex min-w-0 flex-1 flex-col gap-0.5">
      <span data-slot="label" [id]="labelId" [class]="labelClasses()"><ng-content /></span>
      <ng-content select="[mimiRadioGroupDescription]" />
    </span>
  `,
  host: {
    role: 'radio',
    '[attr.aria-checked]': 'on()',
    '[attr.aria-disabled]': 'isDisabled() ? "true" : null',
    '[attr.aria-label]': 'ariaLabel() || null',
    '[attr.aria-labelledby]': 'ariaLabel() ? null : labelId',
    '[attr.aria-describedby]': 'description() ? descriptionId : null',
    '[attr.tabindex]': 'tabIndex()',
    '[attr.data-state]': 'on() ? "checked" : "unchecked"',
    '[attr.data-variant]': 'group.variant()',
    '[attr.data-disabled]': 'isDisabled() ? "" : null',
    '[class]': 'classes()',
    '(click)': 'group.select(this)',
    '(keydown.space)': '$event.preventDefault(); group.select(this)',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MimiRadioGroupItem implements FocusableOption {
  /** El valor de la opción (único en el grupo). */
  readonly value = input.required<unknown>();
  /** Solo esta opción: no se puede elegir y las flechas la saltan. */
  readonly itemDisabled = input(false, { alias: 'disabled', transform: booleanAttribute });
  /** Para una opción sin texto visible. */
  readonly ariaLabel = input<string>(undefined, { alias: 'aria-label' });
  /** Clases de la opción, mezcladas con `cn()` (gana la del usuario). */
  readonly userClass = input('', { alias: 'class' });

  /** Uso interno. */
  readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  protected readonly group = inject(MimiRadioGroup);
  private readonly id = `mimi-radio-${nextId++}`;
  protected readonly labelId = `${this.id}-label`;
  /** Uso interno: el id de su descripción. */
  readonly descriptionId = `${this.id}-description`;
  protected readonly description = contentChild(MimiRadioGroupDescription);

  /** Deshabilitada: ella o el grupo entero. */
  readonly isDisabled = computed(() => this.itemDisabled() || this.group.disabled());

  /** Para el FocusKeyManager. */
  get disabled(): boolean {
    return this.isDisabled();
  }

  protected readonly on = computed(() => this.group.isOn(this.value()));
  private readonly editable = computed(
    () => !this.isDisabled() && !this.group.readonly() && !this.on(),
  );
  /** Se hunde al presionar: habilitada y editable (también la elegida, como Checkbox). */
  private readonly pressable = computed(() => !this.isDisabled() && !this.group.readonly());
  /** Deshabilitada, sin tabindex: tampoco la enfoca el clic, como un radio nativo. */
  protected readonly tabIndex = computed(() =>
    this.isDisabled() ? null : this.group.isTabStop(this) ? 0 : -1,
  );

  protected readonly classes = computed(() => {
    const variant = this.group.variant();
    const card = variant === 'card';
    const invalid = this.group.showInvalid();
    return cn(
      ITEM,
      ITEM_VARIANT[variant],
      card && (this.on() ? CARD_ON : CARD_OFF),
      card && this.editable() && CARD_HOVER,
      card && this.pressable() && CARD_PRESS,
      card && invalid && CARD_INVALID,
      card && this.group.orientation() === 'horizontal' && 'flex-1',
      this.group.readonly() && 'cursor-default',
      this.isDisabled() && ITEM_DISABLED,
      this.userClass(),
    );
  });
  protected readonly circleClasses = computed(() => {
    const card = this.group.variant() === 'card';
    return cn(
      CIRCLE,
      this.on() ? CIRCLE_ON : CIRCLE_OFF,
      this.editable() && CIRCLE_HOVER,
      !card && this.pressable() && CIRCLE_PRESS,
      this.group.showInvalid() && CIRCLE_INVALID,
      this.group.showInvalid() && this.on() && CIRCLE_ON_INVALID,
      // En la tarjeta, el círculo es la marca, al final; el foco lo dibuja la tarjeta.
      card ? 'order-last ms-auto' : CIRCLE_FOCUS,
    );
  });
  protected readonly dotClasses = computed(() => cn(DOT, this.on() ? 'scale-100' : 'scale-0'));
  protected readonly labelClasses = computed(() => LABEL[this.group.variant()]);

  focus(): void {
    this.element.focus();
  }
}

/**
 * Radio Group:
 *
 * ```html
 * <mimi-radio-group aria-label="Envío" [(value)]="envio">
 *   <mimi-radio-group-item value="normal">Normal</mimi-radio-group-item>
 *   <mimi-radio-group-item value="express">Exprés</mimi-radio-group-item>
 * </mimi-radio-group>
 * ```
 *
 * Implementa `FormValueControl`: funciona con `[formField]`, `formControlName` y `[(ngModel)]`.
 * Un valor sin opción se conserva (no se cambia por `null`).
 */
@Component({
  selector: 'mimi-radio-group',
  hostDirectives: [{ directive: MimiSized, inputs: ['size'] }],
  // mimi-form-field lo encuentra por este token para mostrar el mensaje de error.
  providers: [{ provide: MIMI_FIELD_CONTROL, useExisting: MimiRadioGroup }],
  template: `<ng-content />`,
  host: {
    role: 'radiogroup',
    '[attr.aria-label]': 'ariaLabel() || null',
    '[attr.aria-labelledby]': 'ariaLabelledby() || null',
    '[attr.aria-describedby]': 'ariaDescribedby() || null',
    '[attr.aria-disabled]': 'disabled() ? "true" : null',
    '[attr.aria-readonly]': 'readonly() ? "true" : null',
    '[attr.aria-required]': 'required() ? "true" : null',
    '[attr.aria-invalid]': 'showInvalid() ? "true" : null',
    '[attr.data-variant]': 'variant()',
    '[attr.data-orientation]': 'orientation()',
    '[attr.data-disabled]': 'disabled() ? "" : null',
    '[attr.data-readonly]': 'readonly() ? "" : null',
    '[attr.data-invalid]': 'showInvalid() ? "" : null',
    '[class]': 'classes()',
    '(keydown)': 'onKeydown($event)',
    '(focusin)': 'onFocusIn($event)',
    '(focusout)': 'onFocusOut($event)',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MimiRadioGroup<T = unknown> implements FormValueControl<T | null>, MimiFieldControl {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  /** La opción elegida. Admite `[(value)]`. */
  readonly value = model<T | null>(null);
  readonly variant = input<MimiRadioGroupVariant>('list');
  /** En una columna (por defecto) o en una fila. Las flechas funcionan igual en los dos. */
  readonly orientation = input<MimiRadioGroupOrientation>('vertical');
  readonly disabled = input(false, { transform: booleanAttribute });
  /** Solo lectura: se ve la elegida y las flechas mueven el foco, pero no cambia. */
  readonly readonly = input(false, { transform: booleanAttribute });
  /** Los pasa el formulario. Se muestra el error si es inválido y se tocó o modificó. */
  readonly invalid = input(false, { transform: booleanAttribute });
  readonly touched = input(false, { transform: booleanAttribute });
  readonly dirty = input(false, { transform: booleanAttribute });
  readonly required = input(false, { transform: booleanAttribute });
  /** Nombre accesible (obligatorio, o `aria-labelledby`, o la etiqueta de `mimi-form-field`). */
  readonly ariaLabel = input<string>(undefined, { alias: 'aria-label' });
  readonly ariaLabelledby = input<string>(undefined, { alias: 'aria-labelledby' });
  /** Ids de textos que describen el grupo: se suman a los de Form Field. */
  readonly ariaDescribedby = input<string>(undefined, { alias: 'aria-describedby' });
  /** Clases del grupo, mezcladas con `cn()` (gana la del usuario). */
  readonly userClass = input('', { alias: 'class' });

  /** Se emite cuando el foco sale del grupo entero: marca el control como tocado. */
  readonly touch = output<void>();

  /** Estado del formulario, con los errores, para el mensaje de mimi-form-field. */
  readonly fieldState = injectFieldState();
  /** El grupo: mimi-form-field le pone el id y el aria-describedby del mensaje. */
  get controlElement(): HTMLElement {
    return this.host;
  }

  private readonly found = contentChildren(MimiRadioGroupItem, { descendants: true });
  /** En el orden del documento. 4 es `Node.DOCUMENT_POSITION_FOLLOWING` (sin `Node` en el servidor). */
  private readonly items = computed(() =>
    [...this.found()].sort((a, b) => (a.element.compareDocumentPosition(b.element) & 4 ? -1 : 1)),
  );

  private readonly dir = inject(Directionality).valueSignal;
  private readonly manager = new FocusKeyManager(this.items, inject(Injector))
    .withWrap()
    .withVerticalOrientation(true);
  private readonly active = signal<MimiRadioGroupItem | null>(null);

  /** La parada de Tab: la elegida (si está habilitada); si no, la última enfocada o la primera. */
  private readonly tabStop = computed(() => {
    const items = this.items().filter((item) => !item.isDisabled());
    const value = this.value();
    const checked = items.find((item) => Object.is(item.value(), value));
    if (checked) return checked;
    const active = this.active();
    return active && items.includes(active) ? active : items[0];
  });
  /** Error visible (inválido y tocado o modificado). Lo lee también mimi-form-field. */
  readonly showInvalid = computed(() => this.invalid() && (this.touched() || this.dirty()));

  protected readonly classes = computed(() =>
    cn(GROUP, ORIENTATION[this.orientation()], this.userClass()),
  );

  constructor() {
    // ← y → al revés en RTL; ↑ y ↓ siempre (la APG pide las dos parejas en un radiogroup).
    effect(() => this.manager.withHorizontalOrientation(this.dir()));
    inject(DestroyRef).onDestroy(() => this.manager.destroy());
    // Dentro de mimi-form-field, su <label for> no nombra a un elemento que no es un campo: si el
    // grupo no tiene nombre propio, se nombra con esa etiqueta. Escribe en la fase de lectura a
    // propósito: el form-field le pone el id en `mixedReadWrite`, y esto va después.
    afterRenderEffect({
      read: () => {
        if (this.ariaLabel() || this.ariaLabelledby() || !this.host.id) return;
        const id = this.host.id;
        // Desde la raíz del grupo (el documento, una sombra o el árbol aún sin conectar).
        const root = this.host.getRootNode() as ParentNode;
        const label = Array.from(root.querySelectorAll<HTMLLabelElement>('label[for]')).find(
          (candidate) => candidate.htmlFor === id,
        );
        if (!label) return;
        if (!label.id) label.id = `${this.host.id}-label`;
        this.host.setAttribute('aria-labelledby', label.id);
      },
    });
    if (isDevMode()) afterRenderEffect({ read: () => this.warn(this.items()) });
  }

  /** Uso interno: ¿está elegido este valor? */
  isOn(value: unknown): boolean {
    const current = this.value();
    return current !== null && current !== undefined && Object.is(current, value);
  }

  /** Uso interno: ¿lleva `tabindex="0"`? */
  isTabStop(item: MimiRadioGroupItem): boolean {
    return this.tabStop() === item;
  }

  /** Uso interno: el clic y Espacio. */
  select(item: MimiRadioGroupItem): void {
    if (item.isDisabled() || this.readonly()) return;
    const value = item.value() as T;
    if (!this.isOn(value)) this.value.set(value);
  }

  /** Las flechas mueven el foco y eligen, con vuelta (en RTL, ← y → al revés). */
  protected onKeydown(event: KeyboardEvent): void {
    if (this.disabled()) return;
    if (!this.items().some((item) => item.element === event.target)) return;
    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)) return;
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    this.manager.onKeydown(event);
    const item = this.manager.activeItem;
    if (item) {
      this.active.set(item);
      this.select(item);
    }
  }

  /** El foco llegó a una opción (Tab, clic o código): el gestor sigue desde ahí. */
  protected onFocusIn(event: FocusEvent): void {
    const item = this.items().find((i) => i.element === event.target);
    if (!item) return;
    this.manager.updateActiveItem(item);
    this.active.set(item);
  }

  /** El foco salió del grupo entero. */
  protected onFocusOut(event: FocusEvent): void {
    const next = event.relatedTarget as Node | null;
    if (next && this.host.contains(next)) return;
    this.touch.emit();
  }

  /** Enfoca la parada de Tab. Lo usa Signal Forms para llevar el foco al campo con error. */
  focus(options?: FocusOptions): void {
    this.tabStop()?.element.focus(options);
  }

  private warned = false;
  private warn(items: readonly MimiRadioGroupItem[]): void {
    if (this.warned) return;
    const values = items.map((item) => untracked(item.value));
    const problems = [
      !this.host.getAttribute('aria-label')?.trim() &&
        !this.host.getAttribute('aria-labelledby')?.trim() &&
        'el grupo no tiene aria-label (su nombre accesible)',
      values.some((v, i) => values.findIndex((w) => Object.is(v, w)) !== i) &&
        'hay valores repetidos',
    ].filter(Boolean);
    if (!problems.length) return;
    this.warned = true;
    console.warn(`[Mimi] Radio Group: ${problems.join('; ')}.`);
  }
}

/** Todas las piezas de Radio Group, para importarlas juntas. */
export const MimiRadioGroupImports = [
  MimiRadioGroup,
  MimiRadioGroupItem,
  MimiRadioGroupIcon,
  MimiRadioGroupDescription,
] as const;
