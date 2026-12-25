/**
 * Lo elegido sobre un color o una foto (una muestra de Color Picker, la miniatura actual de Image
 * Preview), en alto contraste: un anillo separado 2 px con los colores del sistema, y el foco en
 * `Highlight`. Con los colores normales, cada componente pinta el suyo con `--mimi-picked-ring`.
 */
export const pickedForcedStyles =
  'forced-color-adjust-none forced-colors:shadow-[shadow:0_0_0_calc(var(--mimi-border-width,1px)*2)_Canvas,0_0_0_calc(var(--mimi-border-width,1px)*4)_CanvasText] forced-colors:focus-visible:outline-[color:Highlight]';
