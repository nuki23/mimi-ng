import { CdkConnectedOverlay, type ConnectedPosition } from '@angular/cdk/overlay';
import { DestroyRef, Directive, ElementRef, inject, input, output } from '@angular/core';

/*
 * Posición, flecha, animación y seguimiento del scroll compartidos por los overlays de Mimi
 * (Popover, Tooltip, Select…). Usa @angular/cdk/overlay: impórtalo siempre con su archivo
 * concreto (`@/components/ui/utils/overlay`), nunca desde el índice de utils, que no lo reexporta
 * para no arrastrar el CDK a quien no lo usa.
 */

export type MimiOverlaySide = 'top' | 'right' | 'bottom' | 'left';
export type MimiOverlayAlign = 'start' | 'center' | 'end';

/** Distancia mínima de un overlay al borde de la pantalla (spec 13). */
export const MIMI_VIEWPORT_MARGIN = 8;

const OPPOSITE: Record<MimiOverlaySide, MimiOverlaySide> = {
  top: 'bottom',
  bottom: 'top',
  left: 'right',
  right: 'left',
};

function connectedPosition(
  side: MimiOverlaySide,
  align: MimiOverlayAlign,
  offset: number,
): ConnectedPosition {
  if (side === 'top' || side === 'bottom') {
    return side === 'bottom'
      ? { originX: align, originY: 'bottom', overlayX: align, overlayY: 'top', offsetY: offset }
      : { originX: align, originY: 'top', overlayX: align, overlayY: 'bottom', offsetY: -offset };
  }
  const y = align === 'start' ? 'top' : align === 'end' ? 'bottom' : 'center';
  return side === 'right'
    ? { originX: 'end', originY: y, overlayX: 'start', overlayY: y, offsetX: offset }
    : { originX: 'start', originY: y, overlayX: 'end', overlayY: y, offsetX: -offset };
}

/** Las otras alineaciones, en orden de preferencia (la opuesta antes que el centro). */
const FALLBACK_ALIGNS: Record<MimiOverlayAlign, MimiOverlayAlign[]> = {
  start: ['end', 'center'],
  end: ['start', 'center'],
  center: ['start', 'end'],
};

/**
 * Posiciones para el CDK, en orden de preferencia: el lado pedido con la alineación pedida y
 * después con las otras dos; el lado opuesto, igual; y, por último, los otros dos lados
 * centrados. `offset` es la separación con el trigger.
 *
 * Las otras alineaciones del mismo lado (5.17a) evitan que en una pantalla chica el panel se
 * salga por un costado: en 360px, un menú de 240px alineado al inicio de un trigger cercano al
 * borde derecho no cabía en ninguna de las cuatro posiciones de antes y el CDK lo dejaba fuera.
 */
export function mimiConnectedPositions(
  side: MimiOverlaySide,
  align: MimiOverlayAlign,
  offset: number,
): ConnectedPosition[] {
  const others: MimiOverlaySide[] =
    side === 'top' || side === 'bottom' ? ['right', 'left'] : ['bottom', 'top'];
  const aligns = [align, ...FALLBACK_ALIGNS[align]];
  return [
    ...aligns.map((a) => connectedPosition(side, a, offset)),
    ...aligns.map((a) => connectedPosition(OPPOSITE[side], a, offset)),
    ...others.map((other) => connectedPosition(other, 'center', offset)),
  ];
}

/**
 * Posiciones para abrir en un punto (el puntero, en Context Menu): la esquina superior izquierda
 * del panel en el punto; si no cabe, se voltea a la izquierda del punto, hacia arriba o ambas.
 */
export function mimiPointPositions(): ConnectedPosition[] {
  return [
    { originX: 'start', originY: 'top', overlayX: 'start', overlayY: 'top' },
    { originX: 'start', originY: 'top', overlayX: 'end', overlayY: 'top' },
    { originX: 'start', originY: 'top', overlayX: 'start', overlayY: 'bottom' },
    { originX: 'start', originY: 'top', overlayX: 'end', overlayY: 'bottom' },
  ];
}

