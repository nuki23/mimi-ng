/**
 * Clases del campo «Buscar componentes… Ctrl K» de la cabecera (diseño nuevo, 08/12/2026): un
 * campo `sm` de 220 px, del tamaño del sitio (la escala de Input del tema). En archivo propio, sin
 * Command: la cabecera lo pinta mientras carga el buscador (`site-search.ts`, en diferido) y el
 * buscador, cuando llega. Así no cambia nada al cargar.
 */
export const SEARCH_FIELD_CLASSES =
  'mimi-shape flex whitespace-nowrap h-[var(--mimi-input-h,2.5rem)] w-[220px] cursor-pointer items-center gap-2 rounded-[var(--mimi-field-radius,var(--mimi-radius))] border border-[color:var(--mimi-input-border,var(--mimi-input))] shadow-[shadow:var(--mimi-shadow-field)] bg-[color:var(--mimi-input-background,var(--mimi-background))] px-[var(--mimi-size-px,0.75rem)] text-[length:var(--mimi-size-text,0.875rem)] text-muted-foreground mimi-transition hover:border-[color:var(--mimi-input-hover,var(--mimi-input))] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring max-lg:hidden [&_svg]:size-[var(--mimi-size-icon,1rem)] [&_svg]:shrink-0';

/** «⌘ K» en Mac y «Ctrl K» en el resto. */
export function shortcutLabel(platform: string | undefined): string {
  return /Mac|iPhone|iPad/.test(platform ?? '') ? '⌘ K' : 'Ctrl K';
}
