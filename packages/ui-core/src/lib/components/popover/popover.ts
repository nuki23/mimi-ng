import { CdkConnectedOverlay, type ConnectedOverlayPositionChange } from '@angular/cdk/overlay';
import { InteractivityChecker } from '@angular/cdk/a11y';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  Directive,
  ElementRef,
  Injector,
  TemplateRef,
  afterNextRender,
  booleanAttribute,
  computed,
  contentChild,
  effect,
  inject,
  input,
  isDevMode,
  model,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { cn } from '@/components/ui/utils/cn';
import { MimiOutlet } from '@/components/ui/utils/outlet';
import { buttonFocusOutsideStyles } from '@/components/ui/utils/control-styles';
import { MimiSized } from '@/components/ui/utils/size';
import {
  MIMI_OVERLAY_ANIMATION,
  MIMI_OVERLAY_FIT_CLASSES,
  MIMI_VIEWPORT_MARGIN,
  MimiOverlayFollow,
  type MimiOverlayAlign,
  type MimiOverlaySide,
  mimiArrowOffset,
  mimiConnectedPositions,
  mimiPlacedSide,
} from '@/components/ui/utils/overlay';
import type {
  MimiOverlayPresentation,
  MimiResolvedPresentation,
} from '@/components/ui/utils/overlay-config';
import { MimiPresence } from '@/components/ui/utils/presence';
import { MimiSheetOverlay } from '@/components/ui/utils/sheet';

/**
 * En la hoja, el panel del popover no lleva su caja (borde, sombra, ancho): la pone la hoja. Lo
 * demás de la clase (relleno, columnas) se conserva; dos columnas pasan a una.
 */
const SHEET_BODY_RESET =
  'w-auto max-w-none flex-col rounded-none border-0 bg-transparent shadow-none';

/*
 * Popover: panel de 300px, padding 16px,
 * gap 12px, a 12px del trigger, con flecha de 10px. Tokens de la spec 13 (MimiPopoverTokens), con
 * la cascada de la 6.2: --mimi-popover-* → token global → valor del diseño.
 *
 * Por dentro usa @angular/cdk/overlay (decisión 4.3): CdkConnectedOverlay posiciona el panel como
 * popover nativo (top layer) insertado junto al trigger ('inline'), con flip si no cabe. Nada del
 * CDK sale en la API pública. Los estilos del overlay vienen de @angular/cdk/overlay-prebuilt.css,
 * que la CLI agrega al CSS global (spec 4.3). Posición, flecha y animación: utils/overlay.ts.
 */

export type MimiPopoverSide = MimiOverlaySide;
export type MimiPopoverAlign = MimiOverlayAlign;

/** Distancia entre el trigger y el panel (diseño: margin-top 12px). */
const OFFSET = 12;

let nextId = 0;

/**
 * Contenedor del popover: un trigger (`[mimiPopoverTrigger]`) y el contenido en un
 * `<ng-template mimiPopoverContent>`. No dibuja nada propio (`display: contents`): su `class` y
 * su `aria-label` van al panel.
 */
