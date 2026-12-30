import {
  type OverlayRef,
  createFlexibleConnectedPositionStrategy,
  createOverlayRef,
  createRepositionScrollStrategy,
} from '@angular/cdk/overlay';
import { ComponentPortal } from '@angular/cdk/portal';
import {
  ChangeDetectionStrategy,
  Component,
  type ComponentRef,
  DestroyRef,
  Directive,
  ElementRef,
  Injector,
  afterNextRender,
  booleanAttribute,
  computed,
  effect,
  inject,
  input,
  numberAttribute,
  output,
  signal,
  untracked,
} from '@angular/core';
import { cn } from '@/components/ui/utils/cn';
import type { MimiSize } from '@/components/ui/utils/size';
import {
  MIMI_OVERLAY_ANIMATION,
  MIMI_VIEWPORT_MARGIN,
  type MimiOverlayAlign,
  type MimiOverlaySide,
  mimiArrowOffset,
  mimiConnectedPositions,
  mimiFollowScroll,
  mimiPlacedSide,
  mimiWaitForExit,
} from '@/components/ui/utils/overlay';

/*
 * Tooltip: padding 6px 10px, radio 8px,
 * texto de 12.5px peso 500, sombra neutral, a 10px del trigger, flecha de 8px. Tokens de la spec
 * 13 (MimiTooltipTokens), con la cascada de la 6.2.
 *
 * Por dentro usa la API programática de @angular/cdk/overlay (createOverlayRef y un
 * ComponentPortal): una directiva no tiene plantilla. Popover nativo en la ubicación 'global': el
 * tooltip no recibe foco, así que no hace falta junto al trigger, y no cambia sus hermanos en el
 * DOM. Nada del CDK sale en la API pública.
 *
 * Accesibilidad (WCAG 1.4.13): abre con el puntero y con el foco de teclado, después del retraso;
 * se puede pasar el puntero al tooltip sin que se cierre (un puente invisible cubre la
 * separación); Escape lo cierra sin mover el foco. Solo texto: nada interactivo dentro.
 */

export type MimiTooltipSide = MimiOverlaySide;
export type MimiTooltipAlign = MimiOverlayAlign;

/** Separación con el trigger (diseño: 10px). */
const OFFSET = 10;
/** Retraso por defecto si no hay --mimi-tooltip-delay ni mimiTooltipDelay (spec 13). */
const DEFAULT_DELAY = 300;
/** «Salto sin retraso»: si otro tooltip se cerró hace menos que esto, el nuevo abre enseguida. */
export const MIMI_TOOLTIP_SKIP_DELAY = 300;

/** Estado compartido mínimo entre todos los tooltips: cuándo se cerró el último. */
const shared = { lastHiddenAt: Number.NEGATIVE_INFINITY };

let nextId = 0;

/** `300ms`, `0.3s` o un número de ms; null si no se entiende. */
function parseDelay(value: string): number | null {
  const match = /^\s*(-?\d*\.?\d+)\s*(ms|s)?\s*$/.exec(value);
  if (!match) return null;
  const amount = Number(match[1]) * (match[2] === 's' ? 1000 : 1);
  return Math.max(0, amount);
}

/** Para comparar nombres: minúsculas y un solo espacio entre palabras. */
function normalizeName(value: string): string {
  return value.trim().replace(/\s+/g, ' ').toLowerCase();
}

/** Los símbolos y las abreviaturas de un atajo, con los nombres de `aria-keyshortcuts`. */
const KEY_NAMES: Readonly<Record<string, string>> = {
  '⌘': 'Meta',
  cmd: 'Meta',
  command: 'Meta',
  meta: 'Meta',
  '⌃': 'Control',
  ctrl: 'Control',
  control: 'Control',
  '⇧': 'Shift',
  shift: 'Shift',
  '⌥': 'Alt',
  alt: 'Alt',
  option: 'Alt',
  '⏎': 'Enter',
  '↵': 'Enter',
  enter: 'Enter',
  '⌫': 'Backspace',
  backspace: 'Backspace',
  esc: 'Escape',
  escape: 'Escape',
  del: 'Delete',
  delete: 'Delete',
  supr: 'Delete',
  space: 'Space',
  tab: 'Tab',
  '↑': 'ArrowUp',
  '↓': 'ArrowDown',
  '←': 'ArrowLeft',
  '→': 'ArrowRight',
};
const MODIFIERS = ['Meta', 'Control', 'Shift', 'Alt'];