/** Una caja, en coordenadas de la ventana (un `DOMRect` sirve; un punto es una caja sin tamaño). */
type MimiBox = Pick<DOMRect, 'top' | 'right' | 'bottom' | 'left'>;

/** Por debajo de esto un panel no se achica más: no se podría usar. */
const MIN_ROOM = 96;

/**
 * El alto del que dispone un panel: el de la posición con más sitio, entre las que caben a lo
 * ancho (o entre todas, si ninguna cabe). Con ese tope siempre hay una posición en la que el
 * panel entra, y el CDK la encuentra; si el panel ya es más bajo, el tope no cambia nada.
 */
export function mimiOverlayRoom(
  positions: readonly ConnectedPosition[],
  origin: MimiBox,
  panelWidth: number,
  view: { width: number; height: number },
  rtl = false,
): number {
  const edge = { top: MIMI_VIEWPORT_MARGIN, bottom: view.height - MIMI_VIEWPORT_MARGIN };
  let best = 0;
  let any = 0;
  for (const { originX, originY, overlayX, overlayY, offsetX = 0, offsetY = 0 } of positions) {
    const y =
      offsetY +
      (originY === 'center' ? (origin.top + origin.bottom) / 2 : origin[originY as 'top']);
    const room =
      overlayY === 'top'
        ? edge.bottom - y
        : overlayY === 'bottom'
          ? y - edge.top
          : 2 * Math.min(y - edge.top, edge.bottom - y);
    any = Math.max(any, room);
    const start = rtl ? 'end' : 'start';
    const x =
      offsetX +
      (originX === 'center'
        ? (origin.left + origin.right) / 2
        : originX === start
          ? origin.left
          : origin.right);
    const left =
      overlayX === 'center' ? x - panelWidth / 2 : overlayX === start ? x : x - panelWidth;
    if (left >= 0 && left + panelWidth <= view.width) best = Math.max(best, room);
  }
  return Math.max(Math.floor(best || any), MIN_ROOM);
}

/** Lado en el que quedó el overlay, según la posición que eligió el CDK. */
export function mimiPlacedSide({
  originX,
  originY,
  overlayX,
  overlayY,
}: ConnectedPosition): MimiOverlaySide {
  if (originY === 'bottom' && overlayY === 'top') return 'bottom';
  if (originY === 'top' && overlayY === 'bottom') return 'top';
  return originX === 'end' && overlayX === 'start' ? 'right' : 'left';
}

/**
 * Dónde va la flecha para que apunte al centro del trigger: distancia desde el borde del panel
 * (izquierdo arriba/abajo, superior a los lados), dentro del panel. null si aún no hay medidas.
 */
export function mimiArrowOffset(
  trigger: DOMRect,
  panel: DOMRect,
  side: MimiOverlaySide,
): string | null {
  if (panel.width === 0 || panel.height === 0) return null;
  const vertical = side === 'top' || side === 'bottom';
  const offset = vertical
    ? trigger.left + trigger.width / 2 - panel.left
    : trigger.top + trigger.height / 2 - panel.top;
  const size = vertical ? panel.width : panel.height;
  return `${Math.min(Math.max(offset, 0), size)}px`;
}

/**
 * Entrada y salida de los overlays, para el `styles` del componente. Valores de
 * --mimi-transition (spec 6.6): 0.15s cubic-bezier(.2,.8,.2,1), escala desde --mimi-press-scale.
 * Sin animación con movimiento reducido. El panel lleva `data-mimi-overlay-panel` y `data-state`; con
 * `data-mimi-spring` (lo que sale de un botón), entra con el resorte del tema (`--mimi-spring`).
 */
