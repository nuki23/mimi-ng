import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  Directive,
  ElementRef,
  afterNextRender,
  booleanAttribute,
  computed,
  contentChild,
  inject,
  input,
  isDevMode,
  model,
  numberAttribute,
  signal,
  viewChild,
} from '@angular/core';
import { mimiButtonVariants } from '@/components/ui/button';
import { MimiSheet, MimiSheetContent } from '@/components/ui/sheet';
import { MimiSheetOutlet } from '@/components/ui/utils/sheet';
import { MimiTooltip } from '@/components/ui/tooltip';
import { cn } from '@/components/ui/utils/cn';
import { MimiListPill, listPillStyles } from '@/components/ui/utils/list-pill';
import { MIMI_SIDEBAR_TEXT } from './sidebar-texts';

/*
 * Sidebar (prefijo de tokens `sidebar`, spec 13): el menú lateral de una aplicación. En una
 * pantalla ancha es una columna que se pliega a solo íconos (con el nombre en un tooltip); debajo
 * de `breakpoint` (768 px) no ocupa sitio y se abre como una hoja desde la izquierda (Sheet), con
 * `mimiSidebarTrigger`. Las piezas son directivas sobre **tus** elementos: los ítems son tus
 * enlaces (`<a routerLink>`) o botones, en el orden de Tab de siempre (patrón de navegación de la
 * APG: una lista de enlaces, sin flechas).
 */

let nextId = 0;

/**
 * La barra:
 *
 * ```html
 * <mimi-sidebar #barra="mimiSidebar" aria-label="Menú de la app" [(collapsed)]="plegado">
 *   <div mimiSidebarHeader>…<button mimiSidebarCollapse></button></div>
 *   <div mimiSidebarContent>
 *     <div mimiSidebarGroup>
 *       <span mimiSidebarGroupLabel>General</span>
 *       <a mimiSidebarItem routerLink="/pedidos" aria-current="page">
 *         <svg …></svg><span mimiSidebarLabel>Pedidos</span><span mimiSidebarBadge>12</span>
 *       </a>
 *     </div>
 *   </div>
 *   <div mimiSidebarFooter>…</div>
 * </mimi-sidebar>
 * <button [mimiSidebarTrigger]="barra"></button>  <!-- en el teléfono -->
 * ```
 *
 * Es una región de navegación (`role="navigation"`) con tu `aria-label`. Plegada, cada texto
 * (`mimiSidebarLabel`, el título de cada grupo, las insignias) sigue ahí para los lectores de
 * pantalla, pero no se ve.
 */
