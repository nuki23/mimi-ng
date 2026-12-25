import { DestroyRef, Directive, ElementRef, NgZone, afterNextRender, inject } from '@angular/core';
import { pillStyles } from '@/components/ui/utils/pill';

/** La página actual, en violeta suave con borde; sin esas variables («Simple»), en gris. */
const CURRENT =
  'data-current:bg-[color:var(--mimi-selected-bg,var(--mimi-muted))] data-current:shadow-[shadow:var(--mimi-selected-shadow,0_0_transparent)]';

/**
 * Las clases de un enlace de un menú del sitio con `aria-current`: el actual, en violeta suave con
 * borde. El fondo sale de `--nav-pill-paint` y de `--nav-pill-edge`: con la píldora puesta son
 * transparentes (lo pinta ella); sin deslizamiento, cada enlace pinta el suyo. Con el foco del
 * teclado, el texto como con el puntero, y el anillo del color de lo elegido: el de siempre, encima
 * de la píldora, no llegaba a 3:1. En alto contraste, el actual va subrayado.
 */
export const navLinkStyles =
  'rounded-[var(--mimi-radius-group-item,calc(var(--mimi-radius)-2px))] mimi-transition hover:bg-[color:var(--nav-pill-paint,var(--mimi-highlight-bg,var(--mimi-accent)))] hover:text-accent-foreground focus-visible:text-accent-foreground aria-[current]:bg-[color:var(--nav-pill-paint,var(--mimi-selected-bg,var(--mimi-muted)))] aria-[current]:font-semibold aria-[current]:text-[color:var(--mimi-selected-fg,var(--mimi-foreground))] aria-[current]:shadow-[shadow:var(--nav-pill-edge,var(--mimi-selected-shadow,0_0_transparent))] forced-colors:aria-[current]:underline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[color:var(--mimi-selected-fg,var(--mimi-ring))]';

/**
 * La píldora de un menú de enlaces del sitio: sigue al puntero y al teclado y, al salir, vuelve a
 * la página actual (`aria-current`). Hace lo mismo que `MimiListPill`, que es de listas (`option`,
 * `menuitem`) y no de enlaces. Es solo pintura (`aria-hidden`); si `--mimi-highlight-motion` es 0,
 * no existe («Simple») o el sistema pide reducir el movimiento, no se crea.
 */
@Directive({ selector: '[appNavPill]', host: { class: 'relative isolate' } })
export class NavPill {
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private pill: HTMLElement | null = null;
  private hovered: HTMLElement | null = null;
  private shown = false;

  constructor() {
    const { element } = this;
    const zone = inject(NgZone);
    const update = () => this.update();
    const over = (event: PointerEvent) => {
      this.hovered =
        event.pointerType === 'touch'
          ? null
          : ((event.target as Element).closest<HTMLElement>('a') ?? null);
      update();
    };
    const leave = () => {
      this.hovered = null;
      update();
    };
    let changes: MutationObserver | undefined;
    let sizes: ResizeObserver | undefined;

    afterNextRender({
      read: () =>
        zone.runOutsideAngular(() => {
          element.addEventListener('pointerover', over);
          element.addEventListener('pointerleave', leave);
          element.addEventListener('keydown', leave);
          element.addEventListener('focusin', update);
          element.addEventListener('focusout', update);
          if (typeof MutationObserver !== 'undefined') {
            changes = new MutationObserver(update);
            changes.observe(element, {
              subtree: true,
              childList: true,
              attributeFilter: ['aria-current'],
            });
          }
          if (typeof ResizeObserver !== 'undefined') {
            sizes = new ResizeObserver(update);
            sizes.observe(element);
          }
          update();
        }),
    });
    inject(DestroyRef).onDestroy(() => {
      changes?.disconnect();
      sizes?.disconnect();
      element.removeEventListener('pointerover', over);
      element.removeEventListener('pointerleave', leave);
      element.removeEventListener('keydown', leave);
      element.removeEventListener('focusin', update);
      element.removeEventListener('focusout', update);
    });
  }

  /** El enlace bajo el puntero, el que tiene el foco del teclado o el de la página actual. */
  private target(): HTMLElement | null {
    if (this.hovered?.isConnected) return this.hovered;
    const focused = this.element.ownerDocument.activeElement;
    if (
      focused instanceof HTMLElement &&
      this.element.contains(focused) &&
      focused.matches('a:focus-visible')
    ) {
      return focused;
    }
    return this.element.querySelector<HTMLElement>('a[aria-current]');
  }

  private slides(): boolean {
    if (globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return false;
    const motion = getComputedStyle(this.element).getPropertyValue('--mimi-highlight-motion');
    return parseFloat(motion) > 0;
  }

  private update(): void {
    if (!this.slides()) {
      this.remove();
      return;
    }
    const pill = this.pill ?? this.create();
    const target = this.target();
    if (!target || target.offsetWidth === 0) {
      pill.style.opacity = '0';
      this.shown = false;
      return;
    }
    let x = 0;
    let y = 0;
    for (
      let box: HTMLElement | null = target;
      box && box !== this.element;
      box = box.offsetParent as HTMLElement | null
    ) {
      x += box.offsetLeft;
      y += box.offsetTop;
    }
    const jump = !this.shown;
    if (jump) pill.style.transition = 'none';
    pill.style.translate = `${x}px ${y}px`;
    pill.style.width = `${target.offsetWidth}px`;
    pill.style.height = `${target.offsetHeight}px`;
    pill.style.borderRadius = getComputedStyle(target).borderRadius;
    pill.toggleAttribute('data-current', target.hasAttribute('aria-current'));
    if (jump) {
      // Aparece en su sitio: solo se anima la opacidad.
      void pill.offsetWidth;
      pill.style.transition = '';
    }
    pill.style.opacity = '1';
    this.shown = true;
  }

  private create(): HTMLElement {
    const pill = this.element.ownerDocument.createElement('span');
    pill.setAttribute('aria-hidden', 'true');
    pill.setAttribute('data-slot', 'nav-pill');
    pill.className = `${pillStyles} -z-10 bg-[color:var(--mimi-highlight-bg,var(--mimi-accent))] ${CURRENT}`;
    pill.style.top = '0';
    pill.style.left = '0';
    pill.style.opacity = '0';
    this.element.prepend(pill);
    this.element.style.setProperty('--nav-pill-paint', 'transparent');
    this.element.style.setProperty('--nav-pill-edge', '0 0 transparent');
    return (this.pill = pill);
  }

  private remove(): void {
    if (!this.pill) return;
    this.pill.remove();
    this.pill = null;
    this.shown = false;
    this.element.style.removeProperty('--nav-pill-paint');
    this.element.style.removeProperty('--nav-pill-edge');
  }
}
