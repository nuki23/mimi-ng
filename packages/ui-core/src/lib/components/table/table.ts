import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  Directive,
  ElementRef,
  afterRenderEffect,
  booleanAttribute,
  computed,
  inject,
  input,
  signal,
} from '@angular/core';
import { cn } from '@/components/ui/utils/cn';
import { MimiOutlet } from '@/components/ui/utils/outlet';
import { MimiSized } from '@/components/ui/utils/size';
import { MIMI_TABLE_CONFIG, type MimiTableMobile } from './table-config';
import type { MimiTableRow, MimiTableSortHandle } from './table-state';
import { MIMI_TABLE_CELL, MIMI_TABLE_HEAD, MIMI_TABLE_STACK } from './table-styles';

/*
 * Table: directivas de estilo sobre la `<table>` nativa, sin lógica, para
 * escribir tu HTML con `@for` y `@if` con el aspecto de Mimi (el de la Data Table, que usa estas
 * mismas clases). La lógica (orden, filtros, paginación, selección, expandir) está aparte, en
 * `mimiTableState`. Patrón «tabla» de la APG: la semántica es la nativa (`<th scope>`, `aria-sort`).
 * Tokens: los de Data Table (`--mimi-table-*`, spec 13); la escala de tamaños, `--mimi-table-row-h`
 * y `--mimi-table-head-h`.
 */

// Hasta la 0.12.0 estaban aquí: una Data Table modificada las importa de este archivo.
export {
  MIMI_TABLE_CELL,
  MIMI_TABLE_CELL_BG,
  MIMI_TABLE_HEAD,
  MIMI_TABLE_STACK,
} from './table-styles';

/** Botón de orden del encabezado (el de la Data Table). @internal */
export const MIMI_TABLE_SORT_BUTTON = cn(
  'relative mimi-touch inline-flex shrink-0 cursor-pointer items-center justify-center rounded-[var(--mimi-radius-sm)] border-0 bg-transparent text-muted-foreground',
  'mimi-transition hover:bg-accent hover:text-foreground',
  'focus-visible:outline-[length:calc(var(--mimi-focus-ring-width,3px)_-_1px)] focus-visible:outline-offset-[var(--mimi-focus-offset,2px)] focus-visible:outline-ring',
  '-ms-1.5 h-7 gap-[5px] px-1.5 [text-transform:var(--mimi-label-case,revert-layer)] text-[0.78125rem] font-semibold in-data-[sorted]:text-foreground',
);

/** Trazos de Lucide (ISC) de los íconos de orden. @internal */
export const MIMI_TABLE_SORT_ICON = {
  none: ['m7 15 5 5 5-5', 'm7 9 5-5 5 5'],
  asc: ['m5 12 7-7 7 7', 'M12 19V5'],
  desc: ['M12 5v14', 'm19 12-7 7-7-7'],
} as const;

/** Clases del modo `scroll` en el teléfono: sin cortes de línea y la primera columna fija. @internal */
export const MIMI_TABLE_SCROLL_CELL =
  'max-sm:whitespace-nowrap max-sm:first:sticky max-sm:first:start-0 max-sm:first:z-[1]';

/**
 * `<table mimiTable>`: ancho, bordes separados (para las celdas fijas) y el texto de la tabla.
 * `mobile` (`'scroll' | 'stack'`) dice cómo se ve en el teléfono; por defecto, el de
 * `provideMimiTable` (`scroll`). Con `scroll`, envuélvela en un contenedor con `overflow-x-auto`.
 */
@Directive({
  selector: 'table[mimiTable]',
  hostDirectives: [{ directive: MimiSized, inputs: ['size'] }],
  host: {
    '[class]': 'classes()',
    '[attr.data-mobile]': 'mode()',
    '[attr.role]': 'stack() ? "table" : null',
  },
})
export class MimiTable {
  readonly userClass = input('', { alias: 'class' });
  /** Cómo se ve en el teléfono (por debajo de 640 px). Sin valor, el de `provideMimiTable`. */
  readonly mobile = input<MimiTableMobile | undefined>(undefined);

