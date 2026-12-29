import { FocusKeyManager, type FocusableOption } from '@angular/cdk/a11y';
import { Directionality } from '@angular/cdk/bidi';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  Injector,
  afterRenderEffect,
  booleanAttribute,
  computed,
  effect,
  inject,
  input,
  isDevMode,
  model,
  numberAttribute,
  output,
  signal,
  viewChildren,
} from '@angular/core';
import type { FormValueControl } from '@angular/forms/signals';
import { cn } from '@/components/ui/utils/cn';
import { MimiSized } from '@/components/ui/utils/size';
import {
  MIMI_FIELD_CONTROL,
  type MimiFieldControl,
  injectFieldState,
} from '@/components/ui/utils/field-state';
import { MIMI_RATING_TEXT } from './rating-texts';

/*
 * Rating (prefijo de tokens `rating`, spec 13).
 *
 * Editable: el patrón «Radio Group» de la APG (como su ejemplo «Rating Radio Group»): un
 * `radiogroup` con una estrella `radio` por punto, una sola parada de Tab y las flechas que
 * mueven y eligen. Solo lectura: una imagen con su texto («3,5 de 5 estrellas»), que admite
 * medias (o cualquier fracción) para mostrar un promedio.
 */

/** El trazo de la estrella de Lucide (ISC). */
const STAR =
  'M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z';

/** Una estrella: el tamaño de la escala y su color (llena, o vacía con el borde). */
const STAR_BOX =
  'relative inline-flex size-[var(--mimi-rating-s,var(--mimi-rating-size,1.25rem))] shrink-0 [&>svg]:size-full';
const FULL =
  'fill-[color:var(--mimi-rating-fill,var(--mimi-warning))] stroke-[color:var(--mimi-rating-stroke,var(--mimi-warning-soft-foreground))]';
const EMPTY =
  'fill-transparent stroke-[color:var(--mimi-rating-empty,var(--mimi-muted-foreground))]';

/**
 * El botón de cada estrella editable: sin fondo; foco y clic como Checkbox. El área táctil solo
 * crece en alto: a lo ancho taparía a la estrella de al lado. Nunca mide menos de 24 × 24 px.
 */
const STAR_BUTTON = cn(
  'relative mimi-touch-y inline-flex min-h-6 min-w-6 cursor-pointer items-center justify-center rounded-[var(--mimi-radius-sm)] border-0 bg-transparent p-0.5 mimi-transition',
  'focus-visible:outline-[length:calc(var(--mimi-focus-ring-width,3px)_-_1px)] focus-visible:outline-offset-1 focus-visible:outline-ring',
  'enabled:active:scale-(--mimi-press-scale-sm) disabled:cursor-not-allowed',
);

let nextId = 0;

class MimiRatingStar implements FocusableOption {
  constructor(
    readonly value: number,
    readonly element: HTMLButtonElement,
    private readonly isDisabled: () => boolean,
  ) {}
  get disabled(): boolean {
    return this.isDisabled();
  }
  focus(): void {
    this.element.focus();
  }
}

/**
 * Rating:
 *
 * ```html
 * <mimi-rating aria-label="Tu valoración" [(value)]="puntos" />
 * <mimi-rating readonly [value]="4.5" />
 * ```
 *
 * `value` es un número de 1 a `max` (o `null`, sin calificar). Implementa `FormValueControl`:
 * funciona con `[formField]`, `formControlName` y `[(ngModel)]`.
 */
