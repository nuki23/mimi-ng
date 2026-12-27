import { Tab, TabContent, TabList, TabPanel, Tabs } from '@angular/aria/tabs';
import {
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  Directive,
  ElementRef,
  InjectionToken,
  type Signal,
  TemplateRef,
  ViewContainerRef,
  afterRenderEffect,
  booleanAttribute,
  computed,
  contentChildren,
  effect,
  forwardRef,
  inject,
  input,
  isDevMode,
  model,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { cva } from 'class-variance-authority';
import { cn } from '@/components/ui/utils/cn';
import { pillStyles } from '@/components/ui/utils/pill';
import { MimiLight, lightStyles } from '@/components/ui/utils/light';
import { MimiSized } from '@/components/ui/utils/size';
import { buttonFocusStyles } from '@/components/ui/utils/control-styles';

/*
 * Tabs (prefijo de tokens `tabs`, spec 13): pestañas en columnas iguales (si los nombres caben), subrayadas o en píldora, con un indicador que se
 * desliza a la elegida.
 *
 * Por dentro usa @angular/aria/tabs (roles, foco itinerante, flechas, Inicio/Fin, contenido
 * diferido), siempre dentro de la plantilla de Mimi: la API es propia. Dos choques con aria
 * contenidos (spec 4, «Base técnica»):
 * - El valor vive en Mimi. aria solo pinta la pestaña elegida y nunca se toma un valor suyo que no
 *   coincide con una pestaña (aria vacía su modelo si el valor no tiene pestaña).
 * - Después de la primera interacción, aria ya no mueve el `tabindex="0"` a la elegida. Mimi
 *   recrea la fila de pestañas (`ngTabList`) cuando el valor cambia desde fuera o cambian las
 *   pestañas, sin el foco dentro: aria vuelve a empezar y la pone en la elegida.
 */

/** Cómo se ve: subrayada (por defecto) o en píldora. */
export type MimiTabsVariant = 'underline' | 'pill';

/**
 * Lo que `mimi-tabs` necesita de una pestaña: la da `ng-template[mimiTab]` (el contenido se crea
 * al elegirla) o el elemento `mimi-tab` (el contenido se crea con la página).
 * @internal
 */
export interface MimiTabLike {
  readonly value: Signal<string>;
  readonly label: Signal<string>;
  readonly count: Signal<number | string | null | undefined>;
  readonly disabled: Signal<boolean>;
  readonly template: TemplateRef<unknown>;
}

/** @internal */
export const MIMI_TAB = new InjectionToken<MimiTabLike>('MIMI_TAB');

/** Lo que un `<mimi-tab>` le pide a su `mimi-tabs`: las pestañas, para el índice y los repetidos. @internal */
export interface MimiTabGroup {
  readonly tabs: Signal<readonly MimiTabLike[]>;
  warnMissingValue(label: string, value: string): void;
}

/** @internal */
export const MIMI_TAB_GROUP = new InjectionToken<MimiTabGroup>('MIMI_TAB_GROUP');

/**
 * Una pestaña: `<ng-template mimiTab="cuenta" label="Cuenta">contenido del panel</ng-template>`.
 * El contenido no se crea hasta que la pestaña se elige.
 */
@Directive({
  selector: 'ng-template[mimiTab]',
  providers: [{ provide: MIMI_TAB, useExisting: forwardRef(() => MimiTab) }],
})
export class MimiTab implements MimiTabLike {
  /**
   * El valor de la pestaña (único y no vacío). No es `input.required`: las pestañas declaradas en
   * un `@for` se ven antes de recibir su valor, y vacío significa «todavía no» (NG0950).
   */
  readonly value = input('', { alias: 'mimiTab' });
  /** El texto de la pestaña. Con `mimiTabLabel` sin texto visible, es su nombre accesible. */
  readonly label = input('');
  /** Un contador al lado del texto (por ejemplo, avisos sin leer). */
  readonly count = input<number | string | null | undefined>(undefined);
  /** Se puede enfocar con las flechas, pero no elegir. */
  readonly disabled = input(false, { transform: booleanAttribute });
  /** Uso interno: el contenido del panel. */
  readonly template = inject<TemplateRef<unknown>>(TemplateRef);
}

/**
 * La pestaña como elemento, más corta: `<mimi-tab label="Cuenta">contenido</mimi-tab>`.
 * Convive con `ng-template[mimiTab]` (se pueden mezclar; el orden es el del DOM).
 *
 * **El contenido se crea con la página**, esté o no elegida la pestaña (un elemento proyecta su
 * contenido al declararlo): para un panel costoso o con datos, usa `ng-template[mimiTab]`, que
 * lo crea al elegirla, o pon un `<ng-template>` con `@defer` dentro. Sin `value`, el valor es el
 * `label` en minúsculas y con guiones (`Facturación` → `facturacion`).
 */
@Component({
  selector: 'mimi-tab',
  template: '<ng-template><ng-content /></ng-template>',
  providers: [{ provide: MIMI_TAB, useExisting: forwardRef(() => MimiTabElement) }],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MimiTabElement implements MimiTabLike {
  readonly valueInput = input('', { alias: 'value' });
  readonly label = input('');
  readonly count = input<number | string | null | undefined>(undefined);
  readonly disabled = input(false, { transform: booleanAttribute });
  private readonly group = inject(MIMI_TAB_GROUP, { optional: true });
  /** El `label` en minúsculas, sin tildes y con guiones; vacío si no tiene letras latinas ni dígitos. */
  private readonly slug = computed(() =>
    this.label()
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, ''),
  );
  /**
   * El valor: el dado o, sin él, el `label` en minúsculas y con guiones. Si el label no da un valor
   * (sin letras latinas ni dígitos), el índice de la pestaña; si el valor ya lo tiene una pestaña
   * anterior, un sufijo (`facturacion`, `facturacion-2`). Sin `value` y con uno de esos dos casos,
   * avisa en desarrollo (una vez por grupo de pestañas).
   */
  readonly value = computed(() => {
    const given = this.valueInput();
    if (given) return given;
    const tabs = this.group?.tabs() ?? [];
    const index = Math.max(0, tabs.indexOf(this));
    const base = this.slug() || String(index);
    const taken = new Set(tabs.slice(0, index).map((tab) => tab.value()));
    let value = base;
    for (let n = 2; taken.has(value); n++) value = `${base}-${n}`;
    // Sin label tampoco se avisa: con `[value]` y `[label]` enlazados (dentro de un `@for`), el
    // grupo lee el valor antes de que lleguen las entradas y saltaba un aviso falso que, además,
    // gastaba el único aviso del grupo.
    if (value !== this.slug() && this.label()) this.group?.warnMissingValue(this.label(), value);
    return value;
  });
  private readonly content = viewChild.required(TemplateRef);
  /** Uso interno: el contenido del panel. */
  get template(): TemplateRef<unknown> {
    return this.content();
  }
}

/**
 * Etiqueta propia de una pestaña, con ícono o solo ícono:
 * `<ng-template mimiTabLabel="dia"><svg lucideSun></svg>Día</ng-template>`.
 */
@Directive({ selector: 'ng-template[mimiTabLabel]' })
export class MimiTabLabel {
  /** El valor de la pestaña a la que pertenece. */
  readonly value = input('', { alias: 'mimiTabLabel' });
  /** Uso interno: la etiqueta. */
  readonly template = inject<TemplateRef<unknown>>(TemplateRef);
}

/**
 * Uso interno (se exporta porque el compilador lo exige): crea una plantilla del usuario. Hace lo
 * mismo que NgTemplateOutlet, sin @angular/common.
 * @internal No está en el índice; no forma parte de la API de Mimi.
 */
@Directive({ selector: '[mimiTabsOutlet]' })
export class MimiTabsOutlet {
  readonly template = input.required<TemplateRef<unknown>>({ alias: 'mimiTabsOutlet' });
  /** Al cambiar, la vista se vuelve a crear (la fila de pestañas: choque 2). */
  readonly key = input<unknown>(undefined, { alias: 'mimiTabsOutletKey' });
  private readonly viewContainer = inject(ViewContainerRef);

  private readonly render = effect(() => {
    const template = this.template();
    this.key();
    untracked(() => {
      this.viewContainer.clear();
      this.viewContainer.createEmbeddedView(template);
    });
  });
}

/**
 * Orientación de la fila de pestañas: horizontal (por defecto) o vertical, para una
 * navegación lateral. En vertical, las flechas son ↑/↓ (las pone aria) y el panel va al lado.
 */
export type MimiTabsOrientation = 'horizontal' | 'vertical';

/** El contenedor visible de las pestañas (recibe el `class` del usuario). */
const containerVariants = cva('relative font-sans', {
  variants: {
    variant: {
      underline: 'border-border',
      // 4px fijos (no rem): el indicador resta los mismos 8px. Recorta lo que la píldora se pasa al
      // llegar, menos con el dedo: el área táctil de cada pestaña es más alta que la caja.
      // Con un margen de 1px, para no recortar el borde de luz.
      pill: [
        lightStyles,
        // Con la pieza recta, el contenedor también: 0 × 100.
        'mimi-shape rounded-[min(calc(var(--mimi-group-piece-radius,var(--mimi-radius))_+_4px_+_var(--mimi-rim-width,0px)),calc(var(--mimi-group-piece-radius,var(--mimi-radius))*100))] border-[length:var(--mimi-rim-width,0px)] border-[color:var(--mimi-rim,transparent)] bg-[color:var(--mimi-tabs-pill-bg,var(--mimi-soft-bg,var(--mimi-muted)))] p-[4px] shadow-[shadow:var(--mimi-top-light,0_0_transparent)] [overflow-clip-margin:1px] pointer-fine:[overflow:var(--mimi-group-overflow,visible)]',
      ],
    },
    // La rejilla con mínimo 0: unos nombres largos no ensanchan lo que tiene alrededor.
    orientation: { horizontal: 'grid grid-cols-[minmax(0,1fr)]', vertical: 'self-start' },
  },
  compoundVariants: [
    {
      variant: 'underline',
      orientation: 'horizontal',
      class: 'border-b-[length:var(--mimi-border-width,1px)]',
    },
    {
      variant: 'underline',
      orientation: 'vertical',
      class: 'border-s-[length:var(--mimi-border-width,1px)]',
    },
    { variant: 'pill', orientation: 'horizontal', class: 'max-w-[520px]' },
  ],
  defaultVariants: { variant: 'underline', orientation: 'horizontal' },
});

/**
 * El indicador: con columnas (o filas) iguales, su tamaño es el de una pestaña y se desplaza su
 * propio ancho (o alto) por cada una, sin medir nada (en derecha a izquierda, al revés). Si los
 * nombres no caben así, sigue las medidas de `fit`.
 */
const indicatorVariants = cva(
  [
    // Su movimiento es el de la píldora compartida; la curva, la del componente si el tema la da.
    pillStyles,
    '[--mimi-pill-ease:var(--mimi-tabs-spring)] rtl:[--mimi-tabs-side:-1]',
    // En alto contraste el navegador quita el fondo y la sombra: un borde.
    'forced-colors:border-[length:var(--mimi-border-width,1px)] forced-colors:border-[color:Highlight]',
  ],
  {
    variants: {
      variant: {
        underline: 'rounded-[2px] bg-[color:var(--mimi-tabs-indicator,var(--mimi-foreground))]',
        pill: 'rounded-[var(--mimi-group-piece-radius,var(--mimi-radius))] bg-[color:var(--mimi-tabs-pill-active,var(--mimi-selected-bg,var(--mimi-card)))] shadow-[shadow:var(--mimi-tabs-pill-shadow,var(--mimi-selected-shadow,var(--mimi-shadow-neutral)))]',
      },
      orientation: {
        horizontal:
          'translate-x-[calc(100%_*_var(--mimi-tabs-index))] rtl:translate-x-[calc(-100%_*_var(--mimi-tabs-index))]',
        vertical: 'translate-y-[calc(100%_*_var(--mimi-tabs-index))]',
      },
    },
    compoundVariants: [
      {
        variant: 'underline',
        orientation: 'horizontal',
        class: '-bottom-px start-0 h-0.5 w-[calc(100%_/_var(--mimi-tabs-count))]',
      },
      {
        // La barra va a la izquierda (al inicio), sobre el borde del contenedor.
        variant: 'underline',
        orientation: 'vertical',
        class: '-start-px top-0 w-0.5 h-[calc(100%_/_var(--mimi-tabs-count))]',
      },
      {
        variant: 'pill',
        orientation: 'horizontal',
        class: 'start-[4px] top-[4px] bottom-[4px] w-[calc((100%_-_8px)_/_var(--mimi-tabs-count))]',
      },
      {
        variant: 'pill',
        orientation: 'vertical',
        class: 'start-[4px] end-[4px] top-[4px] h-[calc((100%_-_8px)_/_var(--mimi-tabs-count))]',
      },
    ],
    defaultVariants: { variant: 'underline', orientation: 'horizontal' },
  },
);

const tabVariants = cva(
  [
    'relative mimi-touch z-1 inline-flex min-h-[var(--mimi-tabs-tap,0px)] min-w-0 cursor-pointer items-center justify-center border-0 bg-transparent whitespace-nowrap',
    'text-[color:var(--mimi-tabs-fg,var(--mimi-muted-foreground))] mimi-transition',
    'aria-selected:font-semibold not-aria-disabled:not-aria-selected:hover:text-[color:var(--mimi-tabs-active-fg,var(--mimi-foreground))]',
    'not-aria-disabled:active:scale-(--mimi-press-scale)',
    // Deshabilitada: enfocable con las flechas, pero no se elige.
    'aria-disabled:cursor-not-allowed aria-disabled:opacity-(--mimi-disabled-opacity)',
    buttonFocusStyles,
  ],
  {
    variants: {
      variant: {
        underline:
          'h-[var(--mimi-tabs-h-u,var(--mimi-tabs-height,44px))] gap-2 font-medium aria-selected:text-[color:var(--mimi-tabs-active-fg,var(--mimi-foreground))] text-[length:var(--mimi-size-text,0.875rem)]',
        // 34px sin token (el token de alto es el de la subrayada; spec 13).
        pill: 'aria-selected:[--mimi-primary-text:var(--mimi-selected-muted)] h-[var(--mimi-tabs-h-p,34px)] gap-1.5 rounded-[var(--mimi-group-piece-radius,var(--mimi-radius))] font-[weight:var(--mimi-group-font-weight,500)] aria-selected:text-[color:var(--mimi-tabs-active-fg,var(--mimi-selected-fg,var(--mimi-foreground)))] text-[length:var(--mimi-tabs-text-p,0.84375rem)] [&_svg]:size-[15px] [&_svg]:shrink-0',
      },
      // En vertical, el texto al inicio, como una navegación lateral.
      // En horizontal, si los nombres no caben, 4 px a cada lado (`measure`): no se tocan.
      orientation: {
        horizontal: 'px-[var(--mimi-tabs-air,0px)]',
        vertical: 'justify-start px-3 text-start',
      },
    },
    defaultVariants: { variant: 'underline', orientation: 'horizontal' },
  },
);

/** Dónde está cada pestaña, desde la primera, cuando las columnas no son iguales. */
interface TabsFit {
  readonly boxes: readonly { readonly x: number; readonly width: number }[];
  readonly scrolls: boolean;
}

const COUNT_CLASSES =
  'inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-[var(--mimi-radius-full,9999px)] bg-primary-subtle px-1.5 font-[family-name:var(--mimi-font-number,revert-layer)] text-[0.6875rem] font-bold text-[color:var(--mimi-primary-text,--theme(--color-primary))]';

/**
 * Pestañas:
 *
 * ```html
 * <mimi-tabs [(value)]="seccion" aria-label="Secciones de la cuenta">
 *   <ng-template mimiTab="cuenta" label="Cuenta">Nombre, correo y foto.</ng-template>
 *   <ng-template mimiTab="avisos" label="Avisos" [count]="3">…</ng-template>
 * </mimi-tabs>
 * ```
 *
 * Sin valor, se elige la primera habilitada. Un valor sin pestaña (pestañas que llegan después)
 * no se pierde: se muestra la primera habilitada hasta que llega la suya.
 */
@Component({
  selector: 'mimi-tabs',
  hostDirectives: [{ directive: MimiSized, inputs: ['size'] }],
  providers: [{ provide: MIMI_TAB_GROUP, useExisting: forwardRef(() => MimiTabs) }],
  imports: [Tabs, TabList, Tab, TabPanel, TabContent, MimiLight, MimiTabsOutlet],
  template: `
    <div ngTabs class="contents">
      @if (tabs().length) {
        <div
          #list
          mimiLight
          data-slot="list"
          [class]="containerClasses()"
          [attr.data-variant]="variant()"
          [style.--mimi-tabs-count]="tabs().length"
          [style.--mimi-tabs-index]="paintedIndex()"
          [style.overflow]="fit()?.scrolls ? 'auto hidden' : null"
          [style.scrollbar-width]="fit()?.scrolls ? 'none' : null"
        >
          <!-- Antes de las pestañas: en la píldora, el fondo queda debajo del texto. -->
          <span
            aria-hidden="true"
            data-slot="indicator"
            [class]="indicatorClasses()"
            [style.width.px]="box()?.width"
            [style.translate]="box() ? 'calc(' + box()!.x + 'px * var(--mimi-tabs-side, 1))' : null"
            [style.bottom.px]="box() && fit()!.scrolls && variant() === 'underline' ? 0 : null"
            [hidden]="paintedIndex() < 0"
          ></span>
          <!-- Se recrea (generation) para que aria vuelva a poner el tabindex en la elegida. -->
          <ng-container [mimiTabsOutlet]="row" [mimiTabsOutletKey]="generation()" />
          <ng-template #row>
            <div
              ngTabList
              data-slot="tablist"
              [orientation]="orientation()"
              [selectedTab]="painted()"
              (selectedTabChange)="fromAria($event)"
              [attr.aria-label]="ariaLabel() || null"
              [attr.aria-labelledby]="ariaLabelledby() || null"
              [class]="tablistClasses()"
              (click)="choose($event)"
              (keydown.enter)="choose($event)"
              (keydown.space)="choose($event)"
            >
              @for (tab of tabs(); track tab) {
                <button
                  ngTab
                  [value]="tab.value()"
                  [disabled]="tab.disabled()"
                  [attr.data-value]="tab.value()"
                  [attr.data-state]="tab.value() === painted() ? 'active' : 'inactive'"
                  [attr.data-disabled]="tab.disabled() ? '' : null"
                  [attr.aria-label]="iconOnly().has(tab) ? tab.label() || null : null"
                  [class]="tabClasses()"
                >
                  @if (labelFor(tab); as label) {
                    <span data-slot="label" class="inline-flex min-w-0 items-center gap-[inherit]">
                      <ng-container [mimiTabsOutlet]="label" />
                    </span>
                  } @else {
                    <span data-slot="label" class="truncate">{{ tab.label() }}</span>
                  }
                  @if (tab.count() !== undefined && tab.count() !== null) {
                    <span data-slot="count" [class]="countClasses">{{ tab.count() }}</span>
                  }
                </button>
              }
            </div>
          </ng-template>
        </div>
      }
      @for (tab of tabs(); track tab) {
        <div
          ngTabPanel
          data-slot="panel"
          [value]="tab.value()"
          [preserveContent]="preserveContent()"
          [hidden]="tab.value() !== painted()"
          [attr.data-state]="tab.value() === painted() ? 'active' : 'inactive'"
          [class]="panelClasses()"
        >
          <ng-template ngTabContent><ng-container [mimiTabsOutlet]="tab.template" /></ng-template>
        </div>
      }
    </div>
  `,
  host: {
    // flex-direction va en su binding, no aquí.
    style: 'display: flex; gap: 14px',
    // El class es del contenedor de las pestañas; aria-label y aria-labelledby, del tablist.
    '[attr.class]': 'null',
    '[attr.aria-label]': 'null',
    '[attr.aria-labelledby]': 'null',
    '[attr.data-variant]': 'variant()',
    '[attr.data-orientation]': 'orientation()',
    // En vertical, las pestañas a un lado y el panel al otro. Bindings sueltos (no [style] con
    // un objeto, que sumaba ɵɵstyleMap al JS inicial: spec 10).
    // Siempre con valor: con null, Angular quita también el flex-direction del style estático.
    '[style.flex-direction]': 'orientation() === "vertical" ? "row" : "column"',
    '[style.align-items]': 'orientation() === "vertical" ? "flex-start" : null',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MimiTabs implements MimiTabGroup {
  private readonly document = inject(DOCUMENT);

  /** La pestaña elegida. Admite `[(value)]`. */
  readonly value = model<string | undefined>(undefined);
  /** Por defecto, `underline`. */
  readonly variant = input<MimiTabsVariant>('underline');
  /** Por defecto, `horizontal`. Puede cambiar en vivo (por ejemplo, con el ancho). */
  readonly orientation = input<MimiTabsOrientation>('horizontal');
  /** Conserva el contenido de los paneles al cambiar de pestaña (por defecto se destruye). */
  readonly preserveContent = input(false, { transform: booleanAttribute });
  /** Nombre accesible de la fila de pestañas. */
  readonly ariaLabel = input<string>(undefined, { alias: 'aria-label' });
  readonly ariaLabelledby = input<string>(undefined, { alias: 'aria-labelledby' });
  /** Clases del contenedor de las pestañas, mezcladas con `cn()` (gana la del usuario). */
  readonly userClass = input('', { alias: 'class' });
  /** Clases de los paneles. */
  readonly panelClass = input('');

  /** Uso interno (lo lee `<mimi-tab>` para su índice y los valores repetidos). */
  readonly tabs = contentChildren(MIMI_TAB);

  private warnedMissing = false;
  /** Uso interno: aviso en desarrollo de un `<mimi-tab>` sin `value` cuyo valor no sale limpio del label. */
  warnMissingValue(label: string, value: string): void {
    if (!isDevMode() || this.warnedMissing) return;
    this.warnedMissing = true;
    console.warn(
      `[Mimi] Tabs: <mimi-tab label="${label}"> no tiene value y su label no da un valor único: ` +
        `usa «${value}». Pon value="…" en la pestaña.`,
    );
  }
  private readonly labels = contentChildren(MimiTabLabel);
  private readonly list = viewChild<ElementRef<HTMLElement>>('list');

  /** Sube para recrear el `ngTabList` (choque 2). */
  protected readonly generation = signal(0);
  /** Pestañas con etiqueta propia sin texto visible: `label` es su nombre accesible. */
  protected readonly iconOnly = signal<ReadonlySet<MimiTabLike>>(new Set());

  private readonly firstEnabled = computed(() =>
    this.tabs().find((tab) => tab.value() && !tab.disabled()),
  );

  /** La pestaña que se muestra: la del valor si existe; si no, la primera habilitada. */
  protected readonly painted = computed(() => {
    const value = this.value();
    return value && this.tabs().some((tab) => tab.value() === value)
      ? value
      : this.firstEnabled()?.value();
  });
  protected readonly paintedIndex = computed(() =>
    this.tabs().findIndex((tab) => tab.value() === this.painted()),
  );

  private readonly variants = computed(() => ({
    variant: this.variant(),
    orientation: this.orientation(),
  }));
  protected readonly containerClasses = computed(() =>
    cn(
      containerVariants(this.variants()),
      // Una fila que se desplaza corta el área táctil de `mimi-touch`: con el dedo, crece hasta 44 px.
      this.fit()?.scrolls &&
        (this.variant() === 'pill'
          ? 'pointer-coarse:[--mimi-tabs-tap:2.25rem]'
          : 'pointer-coarse:[--mimi-tabs-tap:2.75rem]'),
      this.userClass(),
    ),
  );
  protected readonly indicatorClasses = computed(() => indicatorVariants(this.variants()));
  // Con cn(): la vertical cambia `justify-center` por `justify-start` (sin él, quedaban las dos y
  // ganaba la que va después en el CSS).
  protected readonly tabClasses = computed(() => cn(tabVariants(this.variants())));
  // Sin outline-none: en Tailwind 4 pone --tw-outline-style en none y anula el anillo de foco.
  // Las clases de cada orientación, completas (no variantes encadenadas: selectores largos).
  protected readonly tablistClasses = computed(() =>
    cn(
      this.orientation() === 'vertical'
        ? 'grid grid-rows-[repeat(var(--mimi-tabs-count),minmax(0,1fr))]'
        : 'grid grid-cols-[repeat(var(--mimi-tabs-count),minmax(max-content,1fr))]',
      'rounded-[inherit]',
      // Con todas deshabilitadas, el foco queda en la fila (aria).
      buttonFocusStyles,
    ),
  );
  /**
   * Con nombres que no caben en columnas iguales, cada pestaña mide lo que pide el suyo (más lo que
   * sobre, repartido) y el indicador sigue estas medidas; si ni así caben, la fila se desplaza.
   * `null`: columnas iguales, sin medir nada.
   */
  protected readonly fit = signal<TabsFit | null>(null);
  protected readonly box = computed(() => this.fit()?.boxes[this.paintedIndex()]);

  protected readonly countClasses = COUNT_CLASSES;
  protected readonly panelClasses = computed(() =>
    cn(
      'px-0.5 py-1',
      this.orientation() === 'vertical' && 'min-w-0 flex-1',
      buttonFocusStyles,
      this.panelClass(),
    ),
  );

  /** El último valor que puso Mimi (no viene de fuera). */
  private known: string | undefined;
  private started = false;

  /** Sin valor, la primera habilitada (al iniciar y si vuelve a undefined). */
  private readonly defaultValue = effect(() => {
    const value = this.value();
    const first = this.firstEnabled()?.value();
    if (value !== undefined || first === undefined) return;
    untracked(() => this.set(first));
  });

  /** Valor desde fuera, o pestañas que cambian: recrear la fila si el foco no está dentro. */
  private readonly resync = effect(() => {
    const value = this.value();
    const tabs = this.tabs();
    untracked(() => {
      const external = value !== this.known;
      this.known = value;
      if (!this.started) {
        this.started = true;
        this.lastTabs = tabs;
        return;
      }
      if (!external && tabs === this.lastTabs) return;
      this.lastTabs = tabs;
      if (!this.focusInside(tabs)) this.generation.update((n) => n + 1);
    });
  });
  private lastTabs: readonly MimiTabLike[] | null = null;

  constructor() {
    afterRenderEffect({
      read: () => {
        const list = this.list()?.nativeElement;
        const tabs = this.tabs();
        if (!list) return;
        // Etiquetas propias sin texto visible (solo ícono): label pasa a ser el nombre.
        const iconOnly = new Set<MimiTabLike>();
        const buttons = Array.from(list.querySelectorAll<HTMLElement>('[role="tab"]'));
        for (const tab of tabs) {
          if (!this.labelFor(tab)) continue;
          const button = buttons.find((b) => b.getAttribute('data-value') === tab.value());
          const label = button?.querySelector('[data-slot="label"]');
          if (label && !label.textContent?.trim()) iconOnly.add(tab);
        }
        const before = untracked(this.iconOnly);
        if (iconOnly.size !== before.size || [...iconOnly].some((tab) => !before.has(tab))) {
          this.iconOnly.set(iconOnly);
        }
        if (isDevMode()) this.warn(tabs, iconOnly);
      },
    });
    afterRenderEffect({
      read: (onCleanup) => {
        const list = this.list()?.nativeElement;
        this.tabs();
        this.generation();
        if (!list || typeof ResizeObserver === 'undefined') return;
        if (this.orientation() === 'vertical') {
          this.fit.set(null);
          return;
        }
        const observer = new ResizeObserver(() => this.measure(list));
        observer.observe(list);
        for (const tab of list.querySelectorAll('[role="tab"]')) observer.observe(tab);
        onCleanup(() => observer.disconnect());
      },
    });
    // La elegida, a la vista en una fila que se desplaza (sin mover la página).
    afterRenderEffect({
      read: () => {
        const list = this.list()?.nativeElement;
        const tab = this.fit()?.scrolls
          ? list?.querySelectorAll<HTMLElement>('[role="tab"]')[this.paintedIndex()]
          : undefined;
        if (!list || !tab) return;
        const [view, item] = [list.getBoundingClientRect(), tab.getBoundingClientRect()];
        if (item.left < view.left) list.scrollLeft -= view.left - item.left + 4;
        else if (item.right > view.right) list.scrollLeft += item.right - view.right + 4;
      },
    });
  }

  /** Decide si las columnas son iguales y, si no, mide cada pestaña. */
  private measure(list: HTMLElement): void {
    const row = list.querySelector<HTMLElement>('[role="tablist"]');
    const tabs = Array.from(list.querySelectorAll<HTMLElement>('[role="tab"]'));
    if (!row || !tabs.length || !row.offsetWidth) return;
    row.style.gridTemplateColumns = '';
    row.style.removeProperty('--mimi-tabs-air');
    const widths = tabs.map((tab) => tab.offsetWidth);
    if (Math.max(...widths) - Math.min(...widths) <= 1 && row.scrollWidth <= row.clientWidth) {
      this.fit.set(null);
      return;
    }
    // Lo que sobra se reparte: el mismo aire alrededor de cada nombre.
    row.style.gridTemplateColumns = `repeat(${tabs.length}, minmax(max-content, auto))`;
    row.style.setProperty('--mimi-tabs-air', '4px');
    // Desde el borde donde empieza la fila; el lado lo pone el CSS, así que vale si `dir` cambia.
    const rtl = getComputedStyle(row).direction === 'rtl';
    const start = (tab: HTMLElement) => tab.offsetLeft + (rtl ? tab.offsetWidth : 0);
    this.fit.set({
      boxes: tabs.map((tab) => ({
        x: Math.abs(start(tab) - start(tabs[0])),
        width: tab.offsetWidth,
      })),
      scrolls: row.scrollWidth > row.clientWidth,
    });
  }

  protected labelFor(tab: MimiTabLike): TemplateRef<unknown> | undefined {
    return this.labels().find((label) => label.value() === tab.value())?.template;
  }

  /** Lo que aria elige con el teclado. Solo se toma si es una pestaña habilitada que existe. */
  protected fromAria(value: string | undefined): void {
    const tab = this.tabs().find((t) => t.value() === value);
    if (tab && !tab.disabled()) this.set(tab.value());
  }

  /**
   * Clic, Enter o Espacio en una pestaña. aria no emite nada si es la que ya pinta (la que se
   * muestra mientras se espera otro valor): Mimi toma la elección.
   */
  protected choose(event: Event): void {
    const button = (event.target as Element | null)?.closest('[role="tab"]');
    const value = button?.getAttribute('data-value');
    const tab = this.tabs().find((t) => t.value() === value);
    if (tab && !tab.disabled()) this.set(tab.value());
  }

  private set(value: string): void {
    this.known = value;
    this.value.set(value);
  }

  /** El foco está en una pestaña que sigue existiendo. */
  private focusInside(tabs: readonly MimiTabLike[]): boolean {
    const active = this.document.activeElement;
    const list = this.list()?.nativeElement;
    if (!active || !list?.contains(active)) return false;
    const focused = active.closest('[role="tab"]')?.getAttribute('data-value');
    return focused === null || focused === undefined || tabs.some((t) => t.value() === focused);
  }

  private warned = false;
  private warn(tabs: readonly MimiTabLike[], iconOnly: ReadonlySet<MimiTabLike>): void {
    if (this.warned) return;
    const values = tabs.map((tab) => tab.value());
    const problems = [
      values.some((value) => !value) && 'una pestaña tiene el valor vacío',
      values.some((value, i) => values.indexOf(value) !== i) && 'hay valores repetidos',
      [...iconOnly].some((tab) => !tab.label()) &&
        'una pestaña sin texto visible no tiene label (su nombre accesible)',
    ].filter(Boolean);
    if (!problems.length) return;
    this.warned = true;
    console.warn(`[Mimi] Tabs: ${problems.join('; ')}.`);
  }
}

/** Todas las piezas de Tabs, para importarlas juntas. */
export const MimiTabsImports = [MimiTabs, MimiTab, MimiTabElement, MimiTabLabel] as const;
