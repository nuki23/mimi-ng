import { cn } from '@/components/ui/utils/cn';

/* Las clases que Table comparte con Data Table. Aparte para que Data Table no cargue Table. */

/** Fondo de las celdas: fijo, en hover y elegida (las fijas necesitan fondo opaco). @internal */
export const MIMI_TABLE_CELL_BG = cn(
  'bg-[color:var(--mimi-table-bg,var(--mimi-card))] transition-[background-color] duration-[calc(120ms*var(--mimi-motion-scale,1))] ease-[ease]',
  'group-hover/row:bg-[color:var(--mimi-table-row-hover,color-mix(in_oklab,var(--mimi-foreground)_3.5%,var(--mimi-card)))]',
  'group-data-[selected]/row:bg-[color:var(--mimi-table-row-selected,color-mix(in_oklab,var(--mimi-primary)_8%,var(--mimi-card)))]',
);

/** Celda de datos: alto de la escala, borde inferior y relleno. @internal */
export const MIMI_TABLE_CELL = cn(
  'h-[var(--mimi-table-row-h,var(--mimi-table-row-height,42px))] border-b-[length:var(--mimi-border-width,1px)] border-border px-[var(--mimi-table-cell-px,10px)]',
  MIMI_TABLE_CELL_BG,
);

/** Celda de encabezado. @internal */
export const MIMI_TABLE_HEAD = cn(
  'h-[var(--mimi-table-head-h,var(--mimi-table-head-height,38px))] border-b-[length:var(--mimi-border-width,1px)] border-border px-[var(--mimi-table-cell-px,10px)] text-start whitespace-nowrap',
  'bg-[color:var(--mimi-table-head-bg,var(--mimi-muted))] text-[0.78125rem] font-semibold text-muted-foreground',
  'font-[family-name:var(--mimi-font-label,revert-layer)] tracking-[var(--mimi-label-tracking,revert-layer)] [text-transform:var(--mimi-label-case,revert-layer)]',
);

/**
 * Clases del modo `stack` en el teléfono (`max-sm:`, por debajo de 640 px): cada fila es una
 * tarjeta y cada celda, «etiqueta: valor» (la etiqueta sale de `data-label` con un `::before`
 * cuyo texto alternativo es vacío, `content: attr(data-label) / ""`: el lector de pantalla no la
 * repite, porque ya anuncia el encabezado de la columna). @internal
 */
export const MIMI_TABLE_STACK = {
  table: 'max-sm:block',
  head: 'max-sm:sr-only',
  body: 'max-sm:flex max-sm:flex-col max-sm:gap-2',
  row: 'max-sm:flex max-sm:flex-col max-sm:overflow-hidden max-sm:rounded-card max-sm:border-[length:var(--mimi-border-width,1px)] max-sm:border-border max-sm:bg-[color:var(--mimi-table-bg,var(--mimi-card))]',
  cell: cn(
    'max-sm:flex max-sm:h-auto max-sm:min-h-10 max-sm:items-center max-sm:justify-between max-sm:gap-3 max-sm:border-0 max-sm:px-3 max-sm:py-1.5 max-sm:text-end',
    'max-sm:first:pt-2.5 max-sm:last:pb-2.5',
    "max-sm:before:me-auto max-sm:before:shrink-0 max-sm:before:text-start max-sm:before:font-medium max-sm:before:text-muted-foreground max-sm:before:content-[attr(data-label)_/_'']",
    'max-sm:[&:not([data-label])]:justify-start max-sm:[&:not([data-label])]:before:hidden',
  ),
} as const;
