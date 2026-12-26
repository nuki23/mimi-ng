import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  Directive,
  ElementRef,
  booleanAttribute,
  computed,
  inject,
  input,
  model,
  numberAttribute,
  signal,
} from '@angular/core';
import { cn } from '@/components/ui/utils/cn';
import { MimiSized } from '@/components/ui/utils/size';

/*
 * Accordion: secciones que se abren y se cierran, una o varias a la vez. Patrón «Accordion» de la WAI-ARIA
 * APG: cada cabecera es un botón dentro de un encabezado, con `aria-expanded` y `aria-controls`, y
 * su panel es una región con `aria-labelledby`. Base propia, no `@angular/aria/accordion`
 * (decidido por defecto el 22/11/2026): aria usa foco itinerante y deja una sola cabecera en el
 * orden de Tab; la APG pide que estén todas. ↑/↓, Inicio y Fin mueven entre cabeceras (lo opcional
 * de la APG). El panel se anima con `grid-template-rows` (sin medir alturas) y, cerrado, queda
 * `inert`: ni el foco ni los lectores entran.
 */

/** Ícono de la cabecera: el chevrón gira 180° al abrir; el más gira 45° (queda una cruz). */
export type MimiAccordionIndicator = 'chevron' | 'plus';

let nextId = 0;

const ROOT_CLASSES =
  'flex flex-col gap-[var(--mimi-box-gap,0px)] overflow-hidden rounded-[var(--mimi-accordion-radius,var(--mimi-radius-table,var(--mimi-radius-card)))] border-[length:var(--mimi-border-width,1px)] border-[color:var(--mimi-accordion-border,var(--mimi-border))] bg-[color:var(--mimi-accordion-bg,var(--mimi-box-bg,var(--mimi-card)))] p-[var(--mimi-box-gap,0px)] font-sans text-foreground';

// Cada ítem es una tarjeta dentro de la caja (`--mimi-box-*`); sin ellas (el tema «Simple»), una fila
// con una línea arriba.
const ITEM_CLASSES = cn(
  'block overflow-hidden rounded-[var(--mimi-radius-table-body,0px)] bg-[color:var(--mimi-box-card,transparent)]',
  'border-[length:var(--mimi-box-edge,0px)] border-t-[length:var(--mimi-border-width,1px)] border-[color:var(--mimi-accordion-border,var(--mimi-border))] first:border-t-[length:var(--mimi-box-edge,0px)]',
  'data-[state=open]:border-[color:var(--mimi-selected-border,var(--mimi-accordion-border,var(--mimi-border)))] data-[state=open]:shadow-[shadow:var(--mimi-box-open-shadow,0_0_transparent)]',
);

const TRIGGER_CLASSES = cn(
  'flex w-full min-h-[var(--mimi-accordion-h,52px)] cursor-pointer items-center gap-3 bg-transparent px-[var(--mimi-accordion-px,1rem)] text-left text-[length:var(--mimi-accordion-text,0.90625rem)] font-semibold text-foreground',
  'mimi-transition hover:not-aria-disabled:bg-[color:var(--mimi-accordion-hover,var(--mimi-highlight-bg,var(--mimi-accent)))]',
  // El anillo va por dentro: el contenedor recorta lo que sale (`overflow-hidden`).
  'focus-visible:outline-[length:calc(var(--mimi-focus-ring-width,3px)_-_1px)] focus-visible:-outline-offset-2 focus-visible:outline-ring',
  'aria-disabled:cursor-not-allowed aria-disabled:opacity-[var(--mimi-disabled-opacity,0.5)]',
  '[&_svg]:shrink-0',
);

// El ícono va en una cajita con borde (`--mimi-box-icon-px`); abierto, en el color de lo elegido.
const INDICATOR_CLASSES = cn(
  'box-content size-4 rounded-[var(--mimi-radius-mark,0px)] border-[length:var(--mimi-rim-width,0px)] border-[color:var(--mimi-rim,transparent)] bg-[color:var(--mimi-soft-bg,transparent)] p-[var(--mimi-box-icon-px,0px)] text-muted-foreground',
  '[[data-state=open]>&]:border-[color:var(--mimi-selected-border,transparent)] [[data-state=open]>&]:bg-[color:var(--mimi-selected-bg,transparent)] [[data-state=open]>&]:text-[color:var(--mimi-selected-fg,var(--mimi-muted-foreground))]',
  'transition-[rotate] duration-[calc(300ms*var(--mimi-motion-scale,1))] ease-[cubic-bezier(.2,.8,.2,1)] motion-reduce:transition-none',
);

const PANEL_CLASSES =
  'grid grid-rows-[0fr] transition-[grid-template-rows] duration-[calc(300ms*var(--mimi-motion-scale,1))] ease-[cubic-bezier(.2,.8,.2,1)] motion-reduce:transition-none data-[state=open]:grid-rows-[1fr]';

const CONTENT_CLASSES =
  'px-[var(--mimi-accordion-px,1rem)] pb-[var(--mimi-accordion-px,1rem)] text-[length:var(--mimi-accordion-content-text,0.84375rem)] leading-[1.6] text-pretty text-muted-foreground';