export const MIMI_OVERLAY_ANIMATION = `
  @keyframes mimi-overlay-spring {
    from {
      scale: var(--mimi-spring-from, var(--mimi-press-scale));
      filter: blur(var(--mimi-spring-blur, 0px));
    }
  }
  @keyframes mimi-overlay-fade {
    from {
      opacity: 0;
    }
  }
  @keyframes mimi-overlay-in {
    from {
      opacity: 0;
      scale: var(--mimi-press-scale);
    }
  }
  @keyframes mimi-overlay-out {
    to {
      opacity: 0;
      scale: var(--mimi-press-scale);
    }
  }
  [data-mimi-overlay-panel][data-state='open'] {
    animation: mimi-overlay-in calc(0.15s * var(--mimi-motion-scale, 1)) cubic-bezier(0.2, 0.8, 0.2, 1);
  }
  [data-mimi-overlay-panel][data-mimi-spring][data-state='open'] {
    animation:
      mimi-overlay-spring var(--mimi-spring, 0.15s cubic-bezier(0.2, 0.8, 0.2, 1)),
      mimi-overlay-fade calc(0.15s * var(--mimi-motion-scale, 1)) cubic-bezier(0.2, 0.8, 0.2, 1);
  }
  [data-mimi-overlay-panel][data-state='closed'] {
    animation: mimi-overlay-out calc(0.15s * var(--mimi-motion-scale, 1)) cubic-bezier(0.2, 0.8, 0.2, 1) forwards;
  }
  @media (prefers-reduced-motion: reduce) {
    [data-mimi-overlay-panel] {
      animation: none !important;
    }
  }
`;

/**
 * ¿Se ve algo del elemento? Recorta su caja con la pantalla y con cada antepasado que recorta su
 * contenido (`overflow` distinto de `visible`): un campo dentro de un contenedor con scroll puede
 * estar en la pantalla y fuera de la vista de su contenedor.
 */
export function mimiInView(element: HTMLElement): boolean {
  const doc = element.ownerDocument;
  const view = doc.defaultView;
  const box = element.getBoundingClientRect();
  // Sin caja (sin medir, o sin maquetar todavía) no se puede saber: no se cierra por eso.
  if (box.width === 0 && box.height === 0) return true;
  let top = Math.max(box.top, 0);
  let left = Math.max(box.left, 0);
  let bottom = Math.min(box.bottom, view?.innerHeight ?? box.bottom);
  let right = Math.min(box.right, view?.innerWidth ?? box.right);
  for (let node = element.parentElement; node && node !== doc.body; node = node.parentElement) {
    const style = view?.getComputedStyle(node);
    const overflow = style ? `${style.overflow} ${style.overflowX} ${style.overflowY}` : '';
    if (!/auto|scroll|hidden|clip/.test(overflow)) continue;
    const clip = node.getBoundingClientRect();
    top = Math.max(top, clip.top);
    left = Math.max(left, clip.left);
    bottom = Math.min(bottom, clip.bottom);
    right = Math.min(right, clip.right);
  }
  return bottom > top && right > left;
}

/**
 * El panel sigue a su campo con el scroll de cualquier contenedor antepasado (13/11/2026). El CDK
 * solo recoloca con el scroll de la ventana y de los contenedores marcados con `cdkScrollable`:
 * con un `overflow: auto` cualquiera, el panel se quedaba fijo mientras el contenido se movía.
 * Escucha el scroll en la fase de captura (el evento no sube), una vez por cuadro: si el scroll
 * movió al campo, `update()` (recolocar) o, si el campo salió de la vista, `close()`. Devuelve la
 * función que deja de escuchar.
 */
