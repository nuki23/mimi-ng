/**
 * La píldora que se desliza hasta lo elegido o lo resaltado (Tabs, Toggle Group, listas): su
 * posición y su movimiento, en un solo sitio. Dónde va y cómo se ve lo pone cada componente. La
 * duración es `--mimi-highlight-motion` (0 la mueve sin deslizarla) y la curva,
 * `--mimi-ease-glide` (o la del componente, en `--mimi-pill-ease`). El contenedor recorta
 * (`overflow-hidden`) lo que la curva se pasa.
 */
export const pillStyles =
  'pointer-events-none absolute transition-[translate,width,height,background-color,box-shadow,opacity] duration-[var(--mimi-highlight-motion,0.45s)] ease-[var(--mimi-pill-ease,var(--mimi-ease-glide,cubic-bezier(0.3,1.35,0.5,1)))] motion-reduce:transition-none';
