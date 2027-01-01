import { Directionality } from '@angular/cdk/bidi';
import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  DestroyRef,
  Directive,
  ElementRef,
  Injector,
  TemplateRef,
  afterNextRender,
  afterRenderEffect,
  booleanAttribute,
  computed,
  contentChild,
  inject,
  input,
  isDevMode,
  linkedSignal,
  model,
  output,
  signal,
  untracked,
  viewChild,
  viewChildren,
} from '@angular/core';
import type { FormValueControl } from '@angular/forms/signals';
import { MIMI_CHECKBOX_BOX_STYLES } from '@/components/ui/utils/checkbox-box';
import { cn } from '@/components/ui/utils/cn';
import { MimiOutlet } from '@/components/ui/utils/outlet';
import { MimiListPill, listPillStyles } from '@/components/ui/utils/list-pill';
import { MimiSized } from '@/components/ui/utils/size';
import {
  MIMI_FIELD_CONTROL,
  type MimiFieldControl,
  injectFieldState,
} from '@/components/ui/utils/field-state';
import { MIMI_TREE_TEXT } from './tree-texts';

/*
 * Tree (prefijo de tokens `tree`, spec 13).
 *
 * Patrón «Tree View» de la APG con foco itinerante (una sola parada de Tab): filas planas con
 * `aria-level`, `aria-setsize` y `aria-posinset`. Base propia: el `ngTree` de
 * @angular/aria no tiene casillas con estado parcial ni carga diferida, que pide el diseño;
 * `Directionality` del cdk invierte ← → en RTL.
 *
 * Simple: un nodo con hijos se abre o cierra y una hoja se elige (`aria-selected`). Múltiple
 * (`multiple`): casillas con estado parcial en el `aria-checked` del nodo; la casilla se dibuja
 * con los estilos de Checkbox, sin un control enfocable dentro del nodo.
 */

/** Un nodo del árbol. `id` es único en todo el árbol y es lo que lleva `value`. */
export interface MimiTreeNode<T = unknown> {
  id: string;
  label: string;
  /** Hijos ya conocidos. */
  children?: MimiTreeNode<T>[];
  /** Tiene hijos que se piden al abrirlo con `loadChildren` (carga diferida). */
  hasChildren?: boolean;
  /** Dato secundario a la derecha (tamaño, cantidad…), en letra monoespaciada. */
  meta?: string;
  /** Se puede enfocar y abrir, pero no elegir ni marcar. */
  disabled?: boolean;
  /** Lo que quieras llevar con el nodo (lo recibe la plantilla). */
  data?: T;
}

/** Contexto de `<ng-template mimiTreeNode let-node>`. */
export interface MimiTreeNodeContext<T = unknown> {
  $implicit: MimiTreeNode<T>;
  /** Nivel, desde 1. */
  level: number;
  expanded: boolean;
  /** Elegido (simple) o marcado (múltiple). */
  selected: boolean;
}

/**
 * Contenido propio de cada nodo (ícono, texto, datos); reemplaza a la etiqueta y `meta`:
 *
 * ```html
 * <ng-template mimiTreeNode let-node let-expanded="expanded">…</ng-template>
 * ```
 */
@Directive({ selector: 'ng-template[mimiTreeNode]' })
// `any` por defecto: el tipo de `nodes` no llega al `ng-template` (Angular no lo infiere), y con
// `unknown` la plantilla del usuario no podría leer `node.data.algo` con strictTemplates.
export class MimiTreeNodeTemplate<T = any> {
  readonly template = inject<TemplateRef<MimiTreeNodeContext<T>>>(TemplateRef);

  static ngTemplateContextGuard<T>(
    _dir: MimiTreeNodeTemplate<T>,
    ctx: unknown,
  ): ctx is MimiTreeNodeContext<T> {
    return true;
  }
}

type CheckState = 'checked' | 'unchecked' | 'indeterminate';
type LoadStatus = 'loading' | 'error';

/** Una fila visible: un nodo o el estado de la carga de los hijos de un nodo. */
interface Row<T> {
  kind: 'node' | LoadStatus;
  node: MimiTreeNode<T>;
  level: number;
  parent: MimiTreeNode<T> | null;
  setsize: number;
  posinset: number;
  expandable: boolean;
  expanded: boolean;
}

/** Con más filas que estas, solo se pintan las que se ven (0.13.0), como en las listas. */
const LARGE = 150;
/** Las filas de cada parte. Se pintan las que se ven, una más a cada lado y la de la activa. */
const PART_SIZE = 30;

/** El hueco que ocupa el lugar de unas filas que no se pintan. */
interface Gap {
  kind: 'gap';
  /** Su orden entre los huecos: lo identifica al volver a pintar. */
  order: number;
  count: number;
  height: string;
}

/** Lo que miden unas filas seguidas: `nodes` nodos y `states` filas de carga o error. */
const gapHeight = (nodes: number, states: number) =>
  `calc(${nodes} * (var(--mimi-tree-row-h, var(--mimi-tree-row-height, 32px)) + 1px) + ${states} * (1.75rem + 1px) - 1px)`;

