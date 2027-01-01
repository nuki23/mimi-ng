import { cn } from '@/components/ui/utils/cn';
import { fieldTriggerStyles } from '@/components/ui/utils/field-styles';

/*
 * Lo que comparten Date Picker, Date Range y Time Picker. Aparte de Date Picker para que los otros
 * dos no lo carguen.
 */

/**
 * El disparador: la caja de Input con un botón (los estados de Input, spec 13, «Campos»).
 * @internal No forma parte de la API de Mimi.
 */
export const MIMI_DATE_TRIGGER_CLASSES = cn(
  'flex h-[var(--mimi-size-height,var(--mimi-control-height,2.5rem))] w-full min-w-0 cursor-pointer items-center gap-2 px-[var(--mimi-input-px,var(--mimi-input-px-s,0.75rem))] text-left font-sans text-[length:var(--mimi-field-text,0.875rem)] leading-5 text-foreground',
  'rounded-[var(--mimi-input-radius,var(--mimi-field-radius,var(--mimi-radius,0.75rem)))] [&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:text-muted-foreground',
  // Borde, hover, foco (solo con el teclado), clic (se hunde y crece el halo), error,
  // deshabilitado y solo lectura: los de todos los campos (utils/field-styles).
  fieldTriggerStyles,
);

/**
 * El panel del Popover con los tokens del calendario (Date Picker y Date Range).
 * @internal No forma parte de la API de Mimi.
 */
export const MIMI_DATE_PANEL_CLASSES =
  'w-auto gap-2 p-[var(--mimi-date-picker-padding,12px)] bg-[color:var(--mimi-date-picker-menu-bg,var(--mimi-popover))] shadow-[shadow:var(--mimi-date-picker-menu-shadow,var(--mimi-float-shadow,var(--mimi-shadow-popover)))]';
