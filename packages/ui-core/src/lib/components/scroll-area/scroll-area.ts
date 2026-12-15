import {
  DestroyRef,
  Directive,
  ElementRef,
  afterNextRender,
  booleanAttribute,
  computed,
  inject,
  input,
  isDevMode,
  signal,
} from '@angular/core';
import { cn } from '@/components/ui/utils/cn';

/**
 * Zona con scroll y la barra **nativa** con el aspecto de Mimi (sin barra dibujada con
 * JavaScript: el navegador la mueve, la arrastra y la lee igual que siempre). Va en **tu**
 * elemento, que necesita un alto (o un ancho) máximo:
 *
 * ```html
 * <div mimiScrollArea aria-label="Historial" class="h-72">…</div>
 * ```
 *
 * - La barra: `scrollbar-color` y `scrollbar-width` (Chrome, Edge, Firefox y Safari 26.2 o
 *   posterior); en un Safari anterior, `::-webkit-scrollbar`, solo donde no hay
 *   `scrollbar-color` (`@supports`). En el teléfono, la barra flotante del sistema.
 * - Con foco solo si el contenido no cabe (`tabindex="0"`), para recorrerla con el teclado; si
 *   cabe, no es una parada de Tab vacía. Con `aria-label` (o `aria-labelledby`) es una región
 *   con nombre (`role="region"`).
 * - `edges`: una sombra en el borde donde queda más contenido, solo con CSS (fondos `local` y
 *   `scroll`). El color de fondo de la zona es `--mimi-scrollbar-fade` (por defecto, el de la
 *   página): sobre una tarjeta, `[--mimi-scrollbar-fade:var(--mimi-card)]`.
 */
export type MimiScrollAreaOrientation = 'vertical' | 'horizontal' | 'both';

const OVERFLOW: Record<MimiScrollAreaOrientation, string> = {
  vertical: 'overflow-x-hidden overflow-y-auto',
  horizontal: 'overflow-x-auto overflow-y-hidden',
  both: 'overflow-auto',
};

/** La barra estándar: fina, el pulgar en `muted-foreground` suave y la pista transparente. */
const BAR = cn(
  '[scrollbar-width:var(--mimi-scrollbar-width,thin)]',
  '[scrollbar-color:var(--mimi-scrollbar-thumb,color-mix(in_oklab,var(--mimi-muted-foreground)_45%,transparent))_var(--mimi-scrollbar-track,transparent)]',
  // Foco visible del contenedor, como los botones.
  'focus-visible:outline-[length:calc(var(--mimi-focus-ring-width,3px)_-_1px)] focus-visible:outline-offset-2 focus-visible:outline-ring',
);

/** Safari anterior a la 26.2: solo donde no hay `scrollbar-color`. */
const WEBKIT = cn(
  'not-supports-[scrollbar-color:auto]:[&::-webkit-scrollbar]:size-[var(--mimi-scrollbar-size,10px)]',
  'not-supports-[scrollbar-color:auto]:[&::-webkit-scrollbar-track]:bg-[color:var(--mimi-scrollbar-track,transparent)]',
  'not-supports-[scrollbar-color:auto]:[&::-webkit-scrollbar-thumb]:rounded-full not-supports-[scrollbar-color:auto]:[&::-webkit-scrollbar-thumb]:border-[length:calc(var(--mimi-scrollbar-size,10px)/5)] not-supports-[scrollbar-color:auto]:[&::-webkit-scrollbar-thumb]:border-solid not-supports-[scrollbar-color:auto]:[&::-webkit-scrollbar-thumb]:border-transparent not-supports-[scrollbar-color:auto]:[&::-webkit-scrollbar-thumb]:bg-clip-padding',
  'not-supports-[scrollbar-color:auto]:[&::-webkit-scrollbar-thumb]:bg-[color:var(--mimi-scrollbar-thumb,color-mix(in_oklab,var(--mimi-muted-foreground)_45%,transparent))]',
);

/*
 * Las sombras de los bordes, sin JavaScript: dos capas que tapan la sombra y se mueven con el
 * contenido (`local`) y dos sombras fijas a la zona (`scroll`). Arriba del todo, la tapa de
 * arriba cubre su sombra; al bajar, la tapa se va y la sombra aparece. La última capa es el color.
 */
