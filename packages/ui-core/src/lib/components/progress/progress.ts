import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  afterRenderEffect,
  computed,
  inject,
  input,
  isDevMode,
  numberAttribute,
} from '@angular/core';
import { cn } from '@/components/ui/utils/cn';
import { type MimiSize, MimiSized } from '@/components/ui/utils/size';

/*
 * Progress (prefijo de tokens `progress`, spec 13): barra o círculo, determinado o indeterminado.
 *
 * Rol `progressbar` de WAI-ARIA en el propio elemento (la APG no tiene un patrón propio y
 * @angular/aria no trae uno). No recibe el foco y no anuncia nada por su cuenta: el valor se lee
 * cuando el lector llega a la barra (`aria-valuenow`); el final de la tarea lo avisa la app
 * (decidido el 03/11/2026).
 */

/** Tonos del diseño (spec 4, «Variante y tono»; el diseño escribe `destructive`). */
export type MimiProgressTone = 'primary' | 'success' | 'warning' | 'info' | 'danger';
export type MimiProgressShape = 'bar' | 'circle';
/*
 * Tamaño (`MimiSize`, con `MimiSized`):círculo de 44px (`sm`), 76px (`md`, el del diseño) y
 * 96px (`lg`); barra de 4px, 8px y 12px de alto.
 */

/*
 * Pista: el token del componente, el global `--mimi-track` y, para un tema anterior a la 0.3.0
 * que no lo tenga, `--mimi-input` (spec 6.2): casi el mismo gris en claro y en oscuro, y
 * sin el `color-mix` de la fórmula, que Lightning CSS duplica en el CSS global. Escrita entera en
 * cada clase (Tailwind solo ve clases literales).
 */

/** Color de la parte llena por tono: el token solo cambia el primario (los tonos son globales). */
const FILL_BG: Record<MimiProgressTone, string> = {
  primary: 'bg-[color:var(--mimi-progress-fill,var(--mimi-primary))]',
  success: 'bg-success',
  warning: 'bg-warning',
  info: 'bg-info',
  danger: 'bg-destructive',
};
const FILL_STROKE: Record<MimiProgressTone, string> = {
  primary: 'stroke-[color:var(--mimi-progress-fill,var(--mimi-primary))]',
  success: 'stroke-success',
  warning: 'stroke-warning',
  info: 'stroke-info',
  danger: 'stroke-destructive',
};

/**
 * En alto contraste (colores forzados) el navegador quita los fondos: la barra lleva entonces un
 * borde, y lo que lleva, el color del sistema para lo resaltado. Fuera de ese modo, nada cambia.
 */
const BAR_CLASSES =
  // Para temas: borde (`--mimi-track-line`, su grosor) y trama de la pista (`--mimi-track-pattern`).
  'relative box-content block w-[calc(100%_-_2*var(--mimi-track-line,0px))] overflow-hidden rounded-[var(--mimi-radius-full,9999px)] border-[length:var(--mimi-track-line,0px)] border-[color:var(--mimi-rim,transparent)] bg-[image:var(--mimi-track-pattern,none)] [background-size:var(--mimi-pattern-size,auto)] bg-[color:var(--mimi-progress-track,var(--mimi-track,var(--mimi-input)))] forced-colors:border-[length:var(--mimi-border-width,1px)]';
const FORCED_FILL = 'forced-colors:forced-color-adjust-none forced-colors:bg-[color:Highlight]';
const BAR_HEIGHT: Record<MimiSize, string> = {
  sm: 'h-1',
  md: 'h-[var(--mimi-progress-height,8px)]',
  lg: 'h-3',
};
const CIRCLE_CLASSES: Record<MimiSize, string> = {
  md: 'relative inline-grid shrink-0 place-items-center size-[var(--mimi-progress-circle-size,76px)] text-[1rem]',
  // 44px, trazo 4 y texto de 11px: el pequeño del diseño, sin token propio (spec 13).
  sm: 'relative inline-grid shrink-0 place-items-center size-11 text-[0.6875rem]',
  lg: 'relative inline-grid shrink-0 place-items-center size-24 text-[1.25rem]',
};

