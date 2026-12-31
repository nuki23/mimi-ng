import { Dialog, type DialogRef } from '@angular/cdk/dialog';
import { type ScrollStrategy, createGlobalPositionStrategy } from '@angular/cdk/overlay';
import { InteractivityChecker } from '@angular/cdk/a11y';
import {
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  DestroyRef,
  Directive,
  ElementRef,
  Injector,
  TemplateRef,
  ViewContainerRef,
  afterNextRender,
  booleanAttribute,
  computed,
  effect,
  inject,
  input,
  output,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { cn } from '@/components/ui/utils/cn';
import { MimiOutlet } from '@/components/ui/utils/outlet';
import { buttonFocusStyles } from '@/components/ui/utils/control-styles';
import { injectScrollStop, scrollStopStyles } from '@/components/ui/utils/scroll-stop';
import {
  MIMI_OVERLAY_TEXT,
  MIMI_SHEET_LEVELS,
  type MimiSheetLevel,
  type MimiSheetLevels,
} from '@/components/ui/utils/overlay-config';

/*
 * La hoja común de Mimi:un panel modal pegado a un borde de la pantalla (abajo, a
 * la izquierda o a la derecha) o a pantalla completa. La usan los paneles de los componentes en
 * el teléfono (Select, Combobox, menús, Popover…) y el componente público Sheet.
 *
 * Por dentro es un diálogo de @angular/cdk/dialog (como Dialog, spec 4): rol `dialog`,
 * `aria-modal`, foco atrapado y devuelto al cerrar, fondo y desplazamiento de la página bloqueado.
 * Mimi añade la cabecera (título y X), el asa, cerrar con Escape, con el fondo y arrastrando hacia
 * el borde, la animación de entrada y salida y el alto que sigue al teclado (`visualViewport`).
 *
 * Uso (en la plantilla de un componente):
 *
 * ```html
 * <ng-template mimiSheet [mimiSheetOpen]="open()" mimiSheetSide="bottom"
 *              [mimiSheetTitle]="label()" (mimiSheetClose)="close()">
 *   …el contenido del panel…
 * </ng-template>
 * ```
 *
 * Impórtala siempre con su archivo (`@/components/ui/utils/sheet`): trae el CDK.
 */

/**
 * La hoja inferior de los paneles de los componentes (Select, Dropdown Menu, Context Menu) en el
 * teléfono (08/12/2026, informe del usuario): de borde a borde, pegada abajo, sin borde a los lados
 * ni abajo y con el margen de la zona segura. El alto máximo es el de siempre sin los márgenes.
 * El componente público Sheet no la usa: conserva su margen (`--mimi-sheet-inset`).
 * @internal No forma parte de la API de Mimi.
 */
export const MIMI_SHEET_EDGE_CLASSES =
  '[--mimi-sheet-inset:0px] rounded-b-none border-x-0 border-b-0 pb-[env(safe-area-inset-bottom)]';

/**
 * Una opción de Select en la hoja: 44 px (objetivo táctil) en todos los tamaños, con el relleno y el
 * texto del suyo, a la izquierda. Los ítems de los menús en la hoja (abajo) se ven igual.
 * @internal No forma parte de la API de Mimi.
 */
export const MIMI_SHEET_ITEM_CLASSES =
  'h-11 px-[var(--mimi-list-px,0.5rem)] text-[length:var(--mimi-list-text,0.875rem)] leading-5 text-left';

/**
 * El menú en la hoja: sin su caja (la pone la hoja), con los ítems como las opciones de Select
 * (`MIMI_SHEET_ITEM_CLASSES`), la marca de las casillas y los radios a la derecha (donde Select pone
 * la suya) y, si ningún ítem lleva ícono, sin la columna vacía del ícono.
 * @internal No forma parte de la API de Mimi.
 */
export const MIMI_SHEET_MENU_CLASSES = [
  // El radio de las filas sale de sus 44 px, no del alto de la lista (`mimi-list-shape`).
  '[--mimi-list-h:2.75rem]! w-auto max-w-none rounded-none border-0 bg-transparent px-2 pt-0 pb-2 shadow-none',
  '[&_[role^=menuitem]]:h-11 [&_[role^=menuitem]]:px-[var(--mimi-list-px,0.5rem)] [&_[role^=menuitem]]:text-[length:var(--mimi-list-text,0.875rem)] [&_[role^=menuitem]]:leading-5 [&_[role^=menuitem]]:text-left',
  '[&_[data-slot=menu-mark]]:order-last',
  '[&:not(:has([data-slot=menu-icon]:not(:empty)))_[data-slot=menu-icon]]:hidden',
].join(' ');

/**
 * Señal de que la lista sigue más abajo: una sombra suave en el borde de abajo, que desaparece al
 * llegar al final (la tapa un fondo que se desplaza con el contenido). Con los colores del tema.
 * @internal No forma parte de la API de Mimi.
 */
export const MIMI_SHEET_SCROLL_HINT_CLASSES =
  '[background:linear-gradient(to_top,var(--mimi-sheet-bg,var(--mimi-popover))_40%,transparent)_bottom/100%_1.25rem_no-repeat_local,linear-gradient(to_top,color-mix(in_oklab,var(--mimi-foreground)_16%,transparent),transparent)_bottom/100%_0.75rem_no-repeat_scroll]';

/** Dónde va la hoja. `full` = pantalla completa. */
export type MimiSheetSide = 'bottom' | 'left' | 'right' | 'full';

/** Lo que cierra la hoja sin que el componente lo pida (para saber por qué). */
export type MimiSheetCloseReason = 'escape' | 'backdrop' | 'button' | 'drag';

/** Cuánto hay que arrastrar (fracción del alto o del ancho) o con qué velocidad (px/ms). */
const DRAG_DISTANCE = 0.3;
const DRAG_VELOCITY = 0.5;

let nextId = 0;

/** Fondo: el de Dialog (spec 13). La opacidad la anima el CDK. */
const BACKDROP_CLASSES = [
  'bg-[color:var(--mimi-sheet-overlay,var(--mimi-overlay))]',
  'backdrop-blur-[var(--mimi-sheet-overlay-blur,var(--mimi-overlay-blur))]',
  'duration-[max(1ms,calc(150ms*var(--mimi-motion-scale,1)))]!',
  'motion-reduce:duration-[1ms]!',
];

/** El fondo mientras la hoja sale: transparente y sin recibir toques. */
const BACKDROP_CLOSING = ['opacity-0!', 'pointer-events-none'];

/**
 * Por documento, las hojas abiertas que bloquean el scroll de la página (una dentro de otra cuenta
 * una vez) y los estilos que tenía.
 */
const scrollLocks = new WeakMap<
  Document,
  { count: number; overflow: string; paddingRight: string; gap: string }
>();

/**
 * Bloquea el scroll de la página mientras la hoja está abierta (23/11/2026, error del usuario). La
 * estrategia `block` del CDK deja la barra de scroll a la vista (`overflow-y: scroll`) y la hoja
 * derecha quedaba separada del borde por su ancho. Aquí `html` pasa a `overflow: hidden` (sin
 * barra, sin hueco; la posición de scroll se conserva) y gana un `padding-right` del ancho que
 * tenía la barra, para que el contenido no salte de lado. Ese ancho queda en
 * `--mimi-scrollbar-gap` (en `html`), por si algo fijo de tu página quiere compensarlo también.
 * @internal No forma parte de la API de Mimi.
 */
export class MimiSheetScrollLock implements ScrollStrategy {
  /** Esta hoja ya bloquea (el CDK puede llamar a `disable` y después a `detach`). */
  private active = false;

  constructor(private readonly document: Document) {}

  attach(): void {}

  enable(): void {
    if (this.active) return;
    this.active = true;
    const lock = scrollLocks.get(this.document);
    if (lock) {
      lock.count++;
      return;
    }
    const html = this.document.documentElement;
    const view = this.document.defaultView;
    // Sin maquetación (jsdom: clientWidth 0) no hay barra que medir.
    const gap = view && html.clientWidth > 0 ? Math.max(0, view.innerWidth - html.clientWidth) : 0;
    scrollLocks.set(this.document, {
      count: 1,
      overflow: html.style.overflow,
      paddingRight: html.style.paddingRight,
      gap: html.style.getPropertyValue('--mimi-scrollbar-gap'),
    });
    if (gap > 0) {
      const current = view ? parseFloat(view.getComputedStyle(html).paddingRight) || 0 : 0;
      html.style.paddingRight = `${current + gap}px`;
    }
    html.style.setProperty('--mimi-scrollbar-gap', `${gap}px`);
    html.style.overflow = 'hidden';
  }

  disable(): void {
    if (!this.active) return;
    this.active = false;
    const lock = scrollLocks.get(this.document);
    if (!lock || --lock.count > 0) return;
    scrollLocks.delete(this.document);
    const html = this.document.documentElement;
    html.style.overflow = lock.overflow;
    html.style.paddingRight = lock.paddingRight;
    if (lock.gap) html.style.setProperty('--mimi-scrollbar-gap', lock.gap);
    else html.style.removeProperty('--mimi-scrollbar-gap');
  }

  detach(): void {
    this.disable();
  }
}

/**
 * Pinta una plantilla donde está. Mimi ya no la usa (desde la 0.13.0, `utils/outlet`): queda para
 * quien modificó su copia de Select, Sheet o Sidebar, que la importa, y actualiza este archivo.
 * @internal No forma parte de la API de Mimi.
 */
@Directive({ selector: '[mimiSheetOutlet]' })
export class MimiSheetOutlet {
  readonly template = input.required<TemplateRef<unknown> | null>({ alias: 'mimiSheetOutlet' });
  private readonly viewContainer = inject(ViewContainerRef);
  private readonly render = effect(() => {
    const template = this.template();
    untracked(() => {
      this.viewContainer.clear();
      if (template) this.viewContainer.createEmbeddedView(template);
    });
  });
}

/**
 * Abre la plantilla en una hoja mientras `mimiSheetOpen` sea `true`. Al pasar a `false`, anima la
 * salida y la cierra (el foco vuelve a donde estaba al abrir). Escape, el fondo, la X y el
 * arrastre no la cierran solos: emiten `mimiSheetClose` y el componente decide (pone su `open` en
 * `false`), como hacen los paneles con el CDK.
 */
@Directive({
  selector: 'ng-template[mimiSheet]',
  exportAs: 'mimiSheet',
  providers: [{ provide: MIMI_SHEET_LEVELS, useExisting: MimiSheetOverlay }],
})
export class MimiSheetOverlay implements MimiSheetLevels {
  private readonly dialog = inject(Dialog);
  private readonly document = inject(DOCUMENT);
  private readonly viewContainer = inject(ViewContainerRef);
  private readonly injector = inject(Injector);
  readonly template = inject<TemplateRef<unknown>>(TemplateRef);

  readonly open = input(false, { alias: 'mimiSheetOpen', transform: booleanAttribute });
  readonly side = input<MimiSheetSide>('bottom', { alias: 'mimiSheetSide' });
  /** Título visible de la cabecera (y nombre accesible). Sin él, `mimiSheetLabelledby` o `aria-label`. */
  readonly title = input<string | null | undefined>(null, { alias: 'mimiSheetTitle' });
  /** Cabecera con título y X (por defecto). `false`: sin cabecera (el contenido trae la suya). */
  readonly header = input(true, { alias: 'mimiSheetHeader', transform: booleanAttribute });
  /** La X sin cabecera (Sheet público: el título lo pone el usuario). */
  readonly closeButton = input(true, {
    alias: 'mimiSheetCloseButton',
    transform: booleanAttribute,
  });
  /** «Atrás» en la cabecera (un submenú dentro de la hoja). */
  readonly back = input(false, { alias: 'mimiSheetBack', transform: booleanAttribute });
  readonly labelledby = input<string | null | undefined>(null, { alias: 'mimiSheetLabelledby' });
  readonly describedby = input<string | null | undefined>(null, { alias: 'mimiSheetDescribedby' });
  readonly ariaLabel = input<string | null | undefined>(null, { alias: 'mimiSheetAriaLabel' });
  /** Clases de la hoja, mezcladas con `cn()`. */
  readonly sheetClass = input('', { alias: 'mimiSheetClass' });
  /** `data-size` de la hoja (el tamaño del componente: la hoja va fuera de su anfitrión). */
  readonly size = input<string | null | undefined>(null, { alias: 'mimiSheetSize' });
  /** Se puede cerrar con Escape, el fondo, la X y el arrastre (por defecto). */
  readonly dismissable = input(true, {
    alias: 'mimiSheetDismissable',
    transform: booleanAttribute,
  });

  /** El usuario pidió cerrar (Escape, fondo, X o arrastre). */
  readonly closeRequest = output<MimiSheetCloseReason>({ alias: 'mimiSheetClose' });
  /** Pulsó «Atrás». */
  readonly backRequest = output<void>({ alias: 'mimiSheetBackClick' });
  /** La hoja se montó (el contenido ya está en el DOM). */
  readonly attached = output<void>({ alias: 'mimiSheetAttach' });
  /** La hoja se desmontó (después de la animación de salida, o si la cerró el CDK). */
  readonly detached = output<void>({ alias: 'mimiSheetDetach' });

  /** id del título de la cabecera (aria-labelledby). */
  readonly titleId = `mimi-sheet-heading-${nextId++}`;
  /** Abierta o cerrándose (para la animación). */
  readonly state = signal<'open' | 'closed'>('closed');

  private ref: DialogRef<unknown, MimiSheetFrame> | null = null;
  /** Cuenta los cierres: si se vuelve a abrir durante la salida, no se desmonta. */
  private closing = 0;

  /** El contenedor del CDK (el elemento con `role="dialog"`) mientras está montada. */
  private readonly container = signal<HTMLElement | null>(null);

  /** Niveles abiertos dentro de la hoja (submenús), el de arriba al final. */
  readonly levels = signal<readonly MimiSheetLevel[]>([]);
  /** El nivel de arriba, o null en el de la hoja. */
  readonly level = computed(() => this.levels().at(-1) ?? null);
  /** Título de la cabecera: el del nivel o el de la hoja. */
  readonly headerTitle = computed(() => this.level()?.title ?? this.title() ?? '');
  /** Lo que anuncia la región `aria-live` al cambiar de nivel (vacío hasta el primer cambio). */
  readonly announcement = signal('');

  push(level: MimiSheetLevel): void {
    if (this.levels().includes(level)) return;
    this.levels.update((levels) => [...levels, level]);
    this.announcement.set(level.title);
  }

  remove(level: MimiSheetLevel): void {
    const index = this.levels().indexOf(level);
    if (index < 0) return;
    this.levels.update((levels) => levels.slice(0, index));
    this.announcement.set(this.headerTitle());
  }

  private readonly sync = effect(() => {
    const open = this.open();
    untracked(() => (open ? this.show() : this.hide()));
  });

  /**
   * El nombre y la descripción pueden llegar después de abrir (un `mimiSheetDescription` dentro
   * del contenido, que se crea al abrir): el CDK solo los lee al crear el diálogo.
   */
  private readonly syncAria = effect(() => {
    const container = this.container();
    if (!container) return;
    const labelledby = this.labelledbyId();
    const describedby = this.describedby() || null;
    for (const [name, value] of [
      ['aria-labelledby', labelledby],
      ['aria-describedby', describedby],
    ] as const) {
      if (value) container.setAttribute(name, value);
      else container.removeAttribute(name);
    }
  });

  constructor() {
    inject(DestroyRef).onDestroy(() => {
      this.closing++;
      // Primero se olvida: al cerrarse no emite por salidas ya destruidas (NG0953).
      const ref = this.ref;
      this.ref = null;
      ref?.close();
    });
  }

  /** El nombre accesible del diálogo (y del cuerpo, si se desplaza con el teclado). */
  labelledbyId(): string | null {
    if (this.header() && this.headerTitle()) return this.titleId;
    return this.labelledby() || null;
  }

  /** La pide el marco (Escape, fondo, X, arrastre). */
  requestClose(reason: MimiSheetCloseReason): void {
    if (!this.dismissable() && reason !== 'button') return;
    this.closeRequest.emit(reason);
  }

  /** La pide el marco («Atrás»): sale del nivel de arriba o, sin niveles, avisa al componente. */
  requestBack(): void {
    const level = this.level();
    if (level) level.back();
    else this.backRequest.emit();
  }

  private show(): void {
    this.closing++;
    this.state.set('open');
    if (this.ref) {
      // Reabierta durante la salida: el fondo vuelve a verse y a recibir toques.
      this.ref.overlayRef.backdropElement?.classList.remove(...BACKDROP_CLOSING);
      return;
    }
    const side = this.side();
    const position = createGlobalPositionStrategy(this.injector);
    if (side === 'bottom') position.bottom('0').centerHorizontally();
    else if (side === 'left') position.left('0').top('0');
    else if (side === 'right') position.right('0').top('0');
    else position.left('0').top('0');
    const ref = this.dialog.open<unknown, unknown, MimiSheetFrame>(MimiSheetFrame, {
      viewContainerRef: this.viewContainer,
      injector: this.injector,
      providers: [{ provide: MimiSheetOverlay, useValue: this }],
      positionStrategy: position,
      scrollStrategy: new MimiSheetScrollLock(this.document),
      width: side === 'bottom' || side === 'full' ? '100%' : undefined,
      height: side === 'bottom' ? undefined : '100%',
      maxWidth: '100vw',
      maxHeight: '100%',
      hasBackdrop: true,
      backdropClass: BACKDROP_CLASSES,
      panelClass: ['mimi-sheet-pane', '[&>.cdk-dialog-container]:outline-none'],
      disableClose: true,
      role: 'dialog',
      ariaModal: true,
      ariaLabelledBy: this.labelledbyId(),
      ariaDescribedBy: this.describedby() || null,
      ariaLabel: this.labelledbyId() ? null : this.ariaLabel() || this.title() || null,
      // El marco enfoca lo que toca (el `autofocus` o lo primero del contenido): no la X.
      autoFocus: 'dialog',
      restoreFocus: true,
      closeOnNavigation: true,
    });
    this.ref = ref;
    ref.keydownEvents.subscribe((event) => {
      if (event.key !== 'Escape' || event.altKey || event.ctrlKey || event.metaKey) return;
      event.preventDefault();
      this.requestClose('escape');
    });
    ref.backdropClick.subscribe(() => this.requestClose('backdrop'));
    this.container.set(
      ref.overlayRef.overlayElement.querySelector<HTMLElement>('.cdk-dialog-container'),
    );
    ref.closed.subscribe(() => {
      if (this.ref !== ref) return;
      this.ref = null;
      this.container.set(null);
      this.levels.set([]);
      this.announcement.set('');
      this.state.set('closed');
      this.detached.emit();
    });
    afterNextRender({ write: () => this.attached.emit() }, { injector: this.injector });
  }

  private hide(): void {
    const ref = this.ref;
    if (!ref || this.state() === 'closed') return;
    this.state.set('closed');
    // El fondo se desvanece pero sigue montado: si se reabre durante la salida, vuelve
    // (`detachBackdrop()` no tiene vuelta atrás con el mismo diálogo). Se va con `ref.close()`.
    ref.overlayRef.backdropElement?.classList.add(...BACKDROP_CLOSING);
    const closing = ++this.closing;
    afterNextRender(
      {
        read: () => {
          const frame = ref.componentRef?.location.nativeElement as HTMLElement | undefined;
          const animations = frame?.getAnimations?.() ?? [];
          void Promise.allSettled(animations.map((a) => a.finished)).then(() => {
            if (closing === this.closing && this.ref === ref) ref.close();
          });
        },
      },
      { injector: this.injector },
    );
  }
}

/** Lo que se puede enfocar con Tab (sin medir: jsdom no tiene maquetación). */
const FOCUSABLE =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * La X y «Atrás» de la cabecera: 30px, como Dialog y el diseño; en el teléfono (menos de 640px,
 * el corte de la hoja), 40px, para el dedo (22/11/2026, pedido del usuario). El ícono no cambia.
 * Redonda en «Mimi» (`--mimi-round`, 0.11.1). Con el dedo se toca en 44 px (`mimi-touch`).
 */
const ICON_BUTTON_CLASSES = cn(
  'relative mimi-touch inline-flex size-[30px] max-sm:size-10 shrink-0 cursor-pointer items-center justify-center rounded-[var(--mimi-round,var(--mimi-radius-sm))] bg-transparent text-muted-foreground',
  'mimi-transition hover:bg-accent hover:text-foreground active:scale-(--mimi-press-scale-sm)',
  buttonFocusStyles,
);

/**
 * El marco de la hoja: asa, cabecera y el contenido. Lo crea `MimiSheetOverlay` dentro del
 * diálogo del CDK.
 * @internal No forma parte de la API de Mimi.
 */
@Component({
  selector: 'mimi-sheet-frame',
  imports: [MimiOutlet],
  template: `
    @if (side() === 'bottom') {
      <div
        data-slot="handle"
        aria-hidden="true"
        class="flex h-5 shrink-0 cursor-grab touch-none items-center justify-center"
        (pointerdown)="onDragStart($event)"
      >
        <span
          class="h-1 w-10 rounded-[var(--mimi-radius-full,9999px)] bg-[color:var(--mimi-sheet-handle,var(--mimi-muted-foreground))]"
        ></span>
      </div>
    }
    @if (host.header()) {
      <div
        data-slot="header"
        [class]="headerClasses()"
        (pointerdown)="side() === 'full' ? null : onDragStart($event)"
      >
        @if (host.back() || host.level()) {
          <button
            type="button"
            data-slot="back"
            [class]="iconButtonClasses"
            [attr.aria-label]="text.back"
            (click)="host.requestBack()"
          >
            <svg
              aria-hidden="true"
              class="size-[17px]"
              viewBox="0 0 24 24"
              [attr.fill]="'none'"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <!-- Lucide chevron-left (ISC) -->
              <path d="m15 18-6-6 6-6" />
            </svg>
          </button>
        }
        @if (host.headerTitle()) {
          <h2
            data-slot="title"
            class="line-clamp-2 min-w-0 flex-1 font-[family-name:var(--mimi-font-heading,revert-layer)] text-base leading-tight font-[weight:var(--mimi-heading-weight,700)]"
            [id]="host.titleId"
          >
            {{ host.headerTitle() }}
          </h2>
        } @else {
          <span class="flex-1"></span>
        }
        <button
          type="button"
          data-slot="close"
          [class]="iconButtonClasses"
          [attr.aria-label]="text.close"
          (click)="host.requestClose('button')"
        >
          <svg
            aria-hidden="true"
            class="size-[17px]"
            viewBox="0 0 24 24"
            [attr.fill]="'none'"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <!-- Lucide x (ISC) -->
            <path d="M18 6 6 18" />
            <path d="m6 6 12 12" />
          </svg>
        </button>
      </div>
    } @else if (host.closeButton()) {
      <button
        type="button"
        data-slot="close"
        [class]="floatingCloseClasses"
        [attr.aria-label]="text.close"
        (click)="host.requestClose('button')"
      >
        <svg
          aria-hidden="true"
          class="size-[17px]"
          viewBox="0 0 24 24"
          [attr.fill]="'none'"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <!-- Lucide x (ISC) -->
          <path d="M18 6 6 18" />
          <path d="m6 6 12 12" />
        </svg>
      </button>
    }
    <!-- Con solo texto que no cabe, una parada de Tab: así se desplaza con el teclado. -->
    <div
      #body
      data-slot="body"
      [class]="bodyClasses"
      [attr.role]="scrollStop() ? 'region' : null"
      [attr.tabindex]="scrollStop() ? 0 : null"
      [attr.aria-labelledby]="(scrollStop() && host.labelledbyId()) || null"
      [attr.aria-label]="
        (scrollStop() && !host.labelledbyId() && (host.ariaLabel() || host.title())) || null
      "
    >
      <ng-container [mimiOutlet]="host.template" />
    </div>
    <!-- El cambio de nivel (entrar en un submenú o volver), para los lectores de pantalla. -->
    <span data-slot="announce" class="sr-only" aria-live="polite">{{ host.announcement() }}</span>
  `,
  styles: `
    @keyframes mimi-sheet-in-bottom {
      from {
        translate: 0 calc(100% + 16px);
      }
    }
    @keyframes mimi-sheet-out-bottom {
      to {
        translate: 0 calc(100% + 16px);
      }
    }
    @keyframes mimi-sheet-in-left {
      from {
        translate: calc(-100% - 16px) 0;
      }
    }
    @keyframes mimi-sheet-out-left {
      to {
        translate: calc(-100% - 16px) 0;
      }
    }
    @keyframes mimi-sheet-in-right {
      from {
        translate: calc(100% + 16px) 0;
      }
    }
    @keyframes mimi-sheet-out-right {
      to {
        translate: calc(100% + 16px) 0;
      }
    }
    @keyframes mimi-sheet-in-full {
      from {
        opacity: 0;
        translate: 0 24px;
      }
    }
    @keyframes mimi-sheet-out-full {
      to {
        opacity: 0;
        translate: 0 24px;
      }
    }
    :host([data-state='open']) {
      animation: mimi-sheet-in-bottom var(--mimi-sheet-enter, 0.42s cubic-bezier(0.32, 0.72, 0, 1));
    }
    :host([data-state='open'][data-side='left']) {
      animation-name: mimi-sheet-in-left;
    }
    :host([data-state='open'][data-side='right']) {
      animation-name: mimi-sheet-in-right;
    }
    :host([data-state='open'][data-side='full']) {
      animation-name: mimi-sheet-in-full;
      animation-duration: calc(0.2s * var(--mimi-motion-scale, 1));
    }
    :host([data-state='closed']) {
      animation: mimi-sheet-out-bottom calc(0.28s * var(--mimi-motion-scale, 1))
        cubic-bezier(0.32, 0.72, 0, 1) forwards;
    }
    :host([data-state='closed'][data-side='left']) {
      animation-name: mimi-sheet-out-left;
    }
    :host([data-state='closed'][data-side='right']) {
      animation-name: mimi-sheet-out-right;
    }
    :host([data-state='closed'][data-side='full']) {
      animation-name: mimi-sheet-out-full;
      animation-duration: calc(0.15s * var(--mimi-motion-scale, 1));
    }
    /* Con el ratón, Safari seleccionaba el texto al pasar, y arrastrar algo elegido cancela el gesto. */
    :host([data-dragging]) {
      animation: none;
      -webkit-user-select: none;
      user-select: none;
    }
    @media (prefers-reduced-motion: reduce) {
      :host {
        animation: none !important;
      }
    }
  `,
  host: {
    'data-mimi-sheet': '',
    '[class]': 'classes()',
    '[attr.data-side]': 'side()',
    '[attr.data-state]': 'host.state()',
    '[attr.data-size]': 'host.size() || null',
    '[attr.inert]': 'host.state() === "closed" ? "" : null',
    '[style.--mimi-sheet-visible]': 'visible()',
    '[style.--mimi-sheet-keyboard]': 'keyboard()',
    '[style.--mimi-sheet-offset]': 'offset()',
    '[style.translate]': 'dragOffset()',
    '[attr.data-dragging]': 'dragging() ? "" : null',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MimiSheetFrame {
  protected readonly host = inject(MimiSheetOverlay);
  protected readonly text = inject(MIMI_OVERLAY_TEXT);
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly document = inject(DOCUMENT);
  private readonly checker = inject(InteractivityChecker);
  private readonly injector = inject(Injector);

  private readonly body = viewChild.required<ElementRef<HTMLElement>>('body');
  protected readonly bodyClasses = cn(
    'flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain',
    scrollStopStyles,
  );
  protected readonly scrollStop = injectScrollStop(() => this.body().nativeElement, {
    axis: 'y',
    whenEmpty: true,
  });

  protected readonly side = computed(() => this.host.side());
  protected readonly iconButtonClasses = ICON_BUTTON_CLASSES;
  protected readonly floatingCloseClasses = cn(ICON_BUTTON_CLASSES, 'absolute top-3 right-3 z-10');

  /** Alto visible (el teclado lo achica), lo que tapa el teclado y el desplazamiento de arriba. */
  protected readonly visible = signal<string | null>(null);
  protected readonly keyboard = signal<string | null>(null);
  protected readonly offset = signal<string | null>(null);
  protected readonly dragOffset = signal<string | null>(null);
  protected readonly dragging = signal(false);

  protected readonly headerClasses = computed(() =>
    cn(
      'flex shrink-0 items-center gap-2 px-4 pb-2',
      this.side() === 'bottom' ? 'pt-0' : 'pt-3',
      this.side() !== 'full' && 'touch-none',
    ),
  );

  protected readonly classes = computed(() => {
    const side = this.side();
    return cn(
      'relative flex flex-col overflow-hidden font-sans text-popover-foreground',
      // El diálogo recibe el foco si dentro no hay nada que enfocar: el anillo va por dentro (la
      // hoja puede ir de borde a borde).
      '[.cdk-dialog-container:focus-visible_&]:outline-[length:calc(var(--mimi-focus-ring-width,3px)_-_1px)] [.cdk-dialog-container:focus-visible_&]:-outline-offset-2 [.cdk-dialog-container:focus-visible_&]:outline-ring',
      'bg-[color:var(--mimi-sheet-bg,var(--mimi-popover))]',
      side !== 'full' && [
        // Abajo, en paralelo con sus opciones de 44 px (0.11.1); a los lados, el de una tarjeta.
        side === 'bottom'
          ? 'rounded-[var(--mimi-sheet-radius,var(--mimi-sheet-bottom-radius,var(--mimi-radius-card)))]'
          : 'rounded-[var(--mimi-sheet-radius,var(--mimi-radius-card))]',
        'border-[length:var(--mimi-border-width,1px)] border-[color:var(--mimi-sheet-border,var(--mimi-rim,var(--mimi-border)))]',
        'shadow-[shadow:var(--mimi-sheet-shadow,var(--mimi-float-shadow,var(--mimi-shadow-popover)))]',
      ],
      side === 'bottom' && [
        'mx-[var(--mimi-sheet-inset,8px)] mb-[calc(var(--mimi-sheet-inset,8px)_+_var(--mimi-sheet-keyboard,0px))]',
        'max-h-[calc(min(var(--mimi-sheet-max-h,85dvh),var(--mimi-sheet-visible,100dvh))_-_var(--mimi-sheet-inset,8px)_*_2)]',
      ],
      (side === 'left' || side === 'right') && [
        'my-[var(--mimi-sheet-inset,8px)] h-[calc(var(--mimi-sheet-visible,100dvh)_-_var(--mimi-sheet-inset,8px)_*_2)]',
        'w-[min(var(--mimi-sheet-w,24rem),calc(100vw_-_var(--mimi-sheet-inset,8px)_*_2))]',
        'data-[size=sm]:w-[min(var(--mimi-sheet-w,20rem),calc(100vw_-_var(--mimi-sheet-inset,8px)_*_2))]',
        'data-[size=lg]:w-[min(var(--mimi-sheet-w,32rem),calc(100vw_-_var(--mimi-sheet-inset,8px)_*_2))]',
        side === 'left' ? 'ml-[var(--mimi-sheet-inset,8px)]' : 'mr-[var(--mimi-sheet-inset,8px)]',
      ],
      side === 'full' &&
        'mt-[var(--mimi-sheet-offset,0px)] h-[var(--mimi-sheet-visible,100dvh)] w-screen',
      this.host.sheetClass(),
    );
  });

  constructor() {
    this.followViewport();
    // Dos pasadas: el contenido (la salida) se pinta en la primera y el CDK enfoca su contenedor
    // al final de ella; en la segunda el foco pasa al contenido.
    afterNextRender(
      {
        write: () =>
          afterNextRender({ write: () => this.focusContent() }, { injector: this.injector }),
      },
      { injector: this.injector },
    );
  }

  /**
   * El foco va al `autofocus` del contenido o a lo primero que se pueda enfocar en él (no a la X:
   * en un menú o una lista, lo primero es la lista). Si no hay nada, queda en el diálogo.
   */
  private focusContent(): void {
    const body = this.element.querySelector<HTMLElement>('[data-slot="body"]');
    if (!body || body.contains(this.document.activeElement)) return;
    const preferred = body.querySelector<HTMLElement>('[autofocus]');
    const first =
      preferred ??
      Array.from(body.querySelectorAll<HTMLElement>(FOCUSABLE)).find(
        (element) => !element.closest('[inert]') && this.checker.isTabbable(element),
      ) ??
      body.querySelector<HTMLElement>(FOCUSABLE);
    first?.focus();
  }

  /**
   * El alto de la hoja sigue a la parte visible de la pantalla: con el teclado del móvil abierto,
   * `visualViewport` se achica y la hoja sube por encima del teclado.
   */
  private followViewport(): void {
    const view = this.document.defaultView;
    const viewport = view?.visualViewport;
    if (!view || !viewport) return;
    const update = () => {
      const covered = Math.max(0, view.innerHeight - viewport.height - viewport.offsetTop);
      this.visible.set(`${Math.round(viewport.height)}px`);
      this.keyboard.set(`${Math.round(covered)}px`);
      this.offset.set(`${Math.round(viewport.offsetTop)}px`);
    };
    update();
    viewport.addEventListener('resize', update);
    viewport.addEventListener('scroll', update);
    inject(DestroyRef).onDestroy(() => {
      viewport.removeEventListener('resize', update);
      viewport.removeEventListener('scroll', update);
    });
  }

  /**
   * Arrastrar hacia el borde desde el asa o la cabecera: la hoja sigue al dedo y, al soltar,
   * se cierra si pasó el 30 % o fue rápido; si no, vuelve.
   */
  protected onDragStart(event: PointerEvent): void {
    const side = this.side();
    if (side === 'full' || !event.isPrimary || event.button !== 0) return;
    if ((event.target as Element | null)?.closest('button, a, input, [role="button"]')) return;
    const start = side === 'bottom' ? event.clientY : event.clientX;
    const startTime = event.timeStamp;
    const size = side === 'bottom' ? this.element.offsetHeight : this.element.offsetWidth;
    const sign = side === 'left' ? -1 : 1;
    let distance = 0;
    const target = event.currentTarget as HTMLElement;
    target.setPointerCapture?.(event.pointerId);
    this.dragging.set(true);
    const move = (e: PointerEvent) => {
      if (e.pointerId !== event.pointerId) return;
      const now = side === 'bottom' ? e.clientY : e.clientX;
      distance = Math.max(0, (now - start) * sign);
      const shift = `${distance * sign}px`;
      this.dragOffset.set(side === 'bottom' ? `0 ${shift}` : `${shift} 0`);
    };
    const end = (e: PointerEvent) => {
      if (e.pointerId !== event.pointerId) return;
      target.removeEventListener('pointermove', move);
      target.removeEventListener('pointerup', end);
      target.removeEventListener('pointercancel', end);
      this.dragging.set(false);
      const elapsed = Math.max(1, e.timeStamp - startTime);
      const close =
        e.type === 'pointerup' &&
        distance > 0 &&
        (distance > size * DRAG_DISTANCE || distance / elapsed > DRAG_VELOCITY);
      // Con `dismissable` en false no se cierra: vuelve a su sitio (revisor M2).
      if (close && this.host.dismissable()) {
        this.host.requestClose('drag');
      } else {
        this.dragOffset.set(null);
      }
    };
    target.addEventListener('pointermove', move);
    target.addEventListener('pointerup', end);
    target.addEventListener('pointercancel', end);
  }
}