@Component({
  selector: 'mimi-sidebar',
  exportAs: 'mimiSidebar',
  // mimiSheetOutlet y no NgTemplateOutlet: sin @angular/common, como las demás salidas de Mimi.
  imports: [MimiSheetOutlet, MimiSheet, MimiSheetContent],
  template: `
    <ng-template #body><ng-content /></ng-template>
    @if (mobile()) {
      <mimi-sheet side="left" [(open)]="open" [aria-label]="ariaLabel()" [class]="sheetClasses()">
        <ng-template mimiSheetContent>
          <div
            role="navigation"
            data-slot="panel"
            [attr.aria-label]="ariaLabel() || null"
            [class]="mobilePanelClasses()"
          >
            <ng-container [mimiSheetOutlet]="body" />
          </div>
        </ng-template>
      </mimi-sheet>
    } @else {
      <ng-container [mimiSheetOutlet]="body" />
    }
  `,
  host: {
    '[id]': 'id',
    '[attr.role]': 'mobile() ? null : "navigation"',
    '[attr.aria-label]': 'mobile() ? null : ariaLabel() || null',
    '[attr.data-collapsed]': 'isCollapsed() ? "" : null',
    '[attr.data-mobile]': 'mobile() ? "" : null',
    '[attr.data-state]':
      'mobile() ? (open() ? "open" : "closed") : isCollapsed() ? "collapsed" : "expanded"',
    '[class]': 'classes()',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MimiSidebar {
  /** Plegada a solo íconos (en pantalla ancha). Admite `[(collapsed)]`. */
  readonly collapsed = model(false);
  /** Abierta como hoja (en el teléfono). Admite `[(open)]`. */
  readonly open = model(false);
  /** Ancho en px debajo del cual se abre como hoja. Por defecto, 768. `0`: nunca. */
  readonly breakpoint = input(768, { transform: numberAttribute });
  /** El nombre de la navegación (obligatorio): «Menú de la app». */
  readonly ariaLabel = input<string>(undefined, { alias: 'aria-label' });
  /** Clases de la barra (y de la hoja en el teléfono), mezcladas con `cn()`. */
  readonly userClass = input('', { alias: 'class' });

  /** id de la barra: lo usa `aria-controls` del botón de plegar. */
  readonly id = `mimi-sidebar-${nextId++}`;
  private readonly narrow = signal(false);
  /** `true` debajo de `breakpoint`: la barra es una hoja. */
  readonly mobile = this.narrow.asReadonly();
  /** Plegada de verdad: en el teléfono nunca (la hoja muestra los textos). */
  readonly isCollapsed = computed(() => this.collapsed() && !this.mobile());

  protected readonly classes = computed(() =>
    this.mobile()
      ? 'contents'
      : cn(
          'flex h-full shrink-0 flex-col gap-2 overflow-hidden font-sans text-foreground',
          'border-e-[length:var(--mimi-border-width,1px)] border-[color:var(--mimi-sidebar-border,var(--mimi-border))] bg-[color:var(--mimi-sidebar-bg,var(--mimi-card))]',
          'p-[var(--mimi-sidebar-padding,var(--mimi-sidebar-p,0.5rem))] [transition:width_var(--mimi-sidebar-motion,0.2s_ease)] motion-reduce:transition-none',
          this.isCollapsed()
            ? 'w-[var(--mimi-sidebar-width-collapsed,var(--mimi-sidebar-fold-w,3.75rem))]'
            : 'w-[var(--mimi-sidebar-width,var(--mimi-sidebar-w,14.5rem))]',
          this.userClass(),
        ),
  );
  protected readonly sheetClasses = computed(() =>
    cn('[--mimi-sheet-w:var(--mimi-sidebar-sheet-width,18rem)]', this.userClass()),
  );
  protected readonly mobilePanelClasses = computed(() =>
    cn(
      'flex min-h-0 flex-1 flex-col gap-2 px-[var(--mimi-sidebar-padding,var(--mimi-sidebar-p,0.5rem))] pt-3 pb-2 font-sans',
    ),
  );

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const view = typeof window === 'undefined' ? null : window;
      const breakpoint = this.breakpoint();
      if (!view?.matchMedia || breakpoint <= 0) return;
      const media = view.matchMedia(`(max-width: ${breakpoint - 0.02}px)`);
      const sync = () => {
        this.narrow.set(media.matches);
        if (!media.matches) this.open.set(false);
      };
      sync();
      media.addEventListener('change', sync);
      destroyRef.onDestroy(() => media.removeEventListener('change', sync));
      if (isDevMode() && !this.ariaLabel()?.trim())
        console.warn('[Mimi] Sidebar: la barra no tiene aria-label (el nombre de su navegación).');
    });
  }

  /** Pliega o despliega (en el teléfono, abre o cierra la hoja). */
  toggle(): void {
    if (this.mobile()) this.open.update((open) => !open);
    else this.collapsed.update((collapsed) => !collapsed);
  }

  /** Cierra la hoja del teléfono (no hace nada en pantalla ancha). */
  close(): void {
    this.open.set(false);
  }
}

/** Clases de los dos botones de la barra: el botón de ícono `ghost` de Button. */
const ICON_BUTTON = cn(
  mimiButtonVariants({ variant: 'ghost', tone: 'secondary', size: 'icon' }),
  'size-[var(--mimi-sidebar-button,1.875rem)] text-muted-foreground',
);

/**
 * Pliega y despliega la barra: `<button mimiSidebarCollapse></button>` (el ícono va dentro; tu
 * contenido lo reemplaza). En el teléfono no se ve: la hoja se cierra con su X o con Escape.
 */
