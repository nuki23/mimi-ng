import { InjectionToken, type Provider } from '@angular/core';
import type { MimiSize } from '@/components/ui/utils/size';

/*
 * Lo que comparten el servicio y `mimiBlock`. Aparte de `loading.ts` para que `mimiBlock` no cargue
 * el overlay del CDK, que solo usa el servicio.
 */

/**
 * Valores por defecto de toda la app (la forma de la configuración global, api-1.0, C6:
 * `Mimi<X>Config`, `MIMI_<X>_CONFIG_DEFAULT`, `MIMI_<X>_CONFIG` y `provideMimi<X>(parte)`).
 */
export type MimiLoadingConfig = {
  /** Cuánto esperar antes de mostrar la capa (ms). Por defecto, 200. */
  delay: number;
  /** Cuánto se queda como mínimo una vez visible (ms). Por defecto, 400. */
  minDuration: number;
  /** El tamaño del anillo y del texto. */
  size: MimiSize;
};

export const MIMI_LOADING_CONFIG_DEFAULT: MimiLoadingConfig = {
  delay: 200,
  minDuration: 400,
  size: 'md',
};

/** Valores activos. Sin `provideMimiLoading`, los predeterminados. */
export const MIMI_LOADING_CONFIG = new InjectionToken<MimiLoadingConfig>('MIMI_LOADING_CONFIG', {
  providedIn: 'root',
  factory: () => MIMI_LOADING_CONFIG_DEFAULT,
});

/** Cambia los valores por defecto de la carga: `provideMimiLoading({ delay: 300 })`. */
export function provideMimiLoading(config: Partial<MimiLoadingConfig>): Provider {
  return { provide: MIMI_LOADING_CONFIG, useValue: { ...MIMI_LOADING_CONFIG_DEFAULT, ...config } };
}

/**
 * @internal El reloj de una capa: cuántas cargas hay, cuándo mostrarla (tras `delay`) y cuándo
 * quitarla (no antes de `minDuration`). Lo usan el servicio y la directiva.
 */
export class MimiLoadingGate {
  private active = 0;
  private visible = false;
  private shownAt = 0;
  private showTimer: ReturnType<typeof setTimeout> | null = null;
  private hideTimer: ReturnType<typeof setTimeout> | null = null;

  constructor(
    private readonly onShow: () => void,
    private readonly onHide: () => void,
  ) {}

  get isVisible(): boolean {
    return this.visible;
  }

  /** Empieza una carga. */
  acquire(delay: number): void {
    this.active++;
    if (this.hideTimer) {
      clearTimeout(this.hideTimer);
      this.hideTimer = null;
    }
    if (this.visible || this.showTimer) return;
    const show = () => {
      this.showTimer = null;
      if (!this.active) return;
      this.visible = true;
      this.shownAt = Date.now();
      this.onShow();
    };
    if (delay <= 0) show();
    else this.showTimer = setTimeout(show, delay);
  }

  /** Termina una carga; con la última, la capa se va (respetando `minDuration`). */
  release(minDuration: number): void {
    if (!this.active) return;
    this.active--;
    if (this.active) return;
    if (this.showTimer) {
      // Terminó antes de que hiciera falta mostrarla: no aparece.
      clearTimeout(this.showTimer);
      this.showTimer = null;
      return;
    }
    if (!this.visible) return;
    const wait = Math.max(0, this.shownAt + minDuration - Date.now());
    const hide = () => {
      this.hideTimer = null;
      if (this.active) return;
      this.visible = false;
      this.onHide();
    };
    if (wait <= 0) hide();
    else this.hideTimer = setTimeout(hide, wait);
  }

  /** Termina todas. */
  releaseAll(minDuration: number): void {
    if (!this.active) return;
    this.active = 1;
    this.release(minDuration);
  }

  /** Sin esperas: lo quita ya (al destruir). */
  destroy(): void {
    if (this.showTimer) clearTimeout(this.showTimer);
    if (this.hideTimer) clearTimeout(this.hideTimer);
    this.showTimer = this.hideTimer = null;
    this.active = 0;
    if (this.visible) {
      this.visible = false;
      this.onHide();
    }
  }
}

/** @internal Pone `inert` y `aria-busy` en unos elementos y luego devuelve lo que tenían. */
export function mimiMakeInert(elements: Iterable<Element>): () => void {
  const saved: [Element, string | null, string | null][] = [];
  for (const el of elements) {
    saved.push([el, el.getAttribute('inert'), el.getAttribute('aria-busy')]);
    el.setAttribute('inert', '');
    el.setAttribute('aria-busy', 'true');
  }
  return () => {
    for (const [el, inert, busy] of saved) {
      if (inert === null) el.removeAttribute('inert');
      else el.setAttribute('inert', inert);
      if (busy === null) el.removeAttribute('aria-busy');
      else el.setAttribute('aria-busy', busy);
    }
  };
}
