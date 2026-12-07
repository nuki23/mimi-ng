import { DestroyRef, Directive, ElementRef, afterNextRender, inject, signal } from '@angular/core';

/**
 * Región con scroll lateral (las tablas del sitio): `tabindex="0"` solo cuando el contenido no
 * cabe, para recorrerla con el teclado (axe, scrollable-region-focusable). Si cabe, no es una
 * parada de tabulación vacía (M2 de la puerta de la 0.9.0). Se vuelve a medir cuando cambia el
 * tamaño de la región o de su contenido.
 */
@Directive({
  selector: '[appScrollRegion]',
  host: { '[attr.tabindex]': 'overflows() ? 0 : null' },
})
export class ScrollRegion {
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly destroyRef = inject(DestroyRef);
  protected readonly overflows = signal(false);

  private readonly watch = afterNextRender(() => {
    const measure = () => this.overflows.set(this.element.scrollWidth > this.element.clientWidth);
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(measure);
    observer.observe(this.element);
    const content = this.element.firstElementChild;
    if (content) observer.observe(content);
    this.destroyRef.onDestroy(() => observer.disconnect());
  });
}
