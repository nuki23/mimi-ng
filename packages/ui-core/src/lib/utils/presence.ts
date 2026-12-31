import {
  DOCUMENT,
  Injector,
  type WritableSignal,
  afterNextRender,
  computed,
  inject,
  signal,
} from '@angular/core';
import { mimiWaitForExit } from '@/components/ui/utils/overlay';
import {
  MIMI_OVERLAY_CONFIG,
  type MimiOverlayPresentation,
  type MimiResolvedPresentation,
  mimiResolvePresentation,
} from '@/components/ui/utils/overlay-config';

/**
 * Abrir, cerrar y desmontar un panel: lo que comparten Popover, Dropdown Menu, Context Menu, Select
 * y Combobox. Recibe el `open` del componente y lleva cómo se abrió, si el panel está montado y si
 * está entrando o saliendo. Se crea en una propiedad (usa `inject()`).
 * @internal No forma parte de la API de Mimi.
 */
export class MimiPresence {
  private readonly config = inject(MIMI_OVERLAY_CONFIG);
  private readonly document = inject(DOCUMENT);
  private readonly injector = inject(Injector);

  /** La presentación de esta apertura. No cambia al cerrar: la hoja la lee mientras sale. */
  readonly mode = signal<MimiResolvedPresentation>('popover');
  /** El panel flotante está en el DOM (también mientras dura su salida). */
  readonly rendered = signal(false);
  readonly state = signal<'open' | 'closed'>('closed');
  /** Está abierto en la hoja o a pantalla completa. */
  readonly inSheet = computed(() => this.open() && this.mode() !== 'popover');

  /** Cuenta los cierres: si se vuelve a abrir durante la salida, el panel no se desmonta. */
  private closing = 0;

  constructor(private readonly open: WritableSignal<boolean>) {}

  /**
   * Abre. Devuelve `sheet` (de lo demás se encarga `mimiSheet`), `mounting` (el panel se está
   * creando) o `mounted` (se reabrió durante su salida: sigue montado).
   */
  enter(
    requested: MimiOverlayPresentation,
    mobile: MimiResolvedPresentation,
  ): 'sheet' | 'mounting' | 'mounted' {
    this.closing++;
    const mounted = this.rendered();
    if (!mounted) {
      this.mode.set(
        mimiResolvePresentation(requested, mobile, this.config, this.document.defaultView),
      );
    }
    this.state.set('open');
    if (this.mode() !== 'popover') return 'sheet';
    this.rendered.set(true);
    return mounted ? 'mounted' : 'mounting';
  }

  /**
   * Cierra: espera la animación de salida del panel y lo desmonta. `focus` devuelve el foco, solo si
   * estaba en el panel o en ningún lado; `unmounted` corre cuando el panel ya no está.
   */
  exit(
    panel: HTMLElement | undefined,
    { focus, unmounted }: { focus?: () => void; unmounted?: () => void } = {},
  ): void {
    this.state.set('closed');
    if (!this.rendered()) return;
    if (focus) {
      const active = this.document.activeElement;
      if (!active || active === this.document.body || panel?.contains(active)) focus();
    }
    const closing = ++this.closing;
    afterNextRender(
      {
        read: () =>
          void mimiWaitForExit(panel).then(() => {
            if (closing !== this.closing) return;
            this.rendered.set(false);
            unmounted?.();
          }),
      },
      { injector: this.injector },
    );
  }

  /** El CDK desmontó el panel, a pedido o por su cuenta (al destruirse, con el scroll). */
  detached(): void {
    this.rendered.set(false);
    if (this.open()) this.open.set(false);
  }
}