@Component({
  selector: 'button[mimiSidebarCollapse]',
  template: `<ng-content>
    <!-- Lucide panel-left (ISC) -->
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
    >
      <rect width="18" height="18" x="3" y="3" rx="2" />
      <path d="M9 3v18" />
    </svg>
  </ng-content>`,
  host: {
    type: 'button',
    '[class]': 'classes()',
    '[hidden]': 'sidebar.mobile()',
    '[attr.aria-label]': 'ariaLabel() || text.toggle || text.collapse',
    '[attr.aria-expanded]': '!sidebar.isCollapsed()',
    '[attr.aria-controls]': 'sidebar.id',
    '(click)': 'sidebar.toggle()',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MimiSidebarCollapse {
  protected readonly sidebar = inject(MimiSidebar);
  protected readonly text = inject(MIMI_SIDEBAR_TEXT);
  readonly ariaLabel = input<string>(undefined, { alias: 'aria-label' });
  readonly userClass = input('', { alias: 'class' });
  protected readonly classes = computed(() => cn(ICON_BUTTON, this.userClass()));
}

/**
 * Abre la barra como hoja en el teléfono: `<button [mimiSidebarTrigger]="barra"></button>`, donde
 * `barra` es `#barra="mimiSidebar"`. En pantalla ancha no se ve.
 */
@Component({
  selector: 'button[mimiSidebarTrigger]',
  template: `<ng-content>
    <!-- Lucide menu (ISC) -->
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
    >
      <path d="M4 6h16M4 12h16M4 18h16" />
    </svg>
  </ng-content>`,
  host: {
    type: 'button',
    'aria-haspopup': 'dialog',
    '[class]': 'classes()',
    '[hidden]': '!sidebar().mobile()',
    '[attr.aria-label]': 'ariaLabel() || text.open',
    '[attr.aria-expanded]': 'sidebar().open()',
    '(click)': 'sidebar().toggle()',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MimiSidebarTrigger {
  /** La barra que abre (`#barra="mimiSidebar"`). */
  readonly sidebar = input.required<MimiSidebar>({ alias: 'mimiSidebarTrigger' });
  protected readonly text = inject(MIMI_SIDEBAR_TEXT);
  readonly ariaLabel = input<string>(undefined, { alias: 'aria-label' });
  readonly userClass = input('', { alias: 'class' });
  protected readonly classes = computed(() => cn(ICON_BUTTON, this.userClass()));
}

/** Arriba: el logo, el nombre y el botón de plegar. Plegada, en columna y centrada. */
@Directive({
  selector: '[mimiSidebarHeader]',
  host: { 'data-slot': 'header', '[class]': 'classes()' },
})
export class MimiSidebarHeader {
  private readonly sidebar = inject(MimiSidebar);
  readonly userClass = input('', { alias: 'class' });
  protected readonly classes = computed(() =>
    cn(
      'flex shrink-0 items-center gap-2 px-1 pb-1',
      this.sidebar.isCollapsed() ? 'flex-col justify-center' : 'justify-between',
      this.userClass(),
    ),
  );
}

/**
 * El centro, con scroll: los grupos de ítems. Una sola píldora para todos (utils/list-pill): sigue
 * al ratón y al teclado y vuelve a la página actual.
 */
@Directive({
  selector: '[mimiSidebarContent]',
  hostDirectives: [MimiListPill],
  host: { 'data-slot': 'content', '[class]': 'classes()' },
})
export class MimiSidebarContent {
  readonly userClass = input('', { alias: 'class' });
  protected readonly classes = computed(() =>
    cn(
      listPillStyles,
      'flex min-h-0 flex-1 flex-col gap-3 overflow-x-hidden overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden',
      this.userClass(),
    ),
  );
}

/** Abajo, con una línea arriba: el usuario y su menú. Con su propia píldora. */
@Directive({
  selector: '[mimiSidebarFooter]',
  hostDirectives: [MimiListPill],
  host: { 'data-slot': 'footer', '[class]': 'classes()' },
})
export class MimiSidebarFooter {
  readonly userClass = input('', { alias: 'class' });
  protected readonly classes = computed(() =>
    cn(
      listPillStyles,
      'mt-auto flex shrink-0 flex-col gap-1 border-t-[length:var(--mimi-border-width,1px)] border-[color:var(--mimi-sidebar-border,var(--mimi-border))] pt-2',
      this.userClass(),
    ),
  );
}

/** Un grupo con título: `role="group"`, nombrado por su `mimiSidebarGroupLabel`. */
@Directive({
  selector: '[mimiSidebarGroup]',
  host: {
    role: 'group',
    'data-slot': 'group',
    '[attr.aria-labelledby]': 'labelId()',
    '[class]': 'classes()',
  },
})
export class MimiSidebarGroup {
  readonly userClass = input('', { alias: 'class' });
  /** Uso interno: el id del título. */
  readonly labelId = signal<string | null>(null);
  protected readonly classes = computed(() => cn('flex flex-col gap-0.5', this.userClass()));
}

/** El título de un grupo. Plegada, no se ve (pero sigue nombrando al grupo). */
@Directive({
  selector: '[mimiSidebarGroupLabel]',
  host: { 'data-slot': 'group-label', '[id]': 'id', '[class]': 'classes()' },
})
export class MimiSidebarGroupLabel {
  private readonly sidebar = inject(MimiSidebar);
  readonly id = `mimi-sidebar-group-${nextId++}`;
  readonly userClass = input('', { alias: 'class' });
  protected readonly classes = computed(() =>
    cn(
      'px-[var(--mimi-row-px,0.5rem)] pt-1 pb-1 font-[family-name:var(--mimi-font-label,revert-layer)] text-[length:var(--mimi-section-text,0.6875rem)] font-semibold tracking-[var(--mimi-section-tracking,0.04em)] text-muted-foreground [text-transform:var(--mimi-section-case,uppercase)]',
      this.sidebar.isCollapsed() && 'sr-only',
      this.userClass(),
    ),
  );

  constructor() {
    const group = inject(MimiSidebarGroup, { optional: true });
    group?.labelId.set(this.id);
    inject(DestroyRef).onDestroy(() => group?.labelId.set(null));
  }
}

/** El texto de un ítem. Plegada, no se ve (el ítem conserva su nombre). */
@Directive({
  selector: '[mimiSidebarLabel]',
  host: { 'data-slot': 'label', '[class]': 'classes()' },
})
export class MimiSidebarLabel {
  private readonly sidebar = inject(MimiSidebar);
  /** Uso interno: el elemento (su texto es el del tooltip). */
  readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  readonly userClass = input('', { alias: 'class' });
  protected readonly classes = computed(() =>
    cn(
      'min-w-0 flex-1 truncate text-start',
      this.sidebar.isCollapsed() && 'sr-only',
      this.userClass(),
    ),
  );
}

/** Una insignia de conteo, a la derecha. Plegada, no se ve (pero se lee). */
@Directive({
  selector: '[mimiSidebarBadge]',
  host: { 'data-slot': 'badge', '[class]': 'classes()' },
})
export class MimiSidebarBadge {
  private readonly sidebar = inject(MimiSidebar);
  readonly userClass = input('', { alias: 'class' });
  protected readonly classes = computed(() =>
    cn(
      'ms-auto inline-flex h-[var(--mimi-sidebar-badge-h,1.125rem)] min-w-[var(--mimi-sidebar-badge-h,1.125rem)] shrink-0 items-center justify-center rounded-[var(--mimi-radius-full,9999px)] px-1.5 font-[family-name:var(--mimi-font-number,revert-layer)] text-[length:var(--mimi-sidebar-badge-text,0.65625rem)] leading-none font-semibold tabular-nums',
      'bg-[color:var(--mimi-sidebar-badge-bg,var(--mimi-primary-subtle))] text-[color:var(--mimi-sidebar-badge-fg,var(--mimi-primary-text,var(--mimi-primary)))]',
      this.sidebar.isCollapsed() && 'sr-only',
      this.userClass(),
    ),
  );
}

/** El ítem: un enlace o un botón. El actual, con `aria-current="page"` (o `current`). */
const ITEM = cn(
  // La fila, como la de una lista (0.11.1): el alto de su tamaño (el de un contenedor `mimiSize`) y,
  // de él, su radio. En el propio ítem, para que `--mimi-sidebar-item-height` valga donde se ponga.
  'mimi-list-shape [--mimi-sidebar-item-h:var(--mimi-sidebar-item-height,var(--mimi-list-row,2.125rem))] [--mimi-list-h:var(--mimi-sidebar-item-h)]',
  // Quien solo cambió el fondo de la página actual conserva el texto que tenía con él: esta mezcla
  // al 100 % no vale si `--mimi-sidebar-item-current` no está puesta, y entonces manda el del tema.
  '[--mimi-sidebar-current-fg:color-mix(in_oklch,var(--mimi-accent-foreground)_100%,var(--mimi-sidebar-item-current))]',
  'group/sidebar-item relative flex h-[var(--mimi-sidebar-item-h,2.125rem)] w-full shrink-0 cursor-pointer items-stretch rounded-[var(--mimi-list-radius,var(--mimi-radius-sm))] p-0 text-[length:var(--mimi-sidebar-text,var(--mimi-row-text,0.8125rem))] font-[weight:var(--mimi-sidebar-weight,inherit)] text-[color:var(--mimi-sidebar-fg,var(--mimi-foreground))] no-underline select-none',
  // Los dos fondos: los pinta la píldora con estos colores; sin ella, el ítem.
  '[--mimi-pill-bg:var(--mimi-sidebar-item-hover,var(--mimi-highlight-bg,var(--mimi-accent)))] [--mimi-pill-selected:var(--mimi-sidebar-item-current,var(--mimi-selected-bg,var(--mimi-accent)))]',
  // Con un tema que pinta lo elegido de un color sólido: los textos tenues de dentro y sin trama.
  'aria-[current=page]:[--mimi-hover-pattern:none] aria-[current=page]:[--mimi-ring-here:var(--mimi-selected-muted)] aria-[current=page]:[--mimi-ring-width-here:var(--mimi-selected-ring-width)] aria-[current=page]:[--mimi-muted-here:var(--mimi-selected-muted)] aria-[current=page]:[--mimi-primary-text:var(--mimi-selected-muted)]',
  'aria-[current=true]:[--mimi-hover-pattern:none] aria-[current=true]:[--mimi-ring-here:var(--mimi-selected-muted)] aria-[current=true]:[--mimi-ring-width-here:var(--mimi-selected-ring-width)] aria-[current=true]:[--mimi-muted-here:var(--mimi-selected-muted)] aria-[current=true]:[--mimi-primary-text:var(--mimi-selected-muted)]',
  'hover:bg-[image:var(--mimi-hover-pattern,none)] hover:[background-size:var(--mimi-pattern-size,auto)]',
  'mimi-transition hover:bg-[color:var(--mimi-pill-paint,var(--mimi-pill-bg))] hover:text-[color:var(--mimi-sidebar-fg-hover,var(--mimi-accent-foreground))] active:scale-(--mimi-press-scale)',
  'focus-visible:outline-[length:var(--mimi-ring-width-here,calc(var(--mimi-focus-ring-width,3px)_-_1px))] focus-visible:outline-offset-[calc(var(--mimi-ring-width-here,2px)*-1)] focus-visible:outline-ring',
  'aria-[current=page]:bg-[color:var(--mimi-pill-paint,var(--mimi-pill-selected))] aria-[current=page]:font-semibold aria-[current=page]:text-[color:var(--mimi-sidebar-current-fg,var(--mimi-selected-fg,var(--mimi-accent-foreground)))] aria-[current=page]:shadow-[shadow:var(--mimi-pill-edge,var(--mimi-selected-shadow,0_0_transparent))]',
  'aria-[current=true]:bg-[color:var(--mimi-pill-paint,var(--mimi-pill-selected))] aria-[current=true]:font-semibold aria-[current=true]:text-[color:var(--mimi-sidebar-current-fg,var(--mimi-selected-fg,var(--mimi-accent-foreground)))] aria-[current=true]:shadow-[shadow:var(--mimi-pill-edge,var(--mimi-selected-shadow,0_0_transparent))]',
  // En alto contraste se pierden los fondos: la página actual, con borde (y el foco, por dentro).
  'forced-colors:aria-[current=page]:border-[length:calc(var(--mimi-border-width,1px)*2)] forced-colors:aria-[current=page]:border-[color:Highlight] forced-colors:aria-[current=page]:focus-visible:outline-offset-[-5px]',
  'forced-colors:aria-[current=true]:border-[length:calc(var(--mimi-border-width,1px)*2)] forced-colors:aria-[current=true]:border-[color:Highlight] forced-colors:aria-[current=true]:focus-visible:outline-offset-[-5px]',
  'disabled:pointer-events-none disabled:opacity-[var(--mimi-disabled-opacity,0.5)] aria-disabled:pointer-events-none aria-disabled:opacity-[var(--mimi-disabled-opacity,0.5)]',
);

/**
 * Un ítem: `<a mimiSidebarItem routerLink="…">` o `<button mimiSidebarItem>`, con tu ícono
 * (`<svg>`), su `mimiSidebarLabel` y, si quieres, un `mimiSidebarBadge`. Plegada, solo se ve el
 * ícono y el nombre sale en un tooltip a la derecha (con el ratón o el foco del teclado).
 */
@Component({
  selector: 'a[mimiSidebarItem], button[mimiSidebarItem]',
  imports: [MimiTooltip],
  template: `
    <span
      data-slot="item-inner"
      [mimiTooltip]="tip()"
      mimiTooltipSide="right"
      [class]="innerClasses()"
      ><ng-content
    /></span>
  `,
  host: {
    '[class]': 'classes()',
    '[attr.aria-current]': 'current() ? "page" : null',
    '(focusin)': 'onFocus($event)',
    '(focusout)': 'tooltipRef()?.hide()',
    '(click)': 'onClick()',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MimiSidebarItem {
  private readonly sidebar = inject(MimiSidebar);
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  /** El ítem de la página actual (`aria-current="page"`). También vale tu `aria-current`. */
  readonly current = input(false, { transform: booleanAttribute });
  /** El texto del tooltip al plegar. Por defecto, el de su `mimiSidebarLabel`. */
  readonly tooltip = input<string>();
  readonly userClass = input('', { alias: 'class' });

  private readonly label = contentChild(MimiSidebarLabel);
  protected readonly tooltipRef = viewChild(MimiTooltip);

  /** El nombre en el tooltip, solo plegada. */
  protected readonly tip = computed(() =>
    this.sidebar.isCollapsed()
      ? (this.tooltip() ?? this.label()?.element.textContent?.trim() ?? '')
      : '',
  );
  protected readonly classes = computed(() => cn(ITEM, this.userClass()));
  protected readonly innerClasses = computed(() =>
    cn(
      'flex min-w-0 flex-1 items-center gap-[var(--mimi-sidebar-gap,0.625rem)] px-[var(--mimi-row-px,0.5rem)] [&_svg]:size-[var(--mimi-row-icon,1rem)] [&_svg]:shrink-0',
      this.sidebar.isCollapsed() && 'justify-center px-0',
    ),
  );

  /** Con el foco del teclado, plegada: el tooltip (el de dentro no ve el foco del ítem). */
  protected onFocus(event: Event): void {
    if (event.target !== this.element) return;
    let visible = false;
    try {
      visible = this.element.matches(':focus-visible');
    } catch {
      visible = true;
    }
    if (visible) this.tooltipRef()?.open();
  }

  /** En el teléfono, un enlace cierra la hoja (la página cambia debajo). */
  protected onClick(): void {
    if (this.sidebar.mobile() && this.element.tagName === 'A') this.sidebar.close();
  }
}

/** Todas las piezas de Sidebar, para importarlas juntas. */
export const MimiSidebarImports = [
  MimiSidebar,
  MimiSidebarCollapse,
  MimiSidebarTrigger,
  MimiSidebarHeader,
  MimiSidebarContent,
  MimiSidebarFooter,
  MimiSidebarGroup,
  MimiSidebarGroupLabel,
  MimiSidebarItem,
  MimiSidebarLabel,
  MimiSidebarBadge,
] as const;
