/**
 * Estilos compartidos de Button, Input y Textarea.
 * Clases completas y literales para que Tailwind las detecte. Las alturas, el padding y el
 * tamaño de letra los pone cada componente con su propia cascada de tokens (spec 6.2).
 */

/**
 * Foco de botones: contorno del color de anillo, por dentro del elemento (`--mimi-focus-offset`,
 * -2px; con «Simple», separado 2px). Su grosor es un píxel menos que `--mimi-focus-ring-width` (2px
 * con el tema por defecto). Lo que lleva el color primario de fondo (o cualquier color, como una
 * muestra) usa `buttonFocusOutsideStyles`: por dentro, el violeta no se vería.
 */
export const buttonFocusStyles =
  'focus-visible:outline-[length:calc(var(--mimi-focus-ring-width,3px)_-_1px)] focus-visible:outline-offset-[var(--mimi-focus-offset,2px)] focus-visible:outline-ring';

/** El mismo contorno, siempre separado 2px. */
export const buttonFocusOutsideStyles =
  'focus-visible:outline-[length:calc(var(--mimi-focus-ring-width,3px)_-_1px)] focus-visible:outline-offset-2 focus-visible:outline-ring';

/** Foco de Input y Textarea: borde de anillo y halo ring-soft de `--mimi-focus-ring-width`. */
export const fieldFocusStyles =
  'outline-none focus-visible:border-ring focus-visible:ring-[length:var(--mimi-focus-ring-width,3px)] focus-visible:ring-ring-soft';

/**
 * Deshabilitado. `disabled:` para elementos nativos; `aria-disabled:` para a[mimiBtn],
 * que además necesita pointer-events-none para no navegar.
 */
export const controlDisabledStyles =
  'disabled:cursor-not-allowed disabled:opacity-[var(--mimi-disabled-opacity,0.5)] aria-disabled:pointer-events-none aria-disabled:opacity-[var(--mimi-disabled-opacity,0.5)]';

/**
 * Inválido: borde destructive con un filo interior de 1px (`--mimi-tone-inset-width`; más grueso, para
 * que no dependa solo del color, sin mover el texto) y halo destructive-ring solo al enfocar. Un tema
 * puede hacer más grueso el borde (`--mimi-tone-border-width`).
 */
export const controlInvalidStyles =
  'aria-invalid:[--mimi-field-edge:var(--mimi-tone-border-width)] aria-invalid:inset-ring-[length:var(--mimi-tone-inset-width,1px)] aria-invalid:inset-ring-[color:var(--mimi-input-error,var(--mimi-destructive))] aria-invalid:border-destructive aria-invalid:focus-visible:border-destructive aria-invalid:focus-visible:ring-destructive-ring';

/**
 * Clic de un control que funciona como botón (profundidad B, decidida por el usuario el
 * 13/11/2026): se hunde (`--mimi-press-scale`, que es 1 con «reducir movimiento») y le crece el
 * halo, como a Button. Los campos lo traen en `utils/field-styles.ts`; esta pieza queda para
 * botones propios.
 */
export const controlPressStyles =
  'mimi-transition active:scale-(--mimi-press-scale) active:ring-[length:var(--mimi-focus-ring-width,3px)] active:ring-ring-soft';