  private readonly config = inject(MIMI_TABLE_CONFIG);
  private readonly host = inject<ElementRef<HTMLTableElement>>(ElementRef).nativeElement;
  readonly mode = computed<MimiTableMobile>(() => this.mobile() ?? this.config.table);
  readonly stack = computed(() => this.mode() === 'stack');

  protected readonly classes = computed(() =>
    cn(
      'w-full border-separate border-spacing-0 font-sans text-[length:var(--mimi-table-font-size,0.8125rem)] text-card-foreground tabular-nums',
      this.stack() && MIMI_TABLE_STACK.table,
      this.userClass(),
    ),
  );

  constructor() {
    // En `stack`, cada celda lleva el texto del encabezado de su columna en `data-label`; un
    // MutationObserver vuelve a etiquetar cuando cambian las filas (las pinta tu `@for`). Solo en el
    // teléfono: en una pantalla ancha esas etiquetas no se usan y no se vigila la tabla.
    const media = this.host.ownerDocument.defaultView?.matchMedia?.('(max-width: 639.98px)');
    const narrow = signal(media?.matches ?? true);
    const onMedia = () => {
      narrow.set(!!media?.matches);
      // Ya mismo: al imprimir en una hoja estrecha, un efecto llegaría tarde.
      if (media?.matches && this.stack()) mimiLabelCells(this.host);
    };
    media?.addEventListener('change', onMedia);
    let observer: MutationObserver | null = null;
    afterRenderEffect(() => {
      const label = this.stack() && narrow();
      if (observer && !label) mimiClearStackRoles(this.host);
      observer?.disconnect();
      observer = null;
      if (!label || typeof MutationObserver === 'undefined') return;
      mimiLabelCells(this.host);
      observer = new MutationObserver(() => mimiLabelCells(this.host));
      observer.observe(this.host, { childList: true, subtree: true, characterData: true });
    });
    inject(DestroyRef).onDestroy(() => {
      observer?.disconnect();
      media?.removeEventListener('change', onMedia);
    });
  }
}

/**
 * Pone en cada celda de datos el texto del encabezado de su columna (`data-label`), salvo en las
 * que traen el suyo (`mimiTd label`) y en las que ocupan varias columnas. @internal
 */
export function mimiLabelCells(table: HTMLTableElement): void {
  // Los roles de tabla, también en las filas y celdas sin directiva (la fila del encabezado suele
  // ser un `<tr>` sin `mimiTr`): marcados con `data-mimi-role` para quitarlos al salir de `stack`.
  for (const row of Array.from(table.rows)) {
    mimiSetRole(row, 'row');
    for (const cell of Array.from(row.cells)) {
      const header = cell.tagName === 'TH';
      const inHead = row.parentElement?.tagName === 'THEAD';
      mimiSetRole(
        cell,
        header
          ? inHead || cell.getAttribute('scope') !== 'row'
            ? 'columnheader'
            : 'rowheader'
          : 'cell',
      );
    }
  }
  const head = table.tHead?.rows[0];
  if (!head) return;
  const labels: string[] = [];
  for (const th of Array.from(head.cells)) {
    const text = th.textContent?.replace(/\s+/g, ' ').trim() ?? '';
    for (let i = 0; i < th.colSpan; i++) labels.push(text);
  }
  for (const body of Array.from(table.tBodies)) {
    for (const row of Array.from(body.rows)) {
      let column = 0;
      for (const cell of Array.from(row.cells)) {
        if (!cell.hasAttribute('data-label-own')) {
          const label = cell.colSpan === 1 ? labels[column] : '';
          if (label) {
            if (cell.getAttribute('data-label') !== label) cell.setAttribute('data-label', label);
          } else if (cell.hasAttribute('data-label')) {
            cell.removeAttribute('data-label');
          }
        }
        column += cell.colSpan;
      }
    }
  }
}

function mimiSetRole(el: Element, role: string): void {
  if (el.hasAttribute('role')) return;
  el.setAttribute('role', role);
  el.setAttribute('data-mimi-role', '');
}