@Component({
  selector: 'mimi-rating',
  hostDirectives: [{ directive: MimiSized, inputs: ['size'] }],
  providers: [{ provide: MIMI_FIELD_CONTROL, useExisting: MimiRating }],
  template: `
    @if (readonly()) {
      <!-- Con aria-labelledby, el nombre es tu etiqueta y este texto, el valor. -->
      <span [id]="valueId" hidden>{{ valueText() }}</span>
      @for (star of stars(); track star) {
        <span aria-hidden="true" [class]="starBox">
          <svg viewBox="0 0 24 24" stroke-width="1.5" stroke-linejoin="round" [class]="empty">
            <path [attr.d]="path" />
          </svg>
          @if (fill(star) > 0) {
            <!-- La parte llena, recortada por la fracción (de inicio a fin, también en RTL). -->
            <span
              data-slot="fill"
              class="absolute inset-y-0 start-0 overflow-hidden"
              [style.width.%]="fill(star) * 100"
            >
              <svg
                viewBox="0 0 24 24"
                stroke-width="1.5"
                stroke-linejoin="round"
                class="h-full w-[var(--mimi-rating-s,var(--mimi-rating-size,1.25rem))] max-w-none rtl:-scale-x-100"
                [class]="full"
              >
                <path [attr.d]="path" />
              </svg>
            </span>
          }
        </span>
      }
    } @else {
      @for (star of stars(); track star) {
        <button
          #starEl
          type="button"
          role="radio"
          [class]="starButton"
          [disabled]="disabled()"
          [attr.aria-checked]="value() === star"
          [attr.aria-label]="texts.star(star)"
          [attr.tabindex]="isTabStop(star) ? 0 : -1"
          [attr.data-state]="star <= shown() ? 'on' : 'off'"
          (click)="select(star)"
          (pointerenter)="hovered.set(star)"
          (focus)="onFocus(star)"
        >
          <span aria-hidden="true" [class]="starBox">
            <svg
              viewBox="0 0 24 24"
              stroke-width="1.5"
              stroke-linejoin="round"
              [class]="star <= shown() ? full : empty"
            >
              <path [attr.d]="path" />
            </svg>
          </span>
        </button>
      }
    }
  `,
  host: {
    '[attr.role]': 'readonly() ? "img" : "radiogroup"',
    // Solo lectura: el nombre es el valor («4,5 de 5 estrellas»), detrás de tu etiqueta.
    '[attr.aria-label]': 'readonly() ? readonlyLabel() : ariaLabel() || null',
    '[attr.aria-labelledby]': 'labelledBy()',
    '[attr.aria-describedby]': 'ariaDescribedby() || null',
    '[attr.aria-disabled]': '!readonly() && disabled() ? "true" : null',
    '[attr.aria-required]': '!readonly() && required() ? "true" : null',
    '[attr.aria-invalid]': '!readonly() && showInvalid() ? "true" : null',
    '[attr.data-readonly]': 'readonly() ? "" : null',
    '[attr.data-disabled]': 'disabled() ? "" : null',
    '[attr.data-invalid]': 'showInvalid() ? "" : null',
    '[class]': 'classes()',
    '(keydown)': 'onKeydown($event)',
    '(pointerleave)': 'hovered.set(null)',
    '(focusout)': 'onFocusOut($event)',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MimiRating implements FormValueControl<number | null>, MimiFieldControl {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  protected readonly texts = inject(MIMI_RATING_TEXT);

  /** La calificación: de 1 a `max`, o `null`. En solo lectura admite fracciones (4.5). */
  readonly value = model<number | null>(null);
  /** Cuántas estrellas (la calificación máxima). Por defecto, 5. También lo escribe Signal Forms. */
  readonly max = input<number | undefined, unknown>(undefined, {
    transform: (value: unknown) =>
      value === null || value === undefined || value === '' ? undefined : numberAttribute(value),
  });
  /** Las estrellas que se dibujan: `max`, o 5. */
  protected readonly count = computed(() => {
    const max = this.max();
    return max !== undefined && max >= 1 ? Math.floor(max) : 5;
  });
  readonly disabled = input(false, { transform: booleanAttribute });
  /** Solo lectura: una imagen con el valor (admite fracciones); no se enfoca ni cambia. */
  readonly readonly = input(false, { transform: booleanAttribute });
  /** Los pasa el formulario. Se muestra el error si es inválido y se tocó o modificó. */
  readonly invalid = input(false, { transform: booleanAttribute });
  readonly touched = input(false, { transform: booleanAttribute });
  readonly dirty = input(false, { transform: booleanAttribute });
  readonly required = input(false, { transform: booleanAttribute });
  /** Nombre accesible del grupo (o `aria-labelledby`, o la etiqueta de `mimi-form-field`). */
  readonly ariaLabel = input<string>(undefined, { alias: 'aria-label' });
  readonly ariaLabelledby = input<string>(undefined, { alias: 'aria-labelledby' });
  readonly ariaDescribedby = input<string>(undefined, { alias: 'aria-describedby' });
  readonly userClass = input('', { alias: 'class' });

  /** Se emite cuando el foco sale del control: marca el control como tocado. */
  readonly touch = output<void>();

  readonly fieldState = injectFieldState();
  get controlElement(): HTMLElement {
    return this.host;
  }
  readonly showInvalid = computed(() => this.invalid() && (this.touched() || this.dirty()));

  protected readonly path = STAR;
  protected readonly starBox = STAR_BOX;
  protected readonly starButton = STAR_BUTTON;
  protected readonly full = FULL;
  protected readonly empty = EMPTY;

  protected readonly stars = computed(() => Array.from({ length: this.count() }, (_, i) => i + 1));
  /** La estrella bajo el puntero: se ven llenas hasta ella (no en deshabilitado). */
  protected readonly hovered = signal<number | null>(null);
  /** Hasta dónde se ven llenas: la del puntero o el valor. */
  protected readonly shown = computed(() => {
    const hovered = this.disabled() ? null : this.hovered();
    return hovered ?? this.value() ?? 0;
  });
  /** La parada de Tab: la elegida o, sin elegir, la primera. */
  private readonly tabStop = computed(() => {
    const value = this.value();
    return value !== null && this.stars().includes(value) ? value : 1;
  });
  /** El valor en palabras: «4,5 de 5 estrellas». */
  protected readonly valueText = computed(() => {
    const value = this.value();
    return value === null || value === undefined || !(value > 0)
      ? this.texts.none
      : this.texts.value(Math.min(value, this.count()), this.count());
  });
  protected readonly readonlyLabel = computed(() => {
    const own = this.ariaLabel();
    return own ? `${own}: ${this.valueText()}` : this.valueText();
  });
  protected readonly valueId = `mimi-rating-${nextId++}-value`;
  protected readonly labelledBy = computed(() => {
    const own = this.ariaLabelledby();
    if (!own) return null;
    return this.readonly() ? `${own} ${this.valueId}` : own;
  });

  protected readonly classes = computed(() =>
    cn(
      'inline-flex items-center align-middle',
      // Error: un filo como el de Toggle Group (las estrellas no tienen borde de campo).
      this.showInvalid() &&
        'rounded-[var(--mimi-radius-sm)] ring-[length:var(--mimi-border-width,1px)] ring-[color:var(--mimi-input-error,var(--mimi-destructive))]',
      this.disabled() && 'opacity-[var(--mimi-disabled-opacity,0.5)]',
      this.userClass(),
    ),
  );

  private readonly buttons = viewChildren<ElementRef<HTMLButtonElement>>('starEl');
  private readonly items = computed(() =>
    this.buttons().map(
      (ref, i) => new MimiRatingStar(i + 1, ref.nativeElement, () => this.disabled()),
    ),
  );
  private readonly dir = inject(Directionality).valueSignal;
  private readonly manager = new FocusKeyManager(this.items, inject(Injector))
    .withWrap()
    .withVerticalOrientation(true);

  constructor() {
    effect(() => this.manager.withHorizontalOrientation(this.dir()));
    inject(DestroyRef).onDestroy(() => this.manager.destroy());
    // Dentro de mimi-form-field, su <label for> no nombra a un elemento que no es un campo: si el
    // grupo no tiene nombre propio, se nombra con esa etiqueta. Escribe en la fase de lectura a
    // propósito: el form-field le pone el id en `mixedReadWrite`, y esto va después.
    let named = false;
    afterRenderEffect({
      read: () => {
        // En solo lectura el nombre es la puntuación: la etiqueta puesta antes la taparía.
        if (this.readonly() && named) this.host.removeAttribute('aria-labelledby');
        named = false;
        if (this.readonly() || this.ariaLabel() || this.ariaLabelledby() || !this.host.id) return;
        const id = this.host.id;
        // Desde la raíz del control (el documento, una sombra o el árbol aún sin conectar).
        const root = this.host.getRootNode() as ParentNode;
        const label = Array.from(root.querySelectorAll<HTMLLabelElement>('label[for]')).find(
          (candidate) => candidate.htmlFor === id,
        );
        if (!label) return;
        if (!label.id) label.id = `${id}-label`;
        this.host.setAttribute('aria-labelledby', label.id);
        named = true;
      },
    });
    if (isDevMode()) {
      afterRenderEffect({
        read: () => {
          if (this.readonly() || this.ariaLabel() || this.ariaLabelledby() || this.warned) return;
          if (this.host.getAttribute('aria-labelledby')?.trim()) return;
          this.warned = true;
          console.warn('[Mimi] Rating: el grupo no tiene aria-label (su nombre accesible).');
        },
      });
    }
  }

  private warned = false;

  /** Cuánto se llena una estrella en solo lectura (0 a 1). */
  protected fill(star: number): number {
    const value = this.value() ?? 0;
    return Math.max(0, Math.min(1, value - (star - 1)));
  }

  protected isTabStop(star: number): boolean {
    return this.tabStop() === star;
  }

  protected select(star: number): void {
    if (this.disabled() || this.readonly()) return;
    if (this.value() !== star) this.value.set(star);
  }

  /** Las flechas mueven el foco y eligen, con vuelta (en RTL, ← y → al revés). */
  protected onKeydown(event: KeyboardEvent): void {
    if (this.readonly() || this.disabled()) return;
    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)) return;
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    // Con el puntero quieto encima, se ve lo que eligen las flechas y no la estrella del puntero.
    this.hovered.set(null);
    this.manager.onKeydown(event);
    const item = this.manager.activeItem;
    if (item) this.select(item.value);
  }

  protected onFocus(star: number): void {
    const item = this.items()[star - 1];
    if (item) this.manager.updateActiveItem(item);
  }

  protected onFocusOut(event: FocusEvent): void {
    const next = event.relatedTarget as Node | null;
    if (next && this.host.contains(next)) return;
    this.touch.emit();
  }

  /** Enfoca la parada de Tab. Lo usa Signal Forms para llevar el foco al campo con error. */
  focus(options?: FocusOptions): void {
    this.items()[this.tabStop() - 1]?.element.focus(options);
  }
}
