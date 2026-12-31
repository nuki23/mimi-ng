import { cn } from '@/components/ui/utils/cn';
import { choicePressStyles } from '@/components/ui/utils/field-styles';

/**
 * La caja de la casilla (22px; marcada o mixta, el color del botón sólido con un anillo por
 * dentro; con el tema «Simple», 16px y `primary` con su sombra), según su
 * `data-state="checked | indeterminate | unchecked"`. La usan Checkbox y Tree, que dibuja sus
 * casillas sin un control enfocable dentro del nodo: aparte, Tree no carga Checkbox.
 * @internal No forma parte de la API de Mimi.
 */
export const MIMI_CHECKBOX_BOX_STYLES = cn(
  'relative mimi-touch inline-flex size-[var(--mimi-checkbox-s,var(--mimi-checkbox-size,1rem))] shrink-0 items-center justify-center rounded-[var(--mimi-checkbox-radius,var(--mimi-radius-sm))] border-[length:var(--mimi-border-width,1px)] border-[color:var(--mimi-checkbox-border,var(--mimi-input))] bg-input-background text-[color:var(--mimi-checkbox-check,var(--mimi-primary-solid-foreground,var(--mimi-primary-foreground)))]',
  // Clic: se hunde poco y le crece el halo, como Button (utils/field-styles, profundidad B).
  'mimi-transition',
  choicePressStyles,
  'not-data-[state=unchecked]:border-[color:var(--mimi-primary-edge,color-mix(in_srgb,var(--mimi-checkbox-checked-bg,var(--mimi-primary))_var(--mimi-choice-edge,100%),transparent))] not-data-[state=unchecked]:bg-[color:var(--mimi-checkbox-checked-bg,var(--mimi-primary-solid,var(--mimi-primary)))] not-data-[state=unchecked]:shadow-[shadow:var(--mimi-choice-check-shadow,var(--mimi-shadow-primary))]',
);