/** «⌘B» o «Ctrl+Shift+Z» → «Meta+B», «Control+Shift+Z». `null` si no es un atajo de una tecla. */
function ariaKeyShortcuts(shortcut: string): string | null {
  const keys = shortcut
    .replace(/[⌘⌃⇧⌥]/g, '$&+')
    .split(/[+\s]+/)
    .filter(Boolean)
    .map(
      (key) =>
        KEY_NAMES[key.toLowerCase()] ??
        (/^([^\s+]|f\d{1,2})$/i.test(key) ? key.toUpperCase() : null),
    );
  const last = keys.at(-1);
  if (!last || MODIFIERS.includes(last)) return null;
  return keys.slice(0, -1).every((key) => key && MODIFIERS.includes(key)) ? keys.join('+') : null;
}

/**
 * Panel del tooltip (uso interno: lo crea `mimiTooltip`).
 * @internal No está en el índice; no forma parte de la API de Mimi.
 */
@Component({
  selector: 'mimi-tooltip-panel',
  template: `
    <div
      data-mimi-overlay-panel
      data-mimi-spring
      role="tooltip"
      [id]="panelId()"
      [class]="classes()"
      [attr.data-state]="state()"
      [attr.data-side]="side()"
      [attr.data-size]="size()"
      [style.--mimi-tooltip-arrow-offset]="arrowOffset()"
      (pointerleave)="pointerLeave.emit($event.relatedTarget)"
    >
      {{ text() }}
      @if (shortcut()) {
        <span class="font-mono text-[0.6875rem] opacity-75">{{ shortcut() }}</span>
      }
      @if (arrow()) {
        <span aria-hidden="true" [attr.data-side]="side()" [class]="arrowClasses"></span>
      }
    </div>
  `,
  styles: MIMI_OVERLAY_ANIMATION,
  host: { style: 'display: contents' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MimiTooltipPanel {
  readonly panelId = input('');
  readonly text = input('');
  readonly shortcut = input('');
  readonly arrow = input(true);
  readonly side = input<MimiTooltipSide>('top');
  readonly state = input<'open' | 'closed'>('closed');
  readonly arrowOffset = input<string | null>(null);
  readonly userClass = input('');
  readonly size = input<MimiSize | null>(null);
  /** El puntero sale del tooltip, hacia este elemento (si vuelve al trigger, sigue abierto). */
  readonly pointerLeave = output<EventTarget | null>();

  protected readonly classes = computed(() =>
    cn(
      'relative flex w-max max-w-[calc(100vw_-_16px)] items-center gap-2 px-[var(--mimi-tooltip-px,10px)] py-1.5',
      'rounded-[var(--mimi-tooltip-radius,8px)] bg-[color:var(--mimi-tooltip-bg,var(--mimi-tooltip))] text-[color:var(--mimi-tooltip-fg,var(--mimi-tooltip-foreground))]',
      'text-[length:var(--mimi-tooltip-text,var(--mimi-tooltip-font-size,0.78125rem))] font-[weight:var(--mimi-tooltip-font-weight,500)] shadow-[shadow:var(--mimi-float-shadow,var(--mimi-shadow-neutral))]',
      'border-[length:var(--mimi-rim-width,0px)] border-[color:var(--mimi-rim,transparent)]',
      // Puente invisible sobre la separación: el puntero pasa del trigger al tooltip sin salir.
      "before:absolute before:content-['']",
      'data-[side=top]:before:inset-x-0 data-[side=top]:before:top-full data-[side=top]:before:h-[10px]',
      'data-[side=bottom]:before:inset-x-0 data-[side=bottom]:before:bottom-full data-[side=bottom]:before:h-[10px]',
      'data-[side=left]:before:inset-y-0 data-[side=left]:before:left-full data-[side=left]:before:w-[10px]',
      'data-[side=right]:before:inset-y-0 data-[side=right]:before:right-full data-[side=right]:before:w-[10px]',
      this.userClass(),
    ),
  );

  protected readonly arrowClasses = cn(
    'pointer-events-none absolute size-[var(--mimi-tooltip-arrow,8px)] rotate-45 rounded-[1px] bg-[color:var(--mimi-tooltip-bg,var(--mimi-tooltip))]',
    // El borde del tooltip sigue por los dos lados de la flecha que quedan fuera.
    'border-[color:var(--mimi-rim,transparent)]',
    'data-[side=top]:border-r-[length:var(--mimi-rim-width,0px)] data-[side=top]:border-b-[length:var(--mimi-rim-width,0px)]',
    'data-[side=bottom]:border-t-[length:var(--mimi-rim-width,0px)] data-[side=bottom]:border-l-[length:var(--mimi-rim-width,0px)]',
    'data-[side=left]:border-t-[length:var(--mimi-rim-width,0px)] data-[side=left]:border-r-[length:var(--mimi-rim-width,0px)]',
    'data-[side=right]:border-b-[length:var(--mimi-rim-width,0px)] data-[side=right]:border-l-[length:var(--mimi-rim-width,0px)]',
    'data-[side=top]:bottom-[calc(var(--mimi-tooltip-arrow,8px)/-2)] data-[side=top]:left-[var(--mimi-tooltip-arrow-offset,50%)] data-[side=top]:-translate-x-1/2',
    'data-[side=bottom]:top-[calc(var(--mimi-tooltip-arrow,8px)/-2)] data-[side=bottom]:left-[var(--mimi-tooltip-arrow-offset,50%)] data-[side=bottom]:-translate-x-1/2',
    'data-[side=left]:right-[calc(var(--mimi-tooltip-arrow,8px)/-2)] data-[side=left]:top-[var(--mimi-tooltip-arrow-offset,50%)] data-[side=left]:-translate-y-1/2',
    'data-[side=right]:left-[calc(var(--mimi-tooltip-arrow,8px)/-2)] data-[side=right]:top-[var(--mimi-tooltip-arrow-offset,50%)] data-[side=right]:-translate-y-1/2',
  );
}

/**
 * Tooltip en cualquier elemento: `<button mimiTooltip="Copiar">`. Solo texto. Si necesitas un
 * enlace o un botón dentro, usa Popover. En pantallas táctiles no se muestra.
 */
@Directive({
  selector: '[mimiTooltip]',
  host: {
    '[attr.data-tooltip-state]': 'visible() ? "open" : "closed"',
    '(pointerenter)': 'onPointerEnter($event)',
    '(pointerleave)': 'onPointerLeave($event)',
    '(pointerdown)': 'hide()',
    '(focusin)': 'onFocusIn($event)',
    '(focusout)': 'onFocusOut($event)',
  },
})
export class MimiTooltip {
  private readonly injector = inject(Injector);
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  /** Texto del tooltip. Vacío, no se muestra. */
  readonly text = input('', { alias: 'mimiTooltip' });
  /** Lado preferido. Si no cabe, pasa al opuesto. */
  readonly side = input<MimiTooltipSide>('top', { alias: 'mimiTooltipSide' });
  /** Alineación con el trigger. */
  readonly align = input<MimiTooltipAlign>('center', { alias: 'mimiTooltipAlign' });
  /** Retraso al abrir, en ms. Sin él, se usa --mimi-tooltip-delay (300ms). */
  readonly delay = input<number | undefined, unknown>(undefined, {
    alias: 'mimiTooltipDelay',
    transform: (value: unknown) =>
      value === undefined || value === null || value === '' ? undefined : numberAttribute(value),
  });
  /** No mostrarlo. */
  readonly disabled = input(false, { alias: 'mimiTooltipDisabled', transform: booleanAttribute });
  /** Atajo de teclado, en monoespaciada (p. ej. ⌘C). */
  readonly shortcut = input('', { alias: 'mimiTooltipShortcut' });
  /** Flecha hacia el trigger (decorativa). */
  readonly arrow = input(true, { alias: 'mimiTooltipArrow', transform: booleanAttribute });
  /** Clases del tooltip, mezcladas con `cn()`. */
  readonly tooltipClass = input('', { alias: 'mimiTooltipClass' });
  /**
   * `sm | md | lg`. Por defecto, el del `[data-size]` más cercano al disparador (un formulario con
   * `mimiSize`) o `md`: el tooltip vive en un overlay, fuera de ese contenedor.
   */
  readonly size = input<MimiSize>(undefined, { alias: 'mimiTooltipSize' });
  private panelSize(): MimiSize | null {
    return (
      this.size() ??
      // `getAttribute` y no `dataset`: el DOM del servidor (SSR) no lo tiene.
      (this.element.closest('[data-size]')?.getAttribute('data-size') as MimiSize | undefined) ??
      null
    );
  }

  /** id del tooltip (role="tooltip"). */
  readonly tooltipId = `mimi-tooltip-${nextId++}`;
  /** Visible (también deja de serlo al empezar la animación de salida). */
  readonly visible = signal(false);

  private readonly placedSide = signal<MimiTooltipSide>('top');
  private readonly arrowOffset = signal<string | null>(null);
  private overlayRef: OverlayRef | null = null;
  private panelRef: ComponentRef<MimiTooltipPanel> | null = null;
  private openTimer: ReturnType<typeof setTimeout> | undefined;
  private hiding = 0;

  /** El `aria-keyshortcuts` que escribió el tooltip. */
  private keyShortcuts: string | null = null;
  /**
   * El atajo, para el lector: también cuando el tooltip está cerrado. Gana el del usuario, fijo o
   * enlazado; por eso no es un enlace del host, que lo borraría. Va antes que `describe`, que lo lee.
   */
  private readonly declare = effect(() => {
    const next = ariaKeyShortcuts(this.shortcut());
    if (this.element.getAttribute('aria-keyshortcuts') !== this.keyShortcuts) return;
    if (next === this.keyShortcuts) return;
    this.keyShortcuts = next;
    if (next) this.element.setAttribute('aria-keyshortcuts', next);
    else this.element.removeAttribute('aria-keyshortcuts');
  });

  /**
   * Suma o quita solo su id: en `aria-describedby` también escriben otros (la ayuda y el error de
   * Form Field), y un enlace al atributo entero los borraba.
   */
  private readonly describe = effect(() => {
    // Si el texto ya es el nombre del elemento (botón de ícono), no se repite, salvo que lleve un
    // atajo que no se puede declarar.
    const undeclared = !!this.shortcut().trim() && !this.element.hasAttribute('aria-keyshortcuts');
    const on = this.visible() && (undeclared || !this.textIsLabel());
    const ids = (this.element.getAttribute('aria-describedby') ?? '').split(/\s+/).filter(Boolean);
    if (on === ids.includes(this.tooltipId)) return;
    const next = on ? [...ids, this.tooltipId] : ids.filter((id) => id !== this.tooltipId);
    if (next.length) this.element.setAttribute('aria-describedby', next.join(' '));
    else this.element.removeAttribute('aria-describedby');
  });

  private readonly syncPanel = effect(() => {
    const inputs = {
      panelId: this.tooltipId,
      text: this.text(),
      shortcut: this.shortcut(),
      arrow: this.arrow(),
      side: this.placedSide(),
      arrowOffset: this.arrowOffset(),
      userClass: this.tooltipClass(),
      size: this.panelSize(),
    };
    untracked(() => {
      if (!this.panelRef) return;
      for (const [name, value] of Object.entries(inputs)) this.panelRef.setInput(name, value);
    });
  });

  private readonly hideWhenOff = effect(() => {
    if (this.disabled() || !this.text().trim()) untracked(() => this.hide());
  });

  constructor() {
    inject(DestroyRef).onDestroy(() => {
      clearTimeout(this.openTimer);
      if (this.visible()) shared.lastHiddenAt = Date.now();
      this.stopFollow?.();
      this.overlayRef?.dispose();
    });
  }

  /** Deja de seguir el scroll de los contenedores (mientras está visible, lo sigue). */
  private stopFollow: (() => void) | null = null;

  /** Muestra el tooltip después del retraso (o enseguida, si otro se cerró hace poco). */
  open(): void {
    clearTimeout(this.openTimer);
    if (this.disabled() || !this.text().trim() || this.visible()) return;
    const recent = Date.now() - shared.lastHiddenAt < MIMI_TOOLTIP_SKIP_DELAY;
    const delay = recent ? 0 : this.openDelay();
    if (delay === 0) this.show();
    else this.openTimer = setTimeout(() => this.show(), delay);
  }

  /** Lo oculta (sin mover el foco). */
  hide(): void {
    clearTimeout(this.openTimer);
    if (!this.visible()) return;
    this.stopFollow?.();
    this.stopFollow = null;
    this.visible.set(false);
    shared.lastHiddenAt = Date.now();
    const panelRef = this.panelRef;
    if (!panelRef) return;
    panelRef.setInput('state', 'closed');
    const hiding = ++this.hiding;
    afterNextRender(
      {
        read: () => {
          const panel = panelRef.location.nativeElement.firstElementChild as HTMLElement | null;
          void mimiWaitForExit(panel ?? undefined).then(() => {
            if (hiding !== this.hiding || this.visible()) return;
            this.overlayRef?.detach();
            this.panelRef = null;
          });
        },
      },
      { injector: this.injector },
    );
  }

  protected onPointerEnter(event: PointerEvent): void {
    // En pantallas táctiles no hay hover: no se muestra (spec 4, Tooltip).
    if (event.pointerType === 'touch') return;
    this.open();
  }

  protected onPointerLeave(event: PointerEvent): void {
    if (this.isInPanel(event.relatedTarget)) return;
    this.hide();
  }

  protected onFocusIn(event: FocusEvent): void {
    // Solo con el foco de teclado: un clic no debe mostrarlo.
    if (!this.isFocusVisible(event.target)) return;
    this.open();
  }

  protected onFocusOut(event: FocusEvent): void {
    const next = event.relatedTarget as Node | null;
    if (next && this.element.contains(next)) return;
    this.hide();
  }

  private show(): void {
    if (this.disabled() || !this.text().trim()) return;
    ++this.hiding;
    const overlayRef = this.overlay();
    if (!overlayRef.hasAttached()) {
      this.panelRef = overlayRef.attach(new ComponentPortal(MimiTooltipPanel, null, this.injector));
      this.panelRef.instance.pointerLeave.subscribe((to) => {
        if (!(to instanceof Node && this.element.contains(to))) this.hide();
      });
    }
    this.placedSide.set(this.side());
    for (const [name, value] of Object.entries({
      panelId: this.tooltipId,
      text: this.text(),
      shortcut: this.shortcut(),
      arrow: this.arrow(),
      side: this.side(),
      arrowOffset: this.arrowOffset(),
      userClass: this.tooltipClass(),
      size: this.panelSize(),
      state: 'open',
    })) {
      this.panelRef!.setInput(name, value);
    }
    this.strategy?.withPositions(mimiConnectedPositions(this.side(), this.align(), OFFSET));
    overlayRef.updatePosition();
    // Sigue a su elemento con el scroll de cualquier contenedor; si sale de la vista, se oculta.
    this.stopFollow?.();
    this.stopFollow = mimiFollowScroll(
      this.element,
      () => overlayRef.updatePosition(),
      () => this.hide(),
    );
    this.visible.set(true);
  }

  private strategy: ReturnType<typeof createFlexibleConnectedPositionStrategy> | null = null;

  private overlay(): OverlayRef {
    if (this.overlayRef) return this.overlayRef;
    const strategy = createFlexibleConnectedPositionStrategy(this.injector, this.element)
      .withPositions(mimiConnectedPositions(this.side(), this.align(), OFFSET))
      .withViewportMargin(MIMI_VIEWPORT_MARGIN)
      .withFlexibleDimensions(false)
      .withPush(false)
      .withTransformOriginOn('[data-mimi-overlay-panel]');
    strategy.positionChanges.subscribe(({ connectionPair }) => {
      const side = mimiPlacedSide(connectionPair);
      this.placedSide.set(side);
      const inner = this.panelRef?.location.nativeElement.firstElementChild as HTMLElement | null;
      // Se mide el contenedor del overlay: el tooltip empieza encogido (el resorte) y daría otra caja.
      const panel = inner?.closest<HTMLElement>('.cdk-overlay-pane') ?? inner;
      this.arrowOffset.set(
        panel
          ? mimiArrowOffset(
              this.element.getBoundingClientRect(),
              panel.getBoundingClientRect(),
              side,
            )
          : null,
      );
    });
    this.strategy = strategy;
    this.overlayRef = createOverlayRef(this.injector, {
      positionStrategy: strategy,
      scrollStrategy: createRepositionScrollStrategy(this.injector),
    });
    this.overlayRef.keydownEvents().subscribe((event) => {
      // Escape lo cierra sin mover el foco (WCAG 1.4.13). El CDK solo se lo entrega al overlay
      // de más arriba, así que un Dialog debajo no se cierra con el mismo Escape.
      if (event.key === 'Escape' && this.visible()) {
        event.preventDefault();
        this.hide();
      }
    });
    return this.overlayRef;
  }

  /** Retraso: la entrada, o --mimi-tooltip-delay del tema, o 300ms. */
  private openDelay(): number {
    const own = this.delay();
    if (own !== undefined && !Number.isNaN(own)) return Math.max(0, own);
    const token = getComputedStyle(this.element).getPropertyValue('--mimi-tooltip-delay');
    return parseDelay(token) ?? DEFAULT_DELAY;
  }

  /**
   * El texto ya está en el nombre del elemento (`aria-labelledby` o `aria-label`), sin distinguir
   * mayúsculas ni espacios: «Comentarios» dentro de «Comentarios, 3 sin leer» no se repite.
   */
  private textIsLabel(): boolean {
    const text = normalizeName(this.text());
    return !!text && normalizeName(this.accessibleName()).includes(text);
  }

  private accessibleName(): string {
    const labelledBy = this.element.getAttribute('aria-labelledby')?.trim();
    if (labelledBy) {
      // El DOM del servidor (SSR) no tiene `getRootNode`.
      const root = (this.element.getRootNode?.() ?? this.element.ownerDocument) as
        Document | ShadowRoot;
      return labelledBy
        .split(/\s+/)
        .map((id) => root.getElementById?.(id)?.textContent ?? '')
        .join(' ');
    }
    return this.element.getAttribute('aria-label') ?? '';
  }

  private isInPanel(target: EventTarget | null): boolean {
    const host = this.panelRef?.location.nativeElement as HTMLElement | undefined;
    return !!host && target instanceof Node && host.contains(target);
  }

  private isFocusVisible(target: EventTarget | null): boolean {
    if (!(target instanceof Element)) return false;
    try {
      return target.matches(':focus-visible');
    } catch {
      return true;
    }
  }
}