export function mimiFollowScroll(
  origin: HTMLElement,
  update: () => void,
  close: () => void,
): () => void {
  const doc = origin.ownerDocument;
  const view = doc.defaultView;
  let frame = 0;
  const onScroll = (event: Event) => {
    const target = event.target;
    // Solo los scrolls que mueven al campo (no el de la lista del propio panel).
    if (!(target instanceof Node) || !target.contains(origin) || frame || !view) return;
    frame = view.requestAnimationFrame(() => {
      frame = 0;
      if (mimiInView(origin)) update();
      else close();
    });
  };
  doc.addEventListener('scroll', onScroll, { capture: true, passive: true });
  return () => {
    doc.removeEventListener('scroll', onScroll, { capture: true });
    if (frame) view?.cancelAnimationFrame(frame);
    frame = 0;
  };
}

/**
 * En el `<ng-template cdkConnectedOverlay>` de un panel: lo hace seguir a su campo con el scroll
 * de cualquier contenedor (`mimiFollowScroll`) mientras está abierto, y emite
 * `(mimiOverlayOutOfView)` cuando el campo sale de la vista, para que el componente lo cierre.
 * Con un origen que es un punto (Context Menu abierto con el puntero), no hace nada.
 *
 * El foco (22/11/2026): si estaba dentro del panel, antes de avisar vuelve a
 * `mimiOverlayReturnFocus` (el campo; si no se indica, el origen) **sin mover la página**
 * (`preventScroll`). Devolverlo con un `focus()` normal hacía que el navegador volviera al campo
 * con el scroll, y la página saltaba hacia atrás. Con Escape, al elegir o con clic fuera, el foco
 * lo maneja cada componente, como siempre.
 *
 * También hace que quepa en la ventana (0.13.0). El CDK elige el lado con el tamaño que el panel
 * tiene al pintarse, y no vuelve a mirar: si la lista llega después (el buscador de Select), quedaba
 * cortada abajo aunque arriba hubiera sitio. Aquí:
 * - `--mimi-overlay-room`, en el panel del CDK, es el alto disponible (`mimiOverlayRoom`): cada panel
 *   lo usa como `max-height`. Cuando lo alcanza lleva `data-full`, y entonces se desplaza por dentro.
 * - Si el panel cambia de tamaño y se sale, o si cambian la ventana o el campo, se recoloca. Si se
 *   achica no se mueve: al filtrar, la lista no salta de lado.
 */
@Directive({ selector: '[cdkConnectedOverlay][mimiOverlayFollow]' })
export class MimiOverlayFollow {
  private readonly connected = inject(CdkConnectedOverlay);
  /** Adónde vuelve el foco si el panel se cierra por el scroll (por defecto, el origen). */
  readonly returnFocus = input<HTMLElement | null | undefined>(undefined, {
    alias: 'mimiOverlayReturnFocus',
  });
  /** El campo salió de la vista: el componente cierra el panel. */
  readonly outOfView = output<void>({ alias: 'mimiOverlayOutOfView' });

  constructor() {
    let stops: (() => void)[] = [];
    const stop = () => {
      for (const end of stops) end();
      stops = [];
    };
    const attach = this.connected.attach.subscribe(() => {
      stop();
      const origin = originElement(this.connected.origin);
      stops.push(this.keepInside(origin));
      if (!origin) return;
      stops.push(
        mimiFollowScroll(
          origin,
          () => this.place(),
          () => {
            mimiReturnFocusInPlace(
              this.connected.overlayRef?.overlayElement,
              this.returnFocus() ?? origin,
            );
            this.outOfView.emit();
          },
        ),
      );
    });
    const detach = this.connected.detach.subscribe(stop);
    inject(DestroyRef).onDestroy(() => {
      attach.unsubscribe();
      detach.unsubscribe();
      stop();
    });
  }

