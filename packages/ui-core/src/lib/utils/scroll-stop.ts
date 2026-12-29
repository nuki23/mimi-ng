import {
  DOCUMENT,
  DestroyRef,
  type Signal,
  afterNextRender,
  afterRenderEffect,
  inject,
  signal,
} from '@angular/core';

/*
 * Lo que se desplaza se tiene que poder desplazar con el teclado (WCAG 2.1.1). Si dentro hay algo
 * que recibe el foco, basta con llegar a ello; si no lo hay (un texto largo), la caja tiene que ser
 * una parada de Tab. Chrome y Firefox la ponen solos; Safari no. Y una parada de Tab en algo que
 * no se desplaza sobra: por eso se mide.
 */

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), summary, iframe, audio[controls], video[controls], [contenteditable]:not([contenteditable="false"]), [tabindex]:not([tabindex="-1"])';

/** El anillo de una caja que se desplaza: por dentro, para que no lo recorte quien la contiene. */
export const scrollStopStyles =
  'focus-visible:outline-[length:calc(var(--mimi-focus-ring-width,3px)_-_1px)] focus-visible:-outline-offset-2 focus-visible:outline-ring';

/**
 * Dice si la caja tiene que ser una parada de Tab: desborda en `axis` y, con `whenEmpty`, no tiene
 * dentro nada que reciba el foco. En el servidor, `false`. Si deja de hacer falta con el foco
 * puesto, espera a que el foco salga (quitar `tabindex` lo perdería).
 *
 * ```ts
 * protected readonly scrollStop = injectScrollStop(() => this.body(), { axis: 'y', whenEmpty: true });
 * // [attr.tabindex]="scrollStop() ? 0 : null"
 * ```
 */
export function injectScrollStop(
  element: () => HTMLElement | null | undefined,
  options: { axis: 'x' | 'y'; whenEmpty?: boolean },
): Signal<boolean> {
  const stop = signal(false);
  const document = inject(DOCUMENT);

  const measure = (box: HTMLElement) => {
    // Un píxel de margen: con zoom, los tamaños se redondean.
    const overflows =
      options.axis === 'x'
        ? box.scrollWidth > box.clientWidth + 1
        : box.scrollHeight > box.clientHeight + 1;
    const next = overflows && !(options.whenEmpty && box.querySelector(FOCUSABLE));
    if (!next && document.activeElement === box) return;
    stop.set(next);
  };

  afterRenderEffect({
    read: (onCleanup) => {
      const box = element();
      if (!box) return;
      const update = () => measure(box);
      // El tamaño de la caja y el de lo que lleva dentro (una imagen que carga, un texto que crece).
      const sizes = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(update);
      const watch = () => {
        sizes?.disconnect();
        sizes?.observe(box);
        for (const child of Array.from(box.children)) sizes?.observe(child);
      };
      const content =
        typeof MutationObserver === 'undefined'
          ? null
          : new MutationObserver(() => {
              watch();
              update();
            });
      content?.observe(box, { childList: true, subtree: true, characterData: true });
      box.addEventListener('blur', update);
      watch();
      update();
      onCleanup(() => {
        sizes?.disconnect();
        content?.disconnect();
        box.removeEventListener('blur', update);
      });
    },
  });
  return stop.asReadonly();
}
