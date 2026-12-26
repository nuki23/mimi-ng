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
 * - La barra: `::-webkit-scrollbar` en Chrome, Edge y Safari (fina, sin flechas, pulgar
 *   redondeado); `scrollbar-width` y `scrollbar-color` solo donde no existe (Firefox). En el
 *   teléfono, la barra flotante del sistema.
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

/** Foco visible del contenedor, como los botones. */
const FOCUS =
  'focus-visible:outline-[length:calc(var(--mimi-focus-ring-width,3px)_-_1px)] focus-visible:outline-offset-[var(--mimi-focus-offset,2px)] focus-visible:outline-ring';

/*
 * La barra en Chrome, Edge y Safari: `::-webkit-scrollbar` **primero**. En Chrome 121 o
 * posterior, `scrollbar-width` o `scrollbar-color` apagan `::-webkit-scrollbar`, y en Windows la
 * barra estándar trae flechas: por eso van solo donde no hay `::-webkit-scrollbar` (STANDARD).
 * Fina (10 px), sin flechas, la pista transparente y el pulgar redondeado: el color del texto al
 * 18 % (al 32 % con el ratón encima), con 3 px de borde transparente que lo dejan en 4 px.
 */
const WEBKIT = cn(
  '[&::-webkit-scrollbar]:size-[var(--mimi-scrollbar-size,10px)]',
  '[&::-webkit-scrollbar-button]:hidden [&::-webkit-scrollbar-corner]:bg-transparent',
  '[&::-webkit-scrollbar-track]:bg-[color:var(--mimi-scrollbar-track,transparent)]',
  '[&::-webkit-scrollbar-thumb]:rounded-[var(--mimi-radius-full,9999px)] [&::-webkit-scrollbar-thumb]:border-[length:calc(var(--mimi-scrollbar-size,10px)*0.3)] [&::-webkit-scrollbar-thumb]:border-solid [&::-webkit-scrollbar-thumb]:border-transparent [&::-webkit-scrollbar-thumb]:bg-clip-padding',
  '[&::-webkit-scrollbar-thumb]:bg-[color:var(--mimi-scrollbar-thumb,color-mix(in_oklab,var(--mimi-foreground)_18%,transparent))]',
  '[&::-webkit-scrollbar-thumb:hover]:bg-[color:var(--mimi-scrollbar-thumb-hover,color-mix(in_oklab,var(--mimi-foreground)_32%,transparent))]',
);

/** Donde no hay `::-webkit-scrollbar` (Firefox): la barra estándar, fina. */
const STANDARD = cn(
  'not-supports-[selector(::-webkit-scrollbar)]:[scrollbar-width:var(--mimi-scrollbar-width,thin)]',
  'not-supports-[selector(::-webkit-scrollbar)]:[scrollbar-color:var(--mimi-scrollbar-thumb,color-mix(in_oklab,var(--mimi-foreground)_22%,transparent))_var(--mimi-scrollbar-track,transparent)]',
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
      FOCUS,
      WEBKIT,
      STANDARD,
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