/** Barra determinada: el ancho anima 0,35 s con la curva del diseño. */
const BAR_FILL =
  'block h-full rounded-[var(--mimi-track-fill-radius,var(--mimi-radius-full,9999px))] shadow-[shadow:var(--mimi-track-edge,0_0_transparent)] [transition:width_calc(.35s*var(--mimi-motion-scale,1))_cubic-bezier(.2,.8,.2,1)] motion-reduce:transition-none';
/**
 * Barra indeterminada: un tramo del 40 % que cruza (`mimi-indet`). Con movimiento reducido, la
 * barra entera se ve quieta y a media tinta: no es un avance del 100 %.
 */
const BAR_INDETERMINATE =
  'absolute inset-y-0 start-0 w-2/5 rounded-[var(--mimi-radius-full,9999px)] animate-[mimi-indet_1.4s_cubic-bezier(.4,0,.2,1)_infinite] rtl:-scale-x-100 motion-reduce:w-full motion-reduce:animate-none motion-reduce:opacity-45';

/** Arco del círculo: el trazo anima 0,4 s; indeterminado gira (con movimiento reducido, no). */
const ARC =
  'fill-none [stroke-linecap:round] [transition:stroke-dasharray_calc(.4s*var(--mimi-motion-scale,1))_cubic-bezier(.2,.8,.2,1)] motion-reduce:transition-none';
const SPIN = 'animate-[mimi-spin_1s_linear_infinite] motion-reduce:animate-none';

/** Grosor del trazo, en unidades del `viewBox` de 36. */
const STROKE: Record<MimiSize, string> = {
  md: '[stroke-width:var(--mimi-progress-circle-width,3)]',
  sm: '[stroke-width:4]',
  lg: '[stroke-width:var(--mimi-progress-circle-width,3)]',
};

/**
 * Progress:
 *
 * ```html
 * <mimi-progress aria-label="Subiendo informe.pdf" [value]="64" />
 * <mimi-progress aria-label="Sincronizando" />                  <!-- indeterminado -->
 * <mimi-progress aria-label="Ventas" shape="circle" tone="success" [value]="100" />
 * ```
 *
 * `value` sin definir (o `null`) es indeterminado. El valor se acota entre 0 y `max`.
 */