@Component({
  selector: 'mimi-popover',
  hostDirectives: [{ directive: MimiSized, inputs: ['size'] }],
  imports: [CdkConnectedOverlay, MimiOverlayFollow, MimiSheetOverlay, MimiOutlet],
  template: `
    <ng-content />
    <!-- En el teléfono: la hoja común, con el mismo contenido. -->
    <ng-template
      mimiSheet
      [mimiSheetOpen]="presence.inSheet()"
      [mimiSheetSide]="presence.mode() === 'fullscreen' ? 'full' : 'bottom'"
      [mimiSheetTitle]="sheetTitle() || ariaLabel() || null"
      [mimiSheetLabelledby]="titleId()"
      [mimiSheetDescribedby]="descriptionId()"
      [mimiSheetSize]="sized.effective()"
      (mimiSheetClose)="close()"
      (mimiSheetDetach)="close()"
    >
      <div data-mimi-popover-sheet-body [id]="panelId" [class]="sheetBodyClasses()">
        @if (content(); as content) {
          <ng-container [mimiOutlet]="content.templateRef" />
        }
      </div>
    </ng-template>
    <ng-template
      cdkConnectedOverlay
      mimiOverlayFollow
      [mimiOverlayReturnFocus]="trigger()?.element"
      (mimiOverlayOutOfView)="close()"
      [cdkConnectedOverlayOrigin]="originElement()!"
      [cdkConnectedOverlayOpen]="presence.rendered()"
      [cdkConnectedOverlayPositions]="positions()"
      [cdkConnectedOverlayViewportMargin]="viewportMargin"
      [cdkConnectedOverlayDisableClose]="true"
      cdkConnectedOverlayUsePopover="inline"
      cdkConnectedOverlayTransformOriginOn="[data-mimi-overlay-panel]"
      (attach)="focusPanel()"
      (detach)="presence.detached()"
      (overlayKeydown)="onKeydown($event)"
      (overlayOutsideClick)="close()"
      (positionChange)="onPositionChange($event)"
    >
      <div
        #panel
        data-mimi-overlay-panel
        data-mimi-spring
        role="dialog"
        tabindex="-1"
        [id]="panelId"
        [class]="panelClasses()"
        [attr.aria-label]="ariaLabel() || null"
        [attr.aria-labelledby]="ariaLabel() ? null : titleId()"
        [attr.aria-describedby]="descriptionId()"
        [attr.data-state]="presence.state()"
        [attr.data-side]="placedSide()"
        [attr.data-align]="align()"
        [attr.data-size]="sized.effective()"
        [attr.inert]="presence.state() === 'closed' ? '' : null"
        [style.--mimi-popover-arrow-offset]="arrowOffset()"
        (focusout)="onFocusOut($event)"
      >
        @if (arrow()) {
          <span aria-hidden="true" [attr.data-side]="placedSide()" [class]="arrowClasses"></span>
        }
        @if (content(); as content) {
          <ng-container [mimiOutlet]="content.templateRef" />
        }
      </div>
    </ng-template>
  `,
  styles: MIMI_OVERLAY_ANIMATION,
  host: {
    style: 'display: contents',
    // El class y el aria-label son del panel: en el host no tendrían efecto o se heredarían.
    '[attr.class]': 'null',
    '[attr.aria-label]': 'null',
    '[attr.data-state]': 'open() ? "open" : "closed"',
    '[attr.data-presentation]': 'open() ? presence.mode() : null',
    '[attr.data-side]': 'side()',
    '[attr.data-align]': 'align()',
    // `align` es un atributo HTML antiguo: el navegador lo convierte en text-align (se heredaría).
    '[attr.align]': 'null',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MimiPopover {
  private readonly injector = inject(Injector);
  private readonly checker = inject(InteractivityChecker);

  /** Abierto o cerrado. Admite `[(open)]`. */
  readonly open = model(false);
  /**
   * El trigger no abre el panel (el control de dentro está en solo lectura): sigue
   * enfocable, y un `open` puesto desde fuera sigue funcionando.
   */
  readonly blocked = input(false, { transform: booleanAttribute });
  /** Lado preferido. Si no cabe, pasa al lado opuesto. */
  readonly side = input<MimiPopoverSide>('bottom');
  /** Alineación con el trigger. */
  readonly align = input<MimiPopoverAlign>('center');
  /** Flecha hacia el trigger (decorativa). */
  readonly arrow = input(true, { transform: booleanAttribute });
  /** Nombre accesible del panel (`aria-label`). Si hay `mimiPopoverTitle`, no hace falta. */
  readonly ariaLabel = input<string>(undefined, { alias: 'aria-label' });
  /** Clases del panel, mezcladas con `cn()` (gana la del usuario). */
  readonly userClass = input('', { alias: 'class' });
  /**
   * Cómo se abre. `auto` (por defecto): popover, salvo que el componente que lo usa pida
   * otra cosa en el teléfono (`mobilePresentation`). `sheet` o `fullscreen` lo piden siempre.
   */
  readonly presentation = input<MimiOverlayPresentation>('auto');
  /**
   * Lo que da `auto` por debajo del punto de corte. Popover solo es `popover`; Date Picker y
   * Color Picker piden `sheet`, y Date Range, `fullscreen`.
   */
  readonly mobilePresentation = input<MimiResolvedPresentation>('popover');
  /** Título visible de la hoja. Sin él, el `aria-label`. */
  readonly sheetTitle = input<string>();

  protected readonly presence = new MimiPresence(this.open);
  /**
   * Cómo se abrió la última vez (`popover`, `sheet` o `fullscreen`). Lo leen Date Picker y Date
   * Range para estirar el calendario en la hoja.
   */
  readonly presentationMode = this.presence.mode.asReadonly();

  protected readonly trigger = contentChild(MimiPopoverTrigger);
  protected readonly content = contentChild(MimiPopoverContent);
  private readonly panel = viewChild<ElementRef<HTMLElement>>('panel');

  /** id del panel (aria-controls del trigger). */
  readonly panelId = `mimi-popover-${nextId++}`;
  /** Registrados por `mimiPopoverTitle` y `mimiPopoverDescription`. */
  readonly titleId = signal<string | null>(null);
  readonly descriptionId = signal<string | null>(null);

  protected readonly placedSide = signal<MimiPopoverSide>('bottom');
  protected readonly arrowOffset = signal<string | null>(null);
  protected readonly viewportMargin = MIMI_VIEWPORT_MARGIN;

  /** El panel va en un overlay, fuera del anfitrión: lleva su propio `data-size`. */
  protected readonly sized = inject(MimiSized);
  protected readonly originElement = computed(() => this.trigger()?.element ?? null);

  /** Lado y alineación pedidos, el lado opuesto y, por último, los otros dos lados. */
  protected readonly positions = computed(() =>
    mimiConnectedPositions(this.side(), this.align(), OFFSET),
  );

  protected readonly panelClasses = computed(() =>
    cn(
      'relative flex w-[var(--mimi-popover-w,300px)] max-w-[calc(100vw_-_16px)] flex-col gap-3',
      // El panel recibe el foco si dentro no hay nada que enfocar: con el teclado, se ve.
      buttonFocusOutsideStyles,
      'rounded-[var(--mimi-popover-radius,var(--mimi-radius-table,var(--mimi-radius)))] border-[length:var(--mimi-border-width,1px)] border-[color:var(--mimi-popover-border,var(--mimi-rim,var(--mimi-border)))]',
      'bg-[color:var(--mimi-popover-bg,var(--mimi-popover))] text-popover-foreground',
      'p-[var(--mimi-popover-padding,16px)] shadow-[shadow:var(--mimi-popover-shadow,var(--mimi-float-shadow,var(--mimi-shadow-popover)))]',
      MIMI_OVERLAY_FIT_CLASSES,
      this.userClass(),
    ),
  );

  /** El contenido dentro de la hoja: el relleno y la separación del panel, sin su caja. */
  protected readonly sheetBodyClasses = computed(() =>
    cn(
      'flex flex-col gap-3 p-[var(--mimi-popover-padding,16px)] pt-0 outline-none',
      this.userClass(),
      SHEET_BODY_RESET,
    ),
  );

  protected readonly arrowClasses = cn(
    // El panel que se desplaza por dentro recorta lo que sobresale: sin flecha.
    '[[data-full]>&]:hidden',
    'pointer-events-none absolute size-[var(--mimi-popover-arrow,10px)] rounded-tl-[2px] border-t-[length:var(--mimi-border-width,1px)] border-l-[length:var(--mimi-border-width,1px)]',
    'border-[color:var(--mimi-popover-border,var(--mimi-rim,var(--mimi-border)))] bg-[color:var(--mimi-popover-bg,var(--mimi-popover))]',
    'data-[side=bottom]:top-[calc(var(--mimi-popover-arrow,10px)/-2_-_1px)] data-[side=bottom]:left-[var(--mimi-popover-arrow-offset,50%)] data-[side=bottom]:-translate-x-1/2 data-[side=bottom]:rotate-45',
    'data-[side=top]:bottom-[calc(var(--mimi-popover-arrow,10px)/-2_-_1px)] data-[side=top]:left-[var(--mimi-popover-arrow-offset,50%)] data-[side=top]:-translate-x-1/2 data-[side=top]:rotate-[225deg]',
    'data-[side=right]:left-[calc(var(--mimi-popover-arrow,10px)/-2_-_1px)] data-[side=right]:top-[var(--mimi-popover-arrow-offset,50%)] data-[side=right]:-translate-y-1/2 data-[side=right]:-rotate-45',
    'data-[side=left]:right-[calc(var(--mimi-popover-arrow,10px)/-2_-_1px)] data-[side=left]:top-[var(--mimi-popover-arrow-offset,50%)] data-[side=left]:-translate-y-1/2 data-[side=left]:rotate-[135deg]',
  );

  private warnedLabel = false;

  private readonly syncOpen = effect(() => {
    const open = this.open();
    untracked(() => (open ? this.show() : this.hide()));
  });

  /** Abre o cierra (lo usa el trigger). */
  toggle(): void {
    if (this.blocked()) return;
    this.open.update((open) => !open);
  }

  /** Cierra. El foco vuelve al trigger si estaba dentro del panel o en ningún lado. */
  close(): void {
    this.open.set(false);
  }

  /** Si el próximo cierre devuelve el foco al trigger. */
  private refocus = true;

  /**
   * @internal El foco salió del panel y del trigger (Tab): se cierra, como Select y Combobox, para
   * no tapar el control que lo recibe. No cuenta el que pasa a otro panel abierto encima (un Dialog
   * que se abre desde aquí), ni el que se pierde (`relatedTarget` vacío: cambiar de ventana).
   */
  onFocusOut(event: FocusEvent): void {
    const next = event.relatedTarget;
    const trigger = this.trigger()?.element;
    if (!(next instanceof Element) || !this.open() || this.presence.inSheet()) return;
    if (trigger?.contains(next) || this.panel()?.nativeElement.contains(next)) return;
    const pane = next.closest('.cdk-overlay-pane');
    if (pane && !pane.contains(trigger ?? null)) return;
    this.refocus = false;
    this.close();
  }

  private show(): void {
    this.placedSide.set(this.side());
    // Reabierto durante la salida, el panel sigue montado y no habrá (attach). La hoja, con su foco,
    // la lleva `mimiSheet`.
    if (this.presence.enter(this.presentation(), this.mobilePresentation()) === 'mounted') {
      this.focusPanel();
    }
  }

  private hide(): void {
    const focus = this.refocus ? () => this.trigger()?.element.focus() : undefined;
    this.refocus = true;
    this.presence.exit(this.panel()?.nativeElement, { focus });
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (event.key === 'Escape' && !event.altKey && !event.ctrlKey && !event.metaKey) {
      event.preventDefault();
      this.close();
    }
  }

  protected onPositionChange({ connectionPair }: ConnectedOverlayPositionChange): void {
    const side = mimiPlacedSide(connectionPair);
    this.placedSide.set(side);
    // La flecha apunta al centro del trigger.
    const trigger = this.trigger()?.element.getBoundingClientRect();
    // Se mide el contenedor del overlay: el panel empieza encogido (el resorte) y daría otra caja.
    const element = this.panel()?.nativeElement;
    const panel = (
      element?.closest<HTMLElement>('.cdk-overlay-pane') ?? element
    )?.getBoundingClientRect();
    this.arrowOffset.set(trigger && panel ? mimiArrowOffset(trigger, panel, side) : null);
  }

  /**
   * Al abrir, el foco va al elemento con `autofocus` del panel (el día elegido del calendario)
   * o, si no hay, al primer elemento enfocable o al panel.
   */
  protected focusPanel(): void {
    afterNextRender(
      {
        write: () => {
          const panel = this.panel()?.nativeElement;
          if (!panel || this.presence.state() !== 'open') return;
          this.warnMissingLabel();
          const preferred = panel.querySelector<HTMLElement>('[autofocus]');
          const first =
            preferred && this.checker.isFocusable(preferred)
              ? preferred
              : Array.from(panel.querySelectorAll<HTMLElement>('*')).find(
                  (element) =>
                    this.checker.isFocusable(element) && this.checker.isTabbable(element),
                );
          (first ?? panel).focus();
        },
      },
      { injector: this.injector },
    );
  }

  private warnMissingLabel(): void {
    if (!isDevMode() || this.warnedLabel) return;
    if (this.ariaLabel() || this.titleId()) return;
    this.warnedLabel = true;
    console.warn(
      '[Mimi] Popover: el panel no tiene nombre accesible. Agrega aria-label="…" al ' +
        '<mimi-popover> o marca su título con mimiPopoverTitle.',
    );
  }
}

/**
 * Botón que abre y cierra el popover: `<button mimiBtn mimiPopoverTrigger>`. Lleva
 * `aria-haspopup="dialog"`, `aria-expanded` y, abierto, `aria-controls`.
 */
@Directive({
  selector: '[mimiPopoverTrigger]',
  host: {
    'aria-haspopup': 'dialog',
    '[attr.aria-expanded]': 'popover.open()',
    '[attr.aria-controls]': 'popover.open() ? popover.panelId : null',
    '[attr.data-state]': 'popover.open() ? "open" : "closed"',
    '(click)': 'popover.toggle()',
    '(focusout)': 'popover.onFocusOut($event)',
  },
})
export class MimiPopoverTrigger {
  protected readonly popover = inject(MimiPopover);
  readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
}

/**
 * Contenido del popover: `<ng-template mimiPopoverContent>`. Se crea al abrir y se destruye al
 * cerrar. El `class` y el `label` del panel van en `<mimi-popover>`: Angular no pasa un `class`
 * estático de un ng-template a la directiva.
 */
@Directive({ selector: 'ng-template[mimiPopoverContent]' })
export class MimiPopoverContent {
  readonly templateRef = inject(TemplateRef);
}

/** Título del panel: le da su nombre accesible (aria-labelledby). */
@Directive({
  selector: '[mimiPopoverTitle]',
  host: { '[id]': 'id', '[class]': 'classes()' },
})
export class MimiPopoverTitle {
  private readonly popover = inject(MimiPopover);
  private readonly destroyRef = inject(DestroyRef);
  readonly id = `mimi-popover-title-${nextId++}`;
  readonly userClass = input('', { alias: 'class' });
  protected readonly classes = computed(() =>
    cn(
      'font-[family-name:var(--mimi-font-heading,revert-layer)] text-[0.9375rem] leading-tight font-[weight:var(--mimi-heading-weight,700)]',
      this.userClass(),
    ),
  );

  constructor() {
    this.popover.titleId.set(this.id);
    this.destroyRef.onDestroy(() => {
      if (this.popover.titleId() === this.id) this.popover.titleId.set(null);
    });
  }
}

/** Descripción del panel (aria-describedby). */
@Directive({
  selector: '[mimiPopoverDescription]',
  host: { '[id]': 'id', '[class]': 'classes()' },
})
export class MimiPopoverDescription {
  private readonly popover = inject(MimiPopover);
  private readonly destroyRef = inject(DestroyRef);
  readonly id = `mimi-popover-description-${nextId++}`;
  readonly userClass = input('', { alias: 'class' });
  protected readonly classes = computed(() =>
    cn('text-[0.8125rem] text-muted-foreground', this.userClass()),
  );

  constructor() {
    this.popover.descriptionId.set(this.id);
    this.destroyRef.onDestroy(() => {
      if (this.popover.descriptionId() === this.id) this.popover.descriptionId.set(null);
    });
  }
}

/** Cierra el popover al hacer clic (p. ej. «Cancelar» o «Enviar»). El foco vuelve al trigger. */
@Directive({
  selector: '[mimiPopoverClose]',
  host: { '(click)': 'popover.close()' },
})
export class MimiPopoverClose {
  protected readonly popover = inject(MimiPopover);
}

export const MimiPopoverImports = [
  MimiPopover,
  MimiPopoverTrigger,
  MimiPopoverContent,
  MimiPopoverTitle,
  MimiPopoverDescription,
  MimiPopoverClose,
] as const;
