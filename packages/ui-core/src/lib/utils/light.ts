import { DestroyRef, Directive, ElementRef, NgZone, inject } from '@angular/core';

/**
 * Las clases de la luz para la caja que la lleva: `mimi-light` (theme-base.css) pinta el brillo
 * (`::before`) y el borde (`::after`); `relative isolate` los deja dentro del elemento y debajo de
 * su contenido. Van aparte de la utilidad para que la clase del usuario (`absolute`) las gane.
 */
export const lightStyles = 'relative isolate mimi-light';

/**
 * La luz de un botón sólido, blanca: por dentro, una banda pegada al borde, y encima de su borde.
 * Nunca detrás del texto, que bajaría de 4,5:1 (`mimi-light-solid`, theme-base.css). Es la única que
 * se ve en reposo: arriba a la izquierda, o donde la dejó el puntero (`--mimi-glow-rest`).
 */
export const lightSolidStyles = 'mimi-light-solid';

/** Una pieza que no la enciende (un botón con aspecto de enlace). */
export const lightOffStyles = '[--mimi-glow-strength:0]';

/** En estos estados la luz no se enciende. */
const OFF =
  ':disabled, [aria-disabled="true"], [data-disabled], [readonly], [data-readonly], [aria-busy="true"]';

/**
 * Borde de luz: un brillo que sigue al puntero por dentro y en el borde de la pieza. Es la única
 * pieza que lo hace: los componentes la llevan como directiva de anfitrión o en su plantilla, junto
 * con `lightStyles`.
 *
 * Mientras el puntero está encima pone `data-light` y las coordenadas `--mimi-mx` y `--mimi-my`, que
 * quedan al salir: ahí se queda la luz de un botón sólido.
 * Corre fuera de la detección de cambios. En reposo solo espera la entrada del puntero; el
 * movimiento se escucha después, y solo si `--mimi-glow-strength` no es 0 y el sistema no pide
 * reducir el movimiento.
 */
@Directive({ selector: '[mimiLight]' })
export class MimiLight {
  constructor() {
    const element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

    const move = (event: PointerEvent) => {
      const box = element.getBoundingClientRect();
      // Un elemento hundido (`scale`) se ve más pequeño que su caja: se vuelve a su medida.
      const scale = box.width / element.offsetWidth || 1;
      element.style.setProperty('--mimi-mx', `${Math.round((event.clientX - box.left) / scale)}px`);
      element.style.setProperty('--mimi-my', `${Math.round((event.clientY - box.top) / scale)}px`);
    };
    const leave = () => {
      element.removeEventListener('pointermove', move);
      element.removeEventListener('pointerleave', leave);
      element.removeAttribute('data-light');
    };
    const enter = (event: PointerEvent) => {
      if (event.pointerType === 'touch' || element.matches(OFF)) return;
      if (globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
      const style = getComputedStyle(element);
      if (!(parseFloat(style.getPropertyValue('--mimi-glow-strength')) > 0)) return;
      // Un `<input>` no admite `::before`: su luz es un fondo. Si ya tiene uno propio, se respeta.
      const native = element.tagName === 'INPUT' || element.tagName === 'TEXTAREA';
      if (native && style.backgroundImage && style.backgroundImage !== 'none') return;
      move(event);
      // El borde de luz sobresale 1 px: en una caja que se desplaza o recorta, solo la luz de dentro.
      const inside = /auto|scroll|hidden/.test(`${style.overflowX} ${style.overflowY}`);
      element.setAttribute('data-light', inside ? 'inside' : '');
      element.addEventListener('pointermove', move, { passive: true });
      element.addEventListener('pointerleave', leave);
    };

    inject(NgZone).runOutsideAngular(() => element.addEventListener('pointerenter', enter));
    inject(DestroyRef).onDestroy(() => {
      element.removeEventListener('pointerenter', enter);
      leave();
    });
  }
}