@Component({
  selector: 'mimi-progress',
  template: `
    @if (shape() === 'bar') {
      @if (determinate()) {
        <span data-slot="fill" [class]="barFill()" [style.width.%]="percent()"></span>
      } @else {
        <span data-slot="fill" [class]="barIndeterminate()"></span>
      }
    } @else {
      <svg aria-hidden="true" viewBox="0 0 36 36" [class]="spinClass()">
        <circle cx="18" cy="18" r="15.915" [class]="trackClass()" />
        <circle
          data-slot="fill"
          cx="18"
          cy="18"
          r="15.915"
          [class]="arcClass()"
          [attr.stroke-dasharray]="dashArray()"
        />
      </svg>
      @if (determinate()) {
        <span
          aria-hidden="true"
          class="relative font-[family-name:var(--mimi-font-number,revert-layer)] font-bold tabular-nums"
          >{{ circleText() }}</span
        >
      }
    }
  `,
  host: {
    role: 'progressbar',
    '[attr.aria-label]': 'ariaLabel() || null',
    '[attr.aria-labelledby]': 'ariaLabelledby() || null',
    'aria-valuemin': '0',
    '[attr.aria-valuemax]': 'safeMax()',
    '[attr.aria-valuenow]': 'determinate() ? clamped() : null',
    '[attr.aria-busy]': 'determinate() ? null : "true"',
    '[attr.data-state]': 'determinate() ? "determinate" : "indeterminate"',
    '[attr.data-tone]': 'tone()',
    '[attr.data-shape]': 'shape()',
    '[class]': 'classes()',
  },
  hostDirectives: [{ directive: MimiSized, inputs: ['size'] }],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MimiProgress {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  /** El avance, entre 0 y `max`. Sin valor (o `null`), indeterminado. */
  readonly value = input<number | null | undefined, unknown>(undefined, {
    transform: (v: unknown) =>
      v === null || v === undefined || v === '' ? null : numberAttribute(v),
  });
  /** El total (100 por defecto). */
  readonly max = input(100, { transform: numberAttribute });
  readonly tone = input<MimiProgressTone>('primary');
  readonly shape = input<MimiProgressShape>('bar');
  /** `size` (`sm | md | lg`, de `MimiSized`): el propio, el de un `[mimiSize]` de arriba o `md`. */
  protected readonly shown = inject(MimiSized).resolved;
  /** Nombre accesible (obligatorio, o `aria-labelledby`). */
  readonly ariaLabel = input<string>(undefined, { alias: 'aria-label' });
  readonly ariaLabelledby = input<string>(undefined, { alias: 'aria-labelledby' });
  /** Clases del elemento con el rol (la pista o el círculo), mezcladas con `cn()`. */
  readonly userClass = input('', { alias: 'class' });

  /** `max` válido: un número mayor que 0 (si no, 100). */
  protected readonly safeMax = computed(() => {
    const max = this.max();
    return Number.isFinite(max) && max > 0 ? max : 100;
  });
  protected readonly determinate = computed(() => {
    const value = this.value();
    return value !== null && value !== undefined && !Number.isNaN(value);
  });
  /** El valor acotado entre 0 y `max`. */
  protected readonly clamped = computed(() =>
    Math.min(this.safeMax(), Math.max(0, this.value() ?? 0)),
  );
  protected readonly percent = computed(() => (this.clamped() / this.safeMax()) * 100);
  /** En el círculo grande, «64%»; en el pequeño, «64» (como el diseño). */
  protected readonly circleText = computed(() => {
    const n = Math.round(this.percent());
    return this.shown() === 'sm' ? `${n}` : `${n}%`;
  });
  protected readonly dashArray = computed(() =>
    this.determinate() ? `${this.percent()} 100` : '28 100',
  );

  protected readonly classes = computed(() =>
    cn(
      this.shape() === 'bar'
        ? [BAR_CLASSES, BAR_HEIGHT[this.shown()]]
        : CIRCLE_CLASSES[this.shown()],
      'align-middle font-sans',
      this.userClass(),
    ),
  );
  protected readonly barFill = computed(() => cn(BAR_FILL, FILL_BG[this.tone()], FORCED_FILL));
  protected readonly barIndeterminate = computed(() =>
    cn(BAR_INDETERMINATE, FILL_BG[this.tone()], FORCED_FILL),
  );
  protected readonly trackClass = computed(() =>
    cn(
      'fill-none stroke-[color:var(--mimi-track-arc,var(--mimi-progress-track,var(--mimi-track,var(--mimi-input))))]',
      STROKE[this.shown()],
    ),
  );
  protected readonly arcClass = computed(() =>
    cn(ARC, FILL_STROKE[this.tone()], STROKE[this.shown()]),
  );
  protected readonly spinClass = computed(() =>
    cn('absolute inset-0 size-full -rotate-90', !this.determinate() && SPIN),
  );

  constructor() {
    if (isDevMode()) afterRenderEffect({ read: () => this.warn() });
  }

  private warned = false;
  private warn(): void {
    if (this.warned) return;
    if (
      this.host.getAttribute('aria-label')?.trim() ||
      this.host.getAttribute('aria-labelledby')?.trim()
    ) {
      return;
    }
    this.warned = true;
    console.warn('[Mimi] Progress: no tiene aria-label ni aria-labelledby (su nombre accesible).');
  }
}