/** La sangría de cada nivel: la tuya o la del tema. */
const STEP = 'var(--mimi-tree-indent, var(--mimi-tree-step, 18px))';

/**
 * Las líneas de nivel (0.11.1): una por antepasado, bajo su flecha, de `--mimi-tree-level` sangrías
 * de ancho. Van en un `::before` y no en el fondo de la fila: su radio las cortaría. Sin
 * `--mimi-tree-guide` («Simple») no se ven.
 */
const GUIDES = cn(
  'relative before:pointer-events-none before:absolute before:-top-px before:bottom-0 before:start-[calc(var(--mimi-tree-start,6px)_+_var(--mimi-tree-caret,16px)/2_-_0.5px)]',
  'before:w-[calc(var(--mimi-tree-level)_*_var(--mimi-tree-indent,var(--mimi-tree-step,18px)))] rtl:before:-scale-x-100',
  'before:bg-[repeating-linear-gradient(to_right,var(--mimi-tree-guide,transparent)_0_1px,transparent_1px_var(--mimi-tree-indent,var(--mimi-tree-step,18px)))]',
);

/** Quita acentos y pasa a minúsculas, para la búsqueda por la primera letra. */
const fold = (text: string) => text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

/**
 * Árbol: `<mimi-tree [nodes]="nodos" [(value)]="elegido" aria-label="Archivos" />`.
 *
 * - `value`: el id elegido (`string | null`) o, con `multiple`, los ids marcados (`string[]`).
 * - `expanded`: los ids abiertos (`[(expanded)]`).
 * - `loadChildren`: pide los hijos de un nodo con `hasChildren` la primera vez que se abre.
 *
 * Implementa `FormValueControl`: funciona con `[formField]`, `formControlName` y `[(ngModel)]`.
 */