/** Quita los roles que puso `mimiLabelCells` y las etiquetas automáticas. @internal */
export function mimiClearStackRoles(table: HTMLTableElement): void {
  for (const el of Array.from(table.querySelectorAll('[data-mimi-role]'))) {
    el.removeAttribute('role');
    el.removeAttribute('data-mimi-role');
  }
  for (const el of Array.from(table.querySelectorAll('[data-label]:not([data-label-own])'))) {
    el.removeAttribute('data-label');
  }
}

/** `<caption mimiCaption>`: el título visible de la tabla (su nombre accesible). */
@Directive({ selector: 'caption[mimiCaption]', host: { '[class]': 'classes()' } })
export class MimiCaption {
  readonly userClass = input('', { alias: 'class' });
  protected readonly classes = computed(() =>
    cn(
      'px-[var(--mimi-table-cell-px,10px)] py-2 text-start text-sm font-semibold',
      this.userClass(),
    ),
  );
}

/**
 * `<thead mimiThead>` (sin estilos propios: los lleva cada `th`; sirve de marca y para `class`). En
 * `stack`, oculto a la vista y presente para el lector de pantalla.
 */
@Directive({
  selector: 'thead[mimiThead]',
  host: { '[class]': 'classes()', '[attr.role]': 'stack() ? "rowgroup" : null' },
})
export class MimiThead {
  readonly userClass = input('', { alias: 'class' });
  private readonly table = inject(MimiTable, { optional: true });
  protected readonly stack = computed(() => this.table?.stack() ?? false);
  protected readonly classes = computed(() =>
    cn(this.stack() && MIMI_TABLE_STACK.head, this.userClass()),
  );
}

/** `<tbody mimiTbody>` (como `mimiThead`). */
@Directive({
  selector: 'tbody[mimiTbody]',
  host: { '[class]': 'classes()', '[attr.role]': 'stack() ? "rowgroup" : null' },
})
export class MimiTbody {
  readonly userClass = input('', { alias: 'class' });
  private readonly table = inject(MimiTable, { optional: true });
  protected readonly stack = computed(() => this.table?.stack() ?? false);
  protected readonly classes = computed(() =>
    cn(this.stack() && MIMI_TABLE_STACK.body, this.userClass()),
  );
}

/** `<tr mimiTr [selected]>`: el hover y el fondo de elegida de sus celdas (`data-selected`). */
@Directive({
  selector: 'tr[mimiTr]',
  host: {
    '[class]': 'classes()',
    '[attr.data-selected]': 'selected() ? "" : null',
    '[attr.role]': 'stack() ? "row" : null',
  },
})
export class MimiTr {
  readonly selected = input(false, { transform: booleanAttribute });
  readonly userClass = input('', { alias: 'class' });
  private readonly table = inject(MimiTable, { optional: true });
  protected readonly stack = computed(() => this.table?.stack() ?? false);
  protected readonly classes = computed(() =>
    cn('group/row', this.stack() && MIMI_TABLE_STACK.row, this.userClass()),
  );
}

/**
 * `<td mimiTd>`: alto de fila, borde, relleno y fondo; `align="end"` para cifras. `label`: la
 * etiqueta de la celda en la tarjeta del teléfono (`stack`); sin ella, el encabezado de su columna.
 */
@Directive({
  selector: 'td[mimiTd]',
  host: {
    '[class]': 'classes()',
    '[attr.role]': 'stack() ? "cell" : null',
    '[attr.data-label]': 'label() || null',
    '[attr.data-label-own]': 'label() ? "" : null',
  },
})
export class MimiTd {
  readonly align = input<'start' | 'end'>('start');
  readonly label = input<string>();
  readonly userClass = input('', { alias: 'class' });
  private readonly table = inject(MimiTable, { optional: true });
  protected readonly stack = computed(() => this.table?.stack() ?? false);
  protected readonly classes = computed(() =>
    cn(
      MIMI_TABLE_CELL,
      this.align() === 'end' && 'text-end',
      this.table && (this.stack() ? MIMI_TABLE_STACK.cell : MIMI_TABLE_SCROLL_CELL),
      this.userClass(),
    ),
  );
}

