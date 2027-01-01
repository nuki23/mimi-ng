import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  linkedSignal,
  output,
} from '@angular/core';
import { type MimiOption, MimiSelect } from '@/components/ui/select';
import { MIMI_PAGINATION_TEXT } from './pagination-texts';

/**
 * Uso interno de Pagination (se exporta porque el compilador lo exige): el selector de registros
 * por página. Va en su propio archivo para que Pagination lo cargue con `@defer`: Select, aria y el
 * overlay solo llegan si hay `pageSizeOptions`.
 * @internal
 */
@Component({
  selector: 'mimi-pagination-page-size',
  imports: [MimiSelect],
  template: `
    <mimi-select
      side="top"
      align="end"
      [matchWidth]="false"
      [options]="selectOptions()"
      [(value)]="selected"
      [aria-label]="text.pageSize"
      [class]="triggerClasses()"
      panelClass="min-w-[120px] [--mimi-select-option-height:var(--mimi-list-h,30px)]"
      (valueChange)="onChange($event)"
    />
  `,
  host: { style: 'display: contents' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MimiPaginationPageSize {
  protected readonly text = inject(MIMI_PAGINATION_TEXT);

  readonly options = input.required<readonly number[]>();
  readonly value = input.required<number>();
  /** Mientras está deshabilitado, una elección se descarta (sin `disabled` nativo: no se pierde el foco). */
  readonly blocked = input(false);
  readonly changed = output<number>();

  /** Lo que muestra Select; vuelve al valor de Pagination si se descarta una elección. */
  protected readonly selected = linkedSignal<number | null>(() => this.value());

  protected readonly selectOptions = computed<MimiOption<number>[]>(() =>
    this.options().map((size) => ({ value: size, label: this.text.pageSizeOption(size) })),
  );

  protected readonly triggerClasses = computed(() =>
    [
      // El botón «10 / pág.» del diseño: sin borde, transparente, redondo y del alto de los demás.
      'w-auto gap-1 rounded-[var(--mimi-group-piece-radius,9999px)] border-0 bg-transparent pr-2 pl-2.5 font-[family-name:var(--mimi-font-number,revert-layer)] font-semibold tabular-nums',
      'hover:bg-accent data-[state=open]:bg-accent has-[[role=combobox]:active]:scale-95',
      // Sin borde, el foco no puede ser solo el halo (1,5:1): el contorno de los botones.
      'data-[focus-visible]:[outline:2px_solid_var(--mimi-ring)] data-[focus-visible]:outline-offset-[-2px]',
      // El chevron mira hacia arriba (el panel abre arriba) y mide 14px.
      '[&_svg[data-slot=chevron]]:size-3.5 [&_svg[data-slot=chevron]]:-scale-y-100',
      // Alto y texto de la escala del tema: `data-size` está en el anfitrión de Pagination.
      'h-[var(--mimi-pagination-item-size,calc(var(--mimi-size-height,2rem)_-_var(--mimi-group-inset,0px)))] text-[length:var(--mimi-size-text,0.8125rem)]',
    ].join(' '),
  );

  protected onChange(size: number | null): void {
    if (size === null || this.blocked()) {
      this.selected.set(this.value());
      return;
    }
    this.changed.emit(size);
  }
}