@Component({
  selector: 'mimi-tree',
  // mimi-form-field lo encuentra por este token: le pone el nombre, la ayuda y el error.
  providers: [{ provide: MIMI_FIELD_CONTROL, useExisting: MimiTree }],
  hostDirectives: [{ directive: MimiSized, inputs: ['size'] }],
  imports: [MimiOutlet, MimiListPill],
  template: `
    <div
      #tree
      role="tree"
      [attr.aria-label]="ariaLabel() || null"
      [attr.aria-labelledby]="ariaLabelledby() || null"
      [attr.aria-describedby]="ariaDescribedby() || null"
      [attr.aria-disabled]="disabled() || null"
      [attr.aria-invalid]="showInvalid() || null"
      [attr.aria-required]="required() || null"
      [attr.aria-busy]="busy() || null"
      [attr.aria-multiselectable]="multiple() || null"
      class="flex flex-col gap-px outline-none"
      [class]="pillStyles"
      [mimiListPill]="pillMode()"
      [style.--mimi-row-enter-opacity]="still() ? 1 : null"
      [style.--mimi-row-enter-from]="still() ? 'none' : null"
      (keydown)="onKeydown($event)"
      (focusin)="onFocusin($event)"
      (focusout)="onFocusout($event)"
    >
      @for (row of lines(); track row.kind === 'gap' ? row.order : row.kind + ':' + row.node.id) {
        @if (row.kind === 'gap') {
          <div
            #item
            aria-hidden="true"
            data-slot="gap"
            class="shrink-0"
            [style.height]="row.height"
          ></div>
        } @else if (row.kind === 'node') {
          <div
            #item
            role="treeitem"
            [attr.data-id]="row.node.id"
            [attr.aria-level]="row.level"
            [attr.aria-setsize]="row.setsize"
            [attr.aria-posinset]="row.posinset"
            [attr.aria-expanded]="row.expandable ? row.expanded : null"
            [attr.aria-selected]="ariaSelected(row)"
            [attr.aria-checked]="multiple() ? ariaChecked(row.node) : null"
            [attr.aria-disabled]="row.node.disabled || null"
            [attr.aria-busy]="status().get(row.node.id) === 'loading' || null"
            [attr.data-state]="rowState(row)"
            [attr.data-disabled]="row.node.disabled || null"
            [attr.data-selected]="!multiple() && value() === row.node.id ? '' : null"
            [attr.tabindex]="disabled() ? null : row.node.id === tabStop() ? 0 : -1"
            [class]="rowClasses"
            [style.--mimi-tree-level]="row.level - 1"
            [style.padding-inline-start]="indentOf(row.level)"
            (click)="onRowClick(row, $event)"
            (focus)="activeId.set(row.node.id)"
          >
            <span
              aria-hidden="true"
              data-slot="chevron"
              class="inline-flex size-[var(--mimi-tree-caret,1rem)] shrink-0 items-center justify-center text-muted-foreground transition-transform duration-[var(--mimi-tree-turn,200ms)] ease-[var(--mimi-ease-spring,cubic-bezier(.2,.8,.2,1))] in-data-[selected]:text-current motion-reduce:transition-none rtl:-scale-x-100"
              [class.invisible]="!row.expandable"
              [class.rotate-90]="row.expanded && status().get(row.node.id) !== 'loading'"
              (click)="onChevronClick(row, $event)"
            >
              @if (status().get(row.node.id) === 'loading') {
                <!-- Lucide loader-circle -->
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  class="size-3.5 animate-spin motion-reduce:animate-none"
                >
                  <path d="M21 12a9 9 0 1 1-6.219-8.56" />
                </svg>
              } @else {
                <!-- Lucide chevron-right -->
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  class="size-3.5"
                >
                  <path d="m9 18 6-6-6-6" />
                </svg>
              }
            </span>
            @if (multiple()) {
              <span
                aria-hidden="true"
                data-slot="checkbox"
                [class]="boxClasses"
                [attr.data-state]="checkStates().get(row.node.id)"
              >
                @switch (checkStates().get(row.node.id)) {
                  @case ('checked') {
                    <!-- Lucide check -->
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="3"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      class="size-3"
                    >
                      <path d="M20 6 9 17l-5-5" />
                    </svg>
                  }
                  @case ('indeterminate') {
                    <!-- Lucide minus -->
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="3"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      class="size-3"
                    >
                      <path d="M5 12h14" />
                    </svg>
                  }
                }
              </span>
            }
            @if (nodeTemplate(); as custom) {
              <ng-container
                [mimiOutlet]="custom.template"
                [mimiOutletContext]="{
                  $implicit: row.node,
                  level: row.level,
                  expanded: row.expanded,
                  selected: isSelected(row.node),
                }"
              />
            } @else {
              <span class="min-w-0 flex-1 truncate">{{ row.node.label }}</span>
              @if (row.node.meta) {
                <span
                  class="font-mono text-[0.6875rem] text-muted-foreground in-data-[selected]:text-current"
                  >{{ row.node.meta }}</span
                >
              }
            }
          </div>
        } @else {
          <div
            #item
            aria-hidden="true"
            [attr.data-slot]="row.kind === 'loading' ? 'loading' : 'error'"
            [class]="statusClasses"
            [class.text-destructive-soft-foreground]="row.kind === 'error'"
            [style.--mimi-tree-level]="row.level - 1"
            [style.padding-inline-start]="statusIndent(row.level)"
          >
            @if (row.kind === 'loading') {
              <span
                class="h-[9px] w-[120px] animate-mimi-pulse rounded-[4px] bg-muted motion-reduce:animate-none"
              ></span>
              {{ text.loading }}
            } @else {
              {{ text.loadError }}
            }
          </div>
        }
      }
    </div>
    <span class="sr-only" role="status">{{ announcement() }}</span>
  `,
  host: {
    '[class]': 'classes()',
    '[attr.data-multiple]': 'multiple() || null',
    '[attr.data-disabled]': 'disabled() || null',
    '[attr.data-readonly]': 'readonly() ? "" : null',
    '[attr.data-invalid]': 'showInvalid() ? "" : null',
    // aria-* van al elemento con role="tree".
    '[attr.aria-label]': 'null',
    '[attr.aria-labelledby]': 'null',
    '[attr.aria-describedby]': 'null',
    '(window:beforeprint)': 'paintAll(true)',
    '(window:afterprint)': 'paintAll(false)',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MimiTree<T = unknown>
  implements FormValueControl<string | null | string[]>, MimiFieldControl
{
  /** Los nodos de primer nivel. */
  readonly nodes = input<MimiTreeNode<T>[]>([]);
  /** El id elegido (simple) o los ids marcados (`multiple`). */
  readonly value = model<string | null | string[]>(null);
  /** Selección múltiple con casillas y estado parcial. */
  readonly multiple = input(false, { transform: booleanAttribute });
  /** Los ids de los nodos abiertos. */
  readonly expanded = model<string[]>([]);
  /** Pide los hijos de un nodo con `hasChildren` (sin `children`) la primera vez que se abre. */
  readonly loadChildren = input<(node: MimiTreeNode<T>) => Promise<MimiTreeNode<T>[]>>();
  readonly disabled = input(false, { transform: booleanAttribute });
  /**
   * Solo lectura: se recorre y se abre, pero no cambia lo elegido. Sin `aria-readonly`: ARIA no lo
   * admite en un árbol.
   */
  readonly readonly = input(false, { transform: booleanAttribute });
  /** Los pasa el formulario. Se muestra el error si es inválido y se tocó o modificó. */
  readonly invalid = input(false, { transform: booleanAttribute });
  readonly touched = input(false, { transform: booleanAttribute });
  readonly dirty = input(false, { transform: booleanAttribute });
  readonly required = input(false, { transform: booleanAttribute });
  readonly ariaLabel = input<string>(undefined, { alias: 'aria-label' });
  readonly ariaLabelledby = input<string>(undefined, { alias: 'aria-labelledby' });
  /** Ids de textos que describen el control: se suman a los propios y a los de Form Field. */
  readonly ariaDescribedby = input<string>(undefined, { alias: 'aria-describedby' });
  readonly userClass = input('', { alias: 'class' });

  /** Se emite cuando el foco sale del árbol: marca el control como tocado. */
  readonly touch = output<void>();

  protected readonly text = inject(MIMI_TREE_TEXT);
  private readonly dir = inject(Directionality, { optional: true });
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly injector = inject(Injector);
  private readonly changes = inject(ChangeDetectorRef);
  /** Una carga diferida que termina después de destruirse no escribe señales. */
  private destroyed = false;
  private readonly markDestroyed = inject(DestroyRef).onDestroy(() => (this.destroyed = true));
  protected readonly nodeTemplate = contentChild(MimiTreeNodeTemplate);
  private readonly items = viewChildren<ElementRef<HTMLElement>>('item');
  private readonly tree = viewChild.required<ElementRef<HTMLElement>>('tree');

  /** Estado del formulario, con los errores, para el mensaje de mimi-form-field. */
  readonly fieldState = injectFieldState();
  /** El `role="tree"`: mimi-form-field le pone el nombre y el aria-describedby del mensaje. */
  get controlElement(): HTMLElement {
    return this.tree().nativeElement;
  }
  /** Con otro campo en el mismo mimi-form-field (un filtro), la etiqueta es del otro. */
  readonly companion = true;
  /** Error visible (inválido y tocado o modificado). Lo lee también mimi-form-field. */
  readonly showInvalid = computed(() => this.invalid() && (this.touched() || this.dirty()));

  /** Hijos cargados con `loadChildren`, por id del padre. */
  private readonly loaded = signal(new Map<string, MimiTreeNode<T>[]>());
  /** Nodos cargando o con error. */
  protected readonly status = signal(new Map<string, LoadStatus>());
  /** El nodo con el foco itinerante. */
  protected readonly activeId = signal<string | null>(null);
  protected readonly announcement = signal('');

  protected readonly busy = computed(() => [...this.status().values()].includes('loading'));

  protected readonly classes = computed(() =>
    cn(
      // Las filas son píldoras y el radio de la caja sale de ellas (`mimi-list-shape`). Con `!`:
      // `[data-size]` del tema pone el alto de las listas en este mismo elemento.
      'mimi-list-shape [--mimi-list-h:var(--mimi-tree-row-h)]!',
      'flex flex-col rounded-[var(--mimi-list-panel-radius,var(--mimi-radius-card))] border-[length:var(--mimi-border-width,1px)] border-border bg-[color:var(--mimi-tree-bg,var(--mimi-card))] p-[var(--mimi-tree-padding,6px)] text-[length:var(--mimi-tree-text,var(--mimi-tree-font-size,0.84375rem))] text-card-foreground shadow-neutral',
      // Deshabilitado entero: la misma opacidad que los demás controles (field-styles, 12/11/2026).
      'data-disabled:opacity-[var(--mimi-disabled-opacity,0.5)]',
      // El borde de error de los campos.
      this.showInvalid() && 'border-[color:var(--mimi-input-error,var(--mimi-destructive))]',
      this.userClass(),
    ),
  );

  protected readonly rowClasses = cn(
    GUIDES,
    'flex h-[var(--mimi-tree-row-h,var(--mimi-tree-row-height,32px))] cursor-pointer items-center gap-[var(--mimi-tree-gap,0.375rem)] rounded-[var(--mimi-tree-row-radius,var(--mimi-list-radius,var(--mimi-radius-sm)))] pe-[var(--mimi-tree-pe,0.5rem)] text-foreground outline-none select-none',
    // Los dos fondos: los pinta la píldora con estos colores; sin ella, la fila.
    '[--mimi-pill-bg:var(--mimi-tree-hover,var(--mimi-highlight-bg,var(--mimi-accent)))] [--mimi-pill-selected:var(--mimi-tree-selected,var(--mimi-selected-bg,var(--mimi-primary-subtle)))]',
    // Las filas nuevas entran desde arriba en «Mimi» (`--mimi-row-enter`).
    'transition-[background-color,box-shadow,opacity,translate] duration-[var(--mimi-row-enter,150ms)] motion-reduce:transition-none starting:[opacity:var(--mimi-row-enter-opacity,1)] starting:[translate:var(--mimi-row-enter-from,0_0)]',
    // Con un tema que pinta lo elegido de un color sólido: los textos tenues de dentro y sin trama.
    'data-[selected]:[--mimi-hover-pattern:none] data-[selected]:[--mimi-ring-here:var(--mimi-selected-muted)] data-[selected]:[--mimi-ring-width-here:var(--mimi-selected-ring-width)] data-[selected]:[--mimi-muted-here:var(--mimi-selected-muted)] data-[selected]:[--mimi-primary-text:var(--mimi-selected-muted)]',
    'not-in-data-disabled:hover:bg-[image:var(--mimi-hover-pattern,none)] hover:[background-size:var(--mimi-pattern-size,auto)]',
    'not-in-data-disabled:hover:bg-[color:var(--mimi-pill-paint,var(--mimi-pill-bg))] in-data-disabled:cursor-not-allowed',
    'focus-visible:shadow-[shadow:inset_0_0_0_var(--mimi-ring-width-here,calc(var(--mimi-focus-ring-width,3px)_-_1px))_var(--mimi-ring-here,var(--mimi-ring))]',
    // Elegido (decidido por el usuario, 12/11/2026): fondo suave de la marca y texto de la marca;
    // el anillo queda solo para el foco de teclado (`focus-visible`).
    'data-[selected]:bg-[color:var(--mimi-pill-paint,var(--mimi-pill-selected))] data-[selected]:font-semibold data-[selected]:text-[color:var(--mimi-tree-selected-fg,var(--mimi-selected-fg,var(--mimi-primary)))]',
    'not-focus-visible:data-[selected]:shadow-[shadow:var(--mimi-pill-edge,var(--mimi-selected-shadow,0_0_transparent))]',
    // En alto contraste se pierden los fondos y las sombras: el foco, con contorno, y lo elegido, con
    // borde (y el foco, por dentro de él).
    'forced-colors:focus-visible:[outline:2px_solid_Highlight] forced-colors:focus-visible:outline-offset-[-2px]',
    'forced-colors:data-[selected]:border-[length:calc(var(--mimi-border-width,1px)*2)] forced-colors:data-[selected]:border-[color:Highlight] forced-colors:data-[selected]:focus-visible:outline-offset-[-5px]',
    'data-[disabled]:cursor-not-allowed data-[disabled]:opacity-[var(--mimi-disabled-opacity,0.5)] data-[disabled]:hover:bg-transparent',
    'in-data-[multiple]:gap-2',
  );
  protected readonly statusClasses = cn(
    GUIDES,
    'flex h-7 items-center gap-2 pe-2 text-[0.78125rem] text-muted-foreground',
  );
  protected readonly pillStyles = listPillStyles;

  /** Uno elegido: la píldora vuelve a él. Varios: solo sigue al ratón y al teclado. */
  protected readonly pillMode = computed(() =>
    this.disabled() ? null : this.multiple() ? 'fade' : 'return',
  );

  protected readonly boxClasses = MIMI_CHECKBOX_BOX_STYLES;

  /** Los hijos de un nodo: los suyos o los cargados. `null`: todavía no se conocen. */
  private childrenOf(node: MimiTreeNode<T>): MimiTreeNode<T>[] | null {
    return node.children ?? this.loaded().get(node.id) ?? null;
  }

  private isExpandable(node: MimiTreeNode<T>): boolean {
    const children = this.childrenOf(node);
    return children ? children.length > 0 : !!node.hasChildren;
  }

  /** Padre de cada nodo conocido (cargados incluidos). */
  private readonly parents = computed(() => {
    const parents = new Map<string, MimiTreeNode<T> | null>();
    const walk = (nodes: MimiTreeNode<T>[], parent: MimiTreeNode<T> | null) => {
      for (const node of nodes) {
        if (isDevMode() && parents.has(node.id)) {
          console.warn(
            `[Mimi] Tree: el id "${node.id}" está repetido; cada nodo necesita uno único.`,
          );
        }
        parents.set(node.id, parent);
        const children = node.children ?? this.loaded().get(node.id);
        if (children) walk(children, node);
      }
    };
    walk(this.nodes(), null);
    return parents;
  });

  private readonly expandedSet = computed(() => new Set(this.expanded()));

  /** Las filas visibles, en orden. */
  protected readonly rows = computed(() => {
    const rows: Row<T>[] = [];
    const expanded = this.expandedSet();
    const status = this.status();
    const walk = (nodes: MimiTreeNode<T>[], level: number, parent: MimiTreeNode<T> | null) => {
      nodes.forEach((node, index) => {
        const expandable = this.isExpandable(node);
        const open = expandable && expanded.has(node.id);
        rows.push({
          kind: 'node',
          node,
          level,
          parent,
          setsize: nodes.length,
          posinset: index + 1,
          expandable,
          expanded: open,
        });
        if (!open) return;
        const children = this.childrenOf(node);
        const state = status.get(node.id);
        if (state) rows.push({ ...rows[rows.length - 1], kind: state, level: level + 1 });
        else if (children) walk(children, level + 1, node);
      });
    };
    walk(this.nodes(), 1, null);
    return rows;
  });

  private readonly nodeRows = computed(() => this.rows().filter((row) => row.kind === 'node'));

  // ── Un árbol largo: solo las filas que se ven ────────────────────────────────────────

  private readonly large = computed(() => this.rows().length > LARGE);
  /** La primera y la última parte que se ven. */
  private readonly inView = signal(
    { from: 0, to: 0 },
    {
      equal: (a, b) => a.from === b.from && a.to === b.to,
    },
  );
  /** El último nodo con el foco dentro (un campo de tu plantilla): sigue pintado aunque no se vea. */
  private readonly holds = signal<string | null>(null);
  /** Se imprime: todas. */
  private readonly all = signal(false);
  /**
   * Las filas que se pintan al desplazar el árbol, o que suben al cerrar una rama, no entran con el
   * movimiento de las nuevas.
   */
  protected readonly still = linkedSignal<Row<T>[], boolean>({
    source: this.rows,
    computation: (rows, previous) =>
      rows.length > LARGE && !!previous && rows.length < previous.source.length,
  });

  /** Lo que se pinta: las filas o, si son muchas, las que se ven y un hueco por las demás. */
  protected readonly lines = computed<(Row<T> | Gap)[]>(() => {
    const rows = this.rows();
    if (!this.large() || this.all()) return rows;
    const { from, to } = this.inView();
    const kept = [this.tabStop(), this.holds()].map((id) =>
      Math.floor(rows.findIndex((row) => row.node.id === id) / PART_SIZE),
    );
    // La última, siempre: con campos en las filas, Mayús+Tab desde fuera entra en la última.
    kept.push(Math.floor((rows.length - 1) / PART_SIZE));
    const lines: (Row<T> | Gap)[] = [];
    let order = 0;
    let nodes = 0;
    let states = 0;
    const close = () => {
      const count = nodes + states;
      if (count)
        lines.push({ kind: 'gap', order: order++, count, height: gapHeight(nodes, states) });
      nodes = states = 0;
    };
    rows.forEach((row, index) => {
      const part = Math.floor(index / PART_SIZE);
      if ((part >= from - 1 && part <= to + 1) || kept.includes(part)) {
        close();
        lines.push(row);
      } else if (row.kind === 'node') nodes++;
      else states++;
    });
    close();
    return lines;
  });

  constructor() {
    // Con otras filas, enseguida (antes de que el navegador pinte)…
    afterRenderEffect({
      read: () => {
        this.rows();
        untracked(() => this.measure());
      },
    });
    // …al desplazar lo que lo contiene, con tiempo; y cuando se llega a ver un hueco por lo que sea:
    // cambia de tamaño una caja de fuera, se muestra una pestaña.
    afterRenderEffect({
      read: (onCleanup) => {
        if (!this.large()) return;
        const { ownerDocument } = this.host.nativeElement;
        const scroll = (event: Event) => {
          if ((event.target as Node).contains(this.host.nativeElement)) this.measure();
        };
        ownerDocument.addEventListener('scroll', scroll, { capture: true, passive: true });
        onCleanup(() => ownerDocument.removeEventListener('scroll', scroll, { capture: true }));
      },
    });
    afterRenderEffect({
      read: (onCleanup) => {
        const lines = this.lines();
        if (!this.large() || typeof IntersectionObserver === 'undefined') return;
        const seen = new IntersectionObserver((entries) => {
          if (entries.some((entry) => entry.isIntersecting)) this.measure();
        });
        this.items().forEach(({ nativeElement }, i) => {
          if (lines[i]?.kind === 'gap') seen.observe(nativeElement);
        });
        onCleanup(() => seen.disconnect());
      },
    });
  }

  /** Qué partes se ven, contando lo que recortan las cajas de fuera y la ventana. */
  private measure(): void {
    const lines = this.lines();
    const items = this.items();
    if (!this.large() || items.length !== lines.length) return;
    const { body, defaultView } = this.host.nativeElement.ownerDocument;
    let top = 0;
    let bottom = defaultView?.innerHeight ?? 0;
    for (
      let box = this.tree().nativeElement.parentElement;
      box && box !== body;
      box = box.parentElement
    ) {
      if (getComputedStyle(box).overflowY === 'visible') continue;
      const rect = box.getBoundingClientRect();
      top = Math.max(top, rect.top);
      bottom = Math.min(bottom, rect.bottom);
    }
    let first = -1;
    let last = -1;
    let start = 0;
    lines.forEach((line, i) => {
      const count = line.kind === 'gap' ? line.count : 1;
      const box = items[i].nativeElement.getBoundingClientRect();
      if (box.bottom > top && box.top < bottom) {
        const at = (y: number) =>
          start + Math.min(count - 1, Math.floor((count * (y - box.top)) / box.height));
        if (first < 0) first = at(Math.max(top, box.top));
        last = at(Math.min(bottom, box.bottom));
      }
      start += count;
    });
    if (first < 0) return;
    const { from, to } = this.inView();
    this.inView.set({ from: Math.floor(first / PART_SIZE), to: Math.floor(last / PART_SIZE) });
    if (this.inView().from !== from || this.inView().to !== to) this.still.set(true);
  }

  /** El navegador imprime en cuanto terminan sus avisos: se pinta ya. */
  protected paintAll(all: boolean): void {
    if (!this.large()) return;
    this.all.set(all);
    this.changes.detectChanges();
  }

  /** Ids marcados (múltiple). No se llama `checked`: lo reserva `FormValueControl`. */
  private readonly checkedIds = computed(() => {
    const value = this.value();
    return new Set(Array.isArray(value) ? value : []);
  });

  /** Estado de la casilla de cada nodo conocido: los padres, según sus hijos. */
  protected readonly checkStates = computed(() => {
    const states = new Map<string, CheckState>();
    const checked = this.checkedIds();
    const visit = (node: MimiTreeNode<T>): CheckState => {
      const children = this.childrenOf(node);
      let state: CheckState;
      if (!children || children.length === 0) {
        state = checked.has(node.id) ? 'checked' : 'unchecked';
      } else {
        const childStates = children.map(visit);
        state = childStates.every((s) => s === 'checked')
          ? 'checked'
          : childStates.every((s) => s === 'unchecked')
            ? 'unchecked'
            : 'indeterminate';
      }
      states.set(node.id, state);
      return state;
    };
    this.nodes().forEach(visit);
    return states;
  });

  /**
   * El nodo con `tabindex="0"`: el activo o, si quedó oculto (se cerró su padre), su antepasado
   * visible más cercano; si no hay activo, el elegido o el primero.
   */
  protected readonly tabStop = computed(() => {
    const rows = this.nodeRows();
    const visible = new Set(rows.map((row) => row.node.id));
    let id = this.activeId();
    const parents = this.parents();
    while (id && !visible.has(id)) id = parents.get(id)?.id ?? null;
    if (id) return id;
    const value = this.value();
    if (typeof value === 'string' && visible.has(value)) return value;
    return rows[0]?.node.id ?? null;
  });

  protected ariaSelected(row: Row<T>): 'true' | 'false' | null {
    if (this.multiple() || row.expandable) return null;
    return this.value() === row.node.id ? 'true' : 'false';
  }

  protected ariaChecked(node: MimiTreeNode<T>): 'true' | 'false' | 'mixed' {
    const state = this.checkStates().get(node.id);
    return state === 'checked' ? 'true' : state === 'indeterminate' ? 'mixed' : 'false';
  }

  protected isSelected(node: MimiTreeNode<T>): boolean {
    return this.multiple()
      ? this.checkStates().get(node.id) === 'checked'
      : this.value() === node.id;
  }

  protected rowState(row: Row<T>): string {
    return row.expandable ? (row.expanded ? 'open' : 'closed') : 'leaf';
  }

  protected indentOf(level: number): string {
    return `calc(var(--mimi-tree-start, 6px) + ${level - 1} * ${STEP})`;
  }

  /** Fila de carga o error (en el nivel de los hijos): a la altura de su texto, como el diseño. */
  protected statusIndent(level: number): string {
    return `calc(var(--mimi-tree-start, 6px) + 2px + ${level - 1} * ${STEP} + var(--mimi-tree-caret, 16px) + 6px)`;
  }

  // ── Acciones ─────────────────────────────────────────────────────────────────────────

  private setExpanded(node: MimiTreeNode<T>, open: boolean): void {
    if (this.disabled()) return;
    const current = this.expandedSet();
    if (current.has(node.id) === open) {
      if (open && this.status().get(node.id) === 'error') void this.load(node);
      return;
    }
    this.expanded.set(
      open ? [...this.expanded(), node.id] : this.expanded().filter((id) => id !== node.id),
    );
    if (open) void this.load(node);
  }

  private toggleExpanded(node: MimiTreeNode<T>): void {
    this.setExpanded(node, !this.expandedSet().has(node.id));
  }

  /** Pide los hijos si hace falta (primera vez, o reintento tras un error). */
  private async load(node: MimiTreeNode<T>): Promise<void> {
    if (node.children || this.loaded().has(node.id) || !node.hasChildren) return;
    if (this.status().get(node.id) === 'loading') return;
    const loader = this.loadChildren();
    if (!loader) {
      if (isDevMode()) {
        console.warn(`[Mimi] Tree: el nodo "${node.id}" tiene hasChildren y no hay loadChildren.`);
      }
      return;
    }
    this.setStatus(node.id, 'loading');
    this.announcement.set(this.text.loading);
    try {
      const children = await loader(node);
      if (this.destroyed) return;
      this.loaded.update((map) => new Map(map).set(node.id, children));
      this.setStatus(node.id, null);
      this.announcement.set('');
      // Un padre marcado marca también lo que acaba de llegar.
      if (this.multiple() && this.checkedIds().has(node.id)) this.check(node, true);
    } catch {
      if (this.destroyed) return;
      this.setStatus(node.id, 'error');
      this.announcement.set(this.text.loadError);
    }
  }

  private setStatus(id: string, state: LoadStatus | null): void {
    this.status.update((map) => {
      const next = new Map(map);
      if (state) next.set(id, state);
      else next.delete(id);
      return next;
    });
  }

  /** Marca o desmarca un nodo y lo cargado debajo, y recalcula sus antepasados. */
  private check(node: MimiTreeNode<T>, on: boolean): void {
    const ids = new Set(this.checkedIds());
    const apply = (current: MimiTreeNode<T>) => {
      if (current !== node && current.disabled) return;
      if (on) ids.add(current.id);
      else ids.delete(current.id);
      this.childrenOf(current)?.forEach(apply);
    };
    apply(node);
    const parents = this.parents();
    for (let parent = parents.get(node.id); parent; parent = parents.get(parent.id)) {
      const children = this.childrenOf(parent) ?? [];
      if (children.length > 0 && children.every((child) => this.isChecked(child, ids))) {
        ids.add(parent.id);
      } else {
        ids.delete(parent.id);
      }
    }
    // En el orden del árbol, para que el valor sea estable.
    const order: string[] = [];
    const walk = (nodes: MimiTreeNode<T>[]) =>
      nodes.forEach((n) => {
        if (ids.has(n.id)) order.push(n.id);
        const children = this.childrenOf(n);
        if (children) walk(children);
      });
    walk(this.nodes());
    // Ids que ya no están en el árbol (de otra carga) se conservan al final.
    this.value.set([...new Set([...order, ...ids])]);
  }

  private isChecked(node: MimiTreeNode<T>, ids: Set<string>): boolean {
    const children = this.childrenOf(node);
    if (!children || children.length === 0) return ids.has(node.id);
    return children.every((child) => this.isChecked(child, ids));
  }

  /** Enter, Espacio o clic en la fila. */
  private activate(row: Row<T>, key: 'enter' | 'space' | 'click'): void {
    if (this.disabled() || row.node.disabled) return;
    const editable = !this.readonly();
    if (this.multiple()) {
      if (key === 'enter' && row.expandable) this.toggleExpanded(row.node);
      else if (editable) {
        this.check(row.node, this.checkStates().get(row.node.id) !== 'checked');
      }
      return;
    }
    if (row.expandable) this.toggleExpanded(row.node);
    else if (editable) this.value.set(row.node.id);
  }

  /** Enfoca la parada de Tab. Lo usa Signal Forms para llevar el foco al campo con error. */
  focus(options?: FocusOptions): void {
    const row = this.activeRow();
    if (row) row.focus(options);
    // Se acaba de elegir uno que no se veía: todavía no está pintado.
    else if (this.large()) this.focusActive(options);
  }

  private activeRow(): HTMLElement | undefined {
    const id = this.tabStop();
    return this.items().find(({ nativeElement }) => nativeElement.dataset['id'] === id)
      ?.nativeElement;
  }

  // ── Eventos ──────────────────────────────────────────────────────────────────────────

  protected onRowClick(row: Row<T>, event: MouseEvent): void {
    this.activeId.set(row.node.id);
    (event.currentTarget as HTMLElement).focus();
    this.activate(row, 'click');
  }

  /** El chevrón abre o cierra sin elegir ni marcar. */
  protected onChevronClick(row: Row<T>, event: MouseEvent): void {
    if (!row.expandable) return;
    event.stopPropagation();
    this.activeId.set(row.node.id);
    this.focusActive();
    if (!this.disabled()) this.toggleExpanded(row.node);
  }

  protected onFocusin(event: FocusEvent): void {
    const row = (event.target as Element).closest<HTMLElement>('[role="treeitem"]');
    this.holds.set(row?.dataset['id'] ?? null);
  }

  protected onFocusout(event: FocusEvent): void {
    const next = event.relatedTarget as Node | null;
    if (!next || !this.host.nativeElement.contains(next)) this.touch.emit();
  }

  protected onKeydown(event: KeyboardEvent): void {
    // Un campo o botón dentro de la plantilla del nodo se queda con sus teclas.
    const origin = event.target as Element | null;
    if (
      origin?.closest?.(
        'input, textarea, select, button, [contenteditable]:not([contenteditable="false"])',
      )
    ) {
      return;
    }
    const rows = this.nodeRows();
    const index = rows.findIndex((row) => row.node.id === this.tabStop());
    const row = rows[index];
    if (!row) return;
    const rtl = this.dir?.value === 'rtl';
    const forward = rtl ? 'ArrowLeft' : 'ArrowRight';
    const back = rtl ? 'ArrowRight' : 'ArrowLeft';
    let target: Row<T> | undefined;

    switch (event.key) {
      case 'ArrowDown':
        target = rows[index + 1];
        break;
      case 'ArrowUp':
        target = rows[index - 1];
        break;
      case 'Home':
        target = rows[0];
        break;
      case 'End':
        target = rows[rows.length - 1];
        break;
      case forward:
        if (row.expandable && !row.expanded) this.setExpanded(row.node, true);
        else if (row.expanded && rows[index + 1]?.parent === row.node) target = rows[index + 1];
        break;
      case back:
        if (row.expanded) this.setExpanded(row.node, false);
        else if (row.parent) target = rows.find((r) => r.node === row.parent);
        break;
      case 'Enter':
        this.activate(row, 'enter');
        break;
      case ' ':
        this.activate(row, 'space');
        break;
      case '*':
        for (const sibling of rows.filter((r) => r.parent === row.parent && r.expandable)) {
          this.setExpanded(sibling.node, true);
        }
        break;
      default: {
        if (event.key.length !== 1 || event.ctrlKey || event.metaKey || event.altKey) return;
        const letter = fold(event.key);
        const ordered = [...rows.slice(index + 1), ...rows.slice(0, index + 1)];
        target = ordered.find((r) => fold(r.node.label).startsWith(letter));
        if (!target) return;
      }
    }
    event.preventDefault();
    if (target) {
      this.activeId.set(target.node.id);
      this.focusActive();
    }
  }

  /** Lleva el foco al nodo activo después de renderizar (puede aparecer o moverse). */
  private focusActive(options?: FocusOptions): void {
    afterNextRender(() => this.activeRow()?.focus(options), { injector: this.injector });
  }
}

/** Todo lo que hace falta para usar el Tree: `imports: [MimiTreeImports]`. */
export const MimiTreeImports = [MimiTree, MimiTreeNodeTemplate] as const;