  /** Sigue el tamaño del panel, del campo y de la ventana. Devuelve la función que deja de hacerlo. */
  private keepInside(origin: HTMLElement | null): () => void {
    const pane = this.connected.overlayRef?.overlayElement;
    const view = pane?.ownerDocument.defaultView;
    // El servidor (SSR) no maqueta.
    if (!pane || !view || typeof ResizeObserver === 'undefined') return () => undefined;
    this.measure(pane);
    const place = () => this.place();
    view.addEventListener('resize', place);
    const sizes = new ResizeObserver((entries) => {
      if (origin && entries.some((entry) => entry.target === origin)) return this.place();
      const { height } = this.measure(pane);
      const { top, bottom } = pane.getBoundingClientRect();
      if (top < 0 || bottom > height) this.connected.overlayRef?.updatePosition();
    });
    sizes.observe(pane);
    if (origin) sizes.observe(origin);
    return () => {
      view.removeEventListener('resize', place);
      sizes.disconnect();
    };
  }

  private place(): void {
    const ref = this.connected.overlayRef;
    if (!ref?.hasAttached()) return;
    this.measure(ref.overlayElement);
    ref.updatePosition();
  }

  /** Escribe el alto disponible en el panel, y si el panel lo llena. Devuelve el de la ventana. */
  private measure(pane: HTMLElement): { height: number } {
    const { clientWidth: width, clientHeight: height } = pane.ownerDocument.documentElement;
    const room = mimiOverlayRoom(
      this.connected.positions,
      originBox(this.connected.origin),
      pane.offsetWidth,
      { width, height },
      this.connected.overlayRef?.getDirection() === 'rtl',
    );
    pane.style.setProperty('--mimi-overlay-room', `${room}px`);
    pane
      .querySelector('[data-mimi-overlay-panel]')
      ?.toggleAttribute('data-full', pane.offsetHeight >= room);
    return { height };
  }
}

/**
 * Si el foco está dentro de `panel` (o se perdió en el `body`), lo lleva a `target` sin hacer
 * scroll. Lo usa `MimiOverlayFollow` al cerrar por el scroll: el campo ya está fuera de la vista y
 * un `focus()` normal haría volver la página hasta él.
 */
export function mimiReturnFocusInPlace(
  panel: HTMLElement | null | undefined,
  target: HTMLElement | null | undefined,
): void {
  if (!target?.isConnected) return;
  const active = target.ownerDocument.activeElement;
  const lost = !active || active === target.ownerDocument.body;
  if (lost || (panel && active instanceof Node && panel.contains(active))) {
    target.focus({ preventScroll: true });
  }
}

/** El elemento del origen del CDK (un elemento, un `ElementRef` o un `CdkOverlayOrigin`). */
function originElement(origin: CdkConnectedOverlay['origin']): HTMLElement | null {
  if (origin instanceof HTMLElement) return origin;
  if (origin instanceof ElementRef) return origin.nativeElement as HTMLElement;
  if (origin && 'elementRef' in origin) return origin.elementRef.nativeElement as HTMLElement;
  return null;
}

/** La caja del origen: la del elemento o, si es un punto (Context Menu), ese punto. */
function originBox(origin: CdkConnectedOverlay['origin']): MimiBox {
  const element = originElement(origin);
  if (element) return element.getBoundingClientRect();
  const { x = 0, y = 0, width = 0, height = 0 } = (origin ?? {}) as Partial<DOMRect>;
  return { top: y, left: x, right: x + width, bottom: y + height };
}

/**
 * Las clases de un panel que entra en la ventana: el alto disponible como tope y, solo cuando lo
 * llena (`data-full`), el scroll por dentro (siempre puesto recortaría la flecha y los anillos).
 */
export const MIMI_OVERLAY_FIT_CLASSES =
  'max-h-[var(--mimi-overlay-room,none)] data-full:overflow-y-auto data-full:overscroll-contain data-full:*:shrink-0';

/**
 * Se resuelve cuando terminan las animaciones del elemento (la de salida). Sin animaciones
 * (movimiento reducido, o un entorno sin Web Animations), enseguida.
 */
export function mimiWaitForExit(element: HTMLElement | undefined): Promise<void> {
  const animations = element?.getAnimations?.() ?? [];
  return Promise.allSettled(animations.map((animation) => animation.finished)).then(
    () => undefined,
  );
}