/**
 * El acordeón: un grupo de `<mimi-accordion-item>`. Con `multiple`, varios abiertos a la vez;
 * sin él, abrir uno cierra el otro (y el abierto se puede cerrar).
 *
 * ```html
 * <mimi-accordion [(value)]="abierto">
 *   <mimi-accordion-item value="envio" title="¿Cuánto tarda el envío?">De 2 a 4 días.</mimi-accordion-item>
 *   <mimi-accordion-item value="pago" title="¿Cómo pago?">Con tarjeta o transferencia.</mimi-accordion-item>
 * </mimi-accordion>
 * ```
 */
@Component({
  selector: 'mimi-accordion',
  exportAs: 'mimiAccordion',
  hostDirectives: [{ directive: MimiSized, inputs: ['size'] }],
  template: '<ng-content />',
  host: {
    '[class]': 'classes()',
    '[attr.data-multiple]': 'multiple() ? "" : null',
    '[attr.data-disabled]': 'disabled() ? "" : null',
    '[attr.data-indicator]': 'indicator()',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MimiAccordion {
  /** Varios abiertos a la vez. Sin él, abrir uno cierra el que estaba abierto. */
  readonly multiple = input(false, { transform: booleanAttribute });
  /**
   * Lo abierto: el `value` de un ítem (o `null`) o, con `multiple`, la lista. Admite `[(value)]`.
   * Un ítem sin `value` toma uno propio (`mimi-accordion-item-<n>`).
   */
  readonly value = model<string | readonly string[] | null>(null);
  /** Todo el acordeón deshabilitado (las cabeceras siguen enfocables, con `aria-disabled`). */
  readonly disabled = input(false, { transform: booleanAttribute });
  /** El ícono de la cabecera. */
  readonly indicator = input<MimiAccordionIndicator>('chevron');
  /** Nivel del encabezado de cada cabecera (`aria-level`), del 2 al 6; 3 por defecto. */
  readonly level = input(3, { transform: numberAttribute });
  /**
   * Cada panel como región (`role="region"` con `aria-labelledby`). `auto` (por defecto): solo con
   * hasta 6 ítems, como recomienda la WAI-ARIA (con más, tantos landmarks estorban); `true` o
   * `false` lo fuerzan (decidido por el usuario el 23/11/2026).
   */
  readonly region = input<boolean | 'auto', boolean | 'auto' | '' | 'true' | 'false'>('auto', {
    transform: (value) => (value === 'auto' ? 'auto' : booleanAttribute(value)),
  });

  /** Los ítems de este acordeón (se registran ellos: también dentro de un `@for` o de un `div`). */
  private readonly items = signal<readonly MimiAccordionItem[]>([]);
  /** Los paneles son regiones (ver `region`). */
  readonly useRegion = computed(() => {
    const region = this.region();
    return region === 'auto' ? this.items().length <= 6 : region;
  });

  /** @internal Lo usa `MimiAccordionItem` al crearse. */
  register(item: MimiAccordionItem): void {
    this.items.update((items) => [...items, item]);
  }

  /** @internal Lo usa `MimiAccordionItem` al destruirse. */
  unregister(item: MimiAccordionItem): void {
    this.items.update((items) => items.filter((i) => i !== item));
  }
  readonly userClass = input('', { alias: 'class' });

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  protected readonly classes = computed(() => cn(ROOT_CLASSES, this.userClass()));

  /** Los valores abiertos, como lista. */
  readonly openValues = computed<readonly string[]>(() => {
    const value = this.value();
    if (value === null || value === undefined) return [];
    return typeof value === 'string' ? [value] : value;
  });

  isOpen(key: string): boolean {
    return this.openValues().includes(key);
  }

  /** Abre o cierra un ítem por su `value`. */
  toggle(key: string): void {
    const open = this.isOpen(key);
    if (this.multiple()) {
      const values = this.openValues();
      this.value.set(open ? values.filter((v) => v !== key) : [...values, key]);
    } else {
      this.value.set(open ? null : key);
    }
  }

  /** ↑/↓, Inicio y Fin: el foco a otra cabecera de este acordeón (con vuelta al final). */
  moveFocus(from: HTMLElement, key: string): boolean {
    const triggers = Array.from(
      this.host.querySelectorAll<HTMLElement>('[data-slot="accordion-trigger"]'),
    ).filter((t) => t.closest('mimi-accordion') === this.host);
    const index = triggers.indexOf(from);
    if (index < 0 || triggers.length === 0) return false;
    const last = triggers.length - 1;
    const next =
      key === 'Home'
        ? 0
        : key === 'End'
          ? last
          : key === 'ArrowDown'
            ? (index + 1) % triggers.length
            : key === 'ArrowUp'
              ? (index - 1 + triggers.length) % triggers.length
              : -1;
    if (next < 0) return false;
    triggers[next].focus();
    return true;
  }
}

/** Texto rico de la cabecera, en lugar de `title`: `<span mimiAccordionTitle>…</span>`. */
@Directive({ selector: '[mimiAccordionTitle]', host: { class: 'min-w-0' } })
export class MimiAccordionTitle {}

/** Algo antes del título (un ícono): `<svg mimiAccordionStart …>`. Sin controles: va en un botón. */
@Directive({ selector: '[mimiAccordionStart]', host: { 'aria-hidden': 'true' } })
export class MimiAccordionStart {}

/** Algo al final, antes del ícono (un contador, una insignia): `<span mimiAccordionEnd>`. */
@Directive({ selector: '[mimiAccordionEnd]' })
export class MimiAccordionEnd {}

/**
 * Un ítem: su cabecera (el botón) y su contenido (lo que va dentro). Atajo: `title`; para una
 * cabecera propia, las piezas `mimiAccordionTitle`, `mimiAccordionStart` y `mimiAccordionEnd`.
 */
@Component({
  selector: 'mimi-accordion-item',
  template: `
    <div role="heading" data-slot="accordion-heading" [attr.aria-level]="accordion.level()">
      <button
        type="button"
        data-slot="accordion-trigger"
        [id]="triggerId"
        [class]="triggerClasses"
        [attr.aria-expanded]="open()"
        [attr.aria-controls]="panelId"
        [attr.aria-disabled]="isDisabled() || null"
        [attr.data-state]="state()"
        (click)="onClick()"
        (keydown)="onKeydown($event)"
      >
        <ng-content select="[mimiAccordionStart]" />
        <span class="flex min-w-0 flex-1 items-center gap-2">
          {{ title() }}<ng-content select="[mimiAccordionTitle]" />
        </span>
        <ng-content select="[mimiAccordionEnd]" />
        <svg
          aria-hidden="true"
          data-slot="indicator"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
          [class]="indicatorClasses()"
        >
          @if (accordion.indicator() === 'plus') {
            <path d="M5 12h14" />
            <path d="M12 5v14" />
          } @else {
            <path d="m6 9 6 6 6-6" />
          }
        </svg>
      </button>
    </div>
    <div
      data-slot="accordion-panel"
      [id]="panelId"
      [class]="panelClasses"
      [attr.role]="accordion.useRegion() ? 'region' : null"
      [attr.aria-labelledby]="accordion.useRegion() ? triggerId : null"
      [attr.data-state]="state()"
      [attr.inert]="open() ? null : ''"
    >
      <div class="min-h-0 overflow-hidden">
        <div data-slot="accordion-content" [class]="contentClasses">
          <ng-content />
        </div>
      </div>
    </div>
  `,
  host: {
    // `title` es una entrada: sin esto, el atributo quedaría en el anfitrión (y el navegador
    // mostraría su tooltip sobre todo el ítem).
    '[attr.title]': 'null',
    '[class]': 'classes()',
    '[attr.data-state]': 'state()',
    '[attr.data-disabled]': 'isDisabled() ? "" : null',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MimiAccordionItem {
  protected readonly accordion = inject(MimiAccordion);

  constructor() {
    this.accordion.register(this);
    inject(DestroyRef).onDestroy(() => this.accordion.unregister(this));
  }

  private readonly ownId = `mimi-accordion-item-${nextId++}`;
  /** Su clave en el `value` del acordeón. Sin ella, una propia. */
  readonly value = input<string | undefined>(undefined);
  /** El texto de la cabecera (el atajo). Para una cabecera propia, `mimiAccordionTitle`. */
  readonly title = input('');
  /** Deshabilitado: la cabecera sigue enfocable (`aria-disabled`), no abre ni cierra. */
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly userClass = input('', { alias: 'class' });

  readonly triggerId = `${this.ownId}-trigger`;
  readonly panelId = `${this.ownId}-panel`;

  protected readonly key = computed(() => this.value() ?? this.ownId);
  readonly open = computed(() => this.accordion.isOpen(this.key()));
  protected readonly state = computed(() => (this.open() ? 'open' : 'closed'));
  protected readonly isDisabled = computed(() => this.disabled() || this.accordion.disabled());

  protected readonly classes = computed(() => cn(ITEM_CLASSES, this.userClass()));
  protected readonly triggerClasses = TRIGGER_CLASSES;
  protected readonly panelClasses = PANEL_CLASSES;
  protected readonly contentClasses = CONTENT_CLASSES;
  protected readonly indicatorClasses = computed(() =>
    cn(
      INDICATOR_CLASSES,
      this.accordion.indicator() === 'plus'
        ? '[[data-state=open]>&]:rotate-45'
        : '[[data-state=open]>&]:rotate-180',
    ),
  );

  protected onClick(): void {
    if (this.isDisabled()) return;
    this.accordion.toggle(this.key());
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (this.accordion.moveFocus(event.currentTarget as HTMLElement, event.key)) {
      event.preventDefault();
    }
  }
}

export const MimiAccordionImports = [
  MimiAccordion,
  MimiAccordionItem,
  MimiAccordionTitle,
  MimiAccordionStart,
  MimiAccordionEnd,
] as const;