/**
 * `<th mimiTh>`: encabezado de columna (`scope="col"` por defecto). Con `[sort]="tabla.sort('empresa')"`
 * su texto va dentro de un botón que ordena, y el encabezado lleva `aria-sort` (APG, «Sortable
 * Table»).
 */
@Component({
  selector: 'th[mimiTh]',
  imports: [MimiOutlet],
  template: `
    <ng-template #label><ng-content /></ng-template>
    @if (sort(); as handle) {
      <button type="button" data-slot="sort" [class]="sortButton" (click)="handle.toggle()">
        <ng-container [mimiOutlet]="label" />
        <svg
          aria-hidden="true"
          class="size-[13px]"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          @for (d of icon(); track d) {
            <path [attr.d]="d" />
          }
        </svg>
      </button>
    } @else {
      <ng-container [mimiOutlet]="label" />
    }
  `,
  host: {
    '[class]': 'classes()',
    '[attr.scope]': 'scope()',
    '[attr.aria-sort]': 'ariaSort()',
    '[attr.data-sorted]': 'sort()?.direction() ? "" : null',
    '[attr.role]': 'role()',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MimiTh {
  readonly sort = input<MimiTableSortHandle | null | undefined>(undefined);
  readonly scope = input<'col' | 'row' | 'colgroup' | 'rowgroup'>('col');
  readonly align = input<'start' | 'end'>('start');
  readonly userClass = input('', { alias: 'class' });

  private readonly table = inject(MimiTable, { optional: true });
  private readonly stack = computed(() => this.table?.stack() ?? false);
  protected readonly role = computed(() =>
    this.stack() ? (this.scope() === 'row' ? 'rowheader' : 'columnheader') : null,
  );

  protected readonly sortButton = MIMI_TABLE_SORT_BUTTON;
  protected readonly ariaSort = computed(() => {
    const handle = this.sort();
    if (!handle) return null;
    const direction = handle.direction();
    // Solo la columna ordenada lleva aria-sort (APG «Sortable Table»): sin «none» en las demás.
    return direction === 'asc' ? 'ascending' : direction === 'desc' ? 'descending' : null;
  });
  protected readonly icon = computed(() => {
    const direction = this.sort()?.direction();
    return MIMI_TABLE_SORT_ICON[direction ?? 'none'];
  });
  protected readonly classes = computed(() =>
    cn(
      MIMI_TABLE_HEAD,
      this.align() === 'end' && 'text-end',
      // Un `th scope="row"` en `stack` se pinta como una celda más de la tarjeta.
      this.stack() && this.scope() === 'row' && MIMI_TABLE_STACK.cell,
      this.table && !this.stack() && MIMI_TABLE_SCROLL_CELL,
      this.userClass(),
    ),
  );
}

/**
 * Botón que abre o cierra una fila de `mimiTableState`: `<button mimiBtn mimiRowToggle [row]="fila"
 * [controls]="'detalle-' + fila.id">`. Pone `aria-expanded` (y `aria-controls` con la fila abierta).
 * El botón y su nombre son tuyos: mejor un nombre fijo («Detalle del pedido de Ana»), porque el
 * estado ya lo dice `aria-expanded`. Solo en `<button>`: el teclado (Enter y Espacio) es el suyo.
 */
@Directive({
  selector: 'button[mimiRowToggle]',
  host: {
    '[attr.aria-expanded]': 'row().expanded()',
    '[attr.aria-controls]': 'row().expanded() ? controls() || null : null',
    '(click)': 'row().toggle()',
  },
})
export class MimiRowToggle {
  readonly row = input.required<MimiTableRow<unknown>>();
  /** El id del elemento con el detalle. */
  readonly controls = input<string>('');
}

/** Todas las piezas de Table, para importarlas juntas. */
export const MimiTableImports = [
  MimiTable,
  MimiCaption,
  MimiThead,
  MimiTbody,
  MimiTr,
  MimiTh,
  MimiTd,
  MimiRowToggle,
] as const;