const EDGES: Partial<Record<MimiScrollAreaOrientation, string>> = {
  vertical:
    '[background:linear-gradient(var(--mimi-scrollbar-fade,var(--mimi-background))_30%,transparent)_top/100%_2.5rem_no-repeat_local,linear-gradient(transparent,var(--mimi-scrollbar-fade,var(--mimi-background))_70%)_bottom/100%_2.5rem_no-repeat_local,radial-gradient(farthest-side_at_50%_0,var(--mimi-scrollbar-shadow,color-mix(in_oklab,var(--mimi-foreground)_16%,transparent)),transparent)_top/100%_0.75rem_no-repeat_scroll,radial-gradient(farthest-side_at_50%_100%,var(--mimi-scrollbar-shadow,color-mix(in_oklab,var(--mimi-foreground)_16%,transparent)),transparent)_bottom/100%_0.75rem_no-repeat_scroll,var(--mimi-scrollbar-fade,var(--mimi-background))]',
  horizontal:
    '[background:linear-gradient(to_right,var(--mimi-scrollbar-fade,var(--mimi-background))_30%,transparent)_left/2.5rem_100%_no-repeat_local,linear-gradient(to_left,var(--mimi-scrollbar-fade,var(--mimi-background))_30%,transparent)_right/2.5rem_100%_no-repeat_local,radial-gradient(farthest-side_at_0_50%,var(--mimi-scrollbar-shadow,color-mix(in_oklab,var(--mimi-foreground)_16%,transparent)),transparent)_left/0.75rem_100%_no-repeat_scroll,radial-gradient(farthest-side_at_100%_50%,var(--mimi-scrollbar-shadow,color-mix(in_oklab,var(--mimi-foreground)_16%,transparent)),transparent)_right/0.75rem_100%_no-repeat_scroll,var(--mimi-scrollbar-fade,var(--mimi-background))]',
};

@Directive({
  selector: '[mimiScrollArea]',
  exportAs: 'mimiScrollArea',
  host: {
    '[attr.tabindex]': 'overflows() ? 0 : null',
    '[attr.role]': 'named() ? "region" : null',
    '[attr.aria-label]': 'ariaLabel() || null',
    '[attr.aria-labelledby]': 'ariaLabelledby() || null',
    '[attr.data-orientation]': 'orientation()',
    '[attr.data-overflowing]': 'overflows() ? "" : null',
    '[class]': 'classes()',
  },
})
export class MimiScrollArea {
  /** Hacia dónde hay scroll. Por defecto, vertical. */
  readonly orientation = input<MimiScrollAreaOrientation>('vertical');
  /** Sombra en el borde donde queda más contenido (vertical u horizontal; con `both`, no). */
  readonly edges = input(false, { transform: booleanAttribute });
  /** Nombre de la región (o `aria-labelledby`): con él, `role="region"`. */
  readonly ariaLabel = input<string>(undefined, { alias: 'aria-label' });
  readonly ariaLabelledby = input<string>(undefined, { alias: 'aria-labelledby' });
  readonly userClass = input('', { alias: 'class' });

  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly destroyRef = inject(DestroyRef);
  /** ¿El contenido no cabe? Se vuelve a medir cuando cambia el tamaño de la zona o del contenido. */
  private readonly overflowing = signal(false);
  /** Solo lectura: `true` si el contenido no cabe en el eje con scroll. */
  readonly overflows = this.overflowing.asReadonly();

  protected readonly named = computed(() => !!(this.ariaLabel() || this.ariaLabelledby()));
  protected readonly classes = computed(() => {
    const orientation = this.orientation();
    return cn(
      OVERFLOW[orientation],
      BAR,
      WEBKIT,
      this.edges() && EDGES[orientation],
      this.userClass(),
    );
  });

  private readonly watch = afterNextRender(() => {
    const measure = () => {
      const el = this.element;
      const x = el.scrollWidth > el.clientWidth;
      const y = el.scrollHeight > el.clientHeight;
      const orientation = this.orientation();
      this.overflowing.set(
        orientation === 'vertical' ? y : orientation === 'horizontal' ? x : x || y,
      );
      if (isDevMode()) this.warn();
    };
    // La zona y cada hijo: el contenido crece sin que la zona cambie de tamaño. Y al agregar o
    // quitar contenido, se vuelve a medir (también donde no hay ResizeObserver).
    const resize = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(measure);
    const observeChildren = () => {
      if (resize) {
        resize.disconnect();
        resize.observe(this.element);
        for (const child of Array.from(this.element.children)) resize.observe(child);
      }
      measure();
    };
    observeChildren();
    const mutations = new MutationObserver(observeChildren);
    mutations.observe(this.element, { childList: true, subtree: true });
    this.destroyRef.onDestroy(() => {
      resize?.disconnect();
      mutations.disconnect();
    });
  });

  private warned = false;
  private warn(): void {
    if (this.warned || !this.overflows() || this.named()) return;
    this.warned = true;
    console.warn(
      '[Mimi] Scroll Area: el contenido no cabe y la zona recibe el foco, pero no tiene aria-label (su nombre accesible).',
    );
  }
}
