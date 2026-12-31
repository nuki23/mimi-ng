import type { Rule } from './theme-check';

/**
 * Lo que hoy no cumple la prueba de los seis temas (`six-themes.spec.ts`), con su motivo y cuándo se
 * arregla. Una excepción que ya cumple en alguno de sus sitios hace fallar la prueba: se quita.
 */
export interface ThemeException {
  kind: 'colores' | 'movimiento' | 'medidas';
  rule: Rule;
  components: readonly string[];
  /** Tema y modo (`nube/dark`), tema y ancho (`pop/390`) o tema y `reducido`. */
  at: readonly string[];
  target: RegExp;
  reason: string;
  until: 'tanda 5' | 'permanente';
  /**
   * Está en el límite: pasa o no según en qué fracción de píxel cae la caja, y eso lo decide la letra
   * de cada equipo (Windows y la CI no dan lo mismo). Que un día cumpla no hace fallar la prueba.
   */
  varies?: true;
}

const both = (...themes: string[]) =>
  themes.flatMap((theme) => [`${theme}/light`, `${theme}/dark`]);
const ALL = both('mimi', 'mono', 'simple', 'nube', 'tinta', 'pop');

const HALO = 'el foco de los campos, Select y las fechas es un halo suave';
const HALO_AT = ['mimi/light', ...both('simple')];
const ERROR_HALO = 'el foco de un campo con error es un halo rojo suave';
const CHOSEN = 'lo elegido se distingue por un fondo muy suave';
const TRACK = 'la pista vacía casi no se distingue del fondo';

/** Los colores, que es donde está todo lo pendiente. */
const colors = (
  rule: Rule,
  components: readonly string[],
  target: RegExp,
  at: readonly string[],
  reason: string,
  until: ThemeException['until'] = 'tanda 5',
): ThemeException => ({ kind: 'colores', rule, components, target, at, reason, until });

export const EXCEPTIONS: readonly ThemeException[] = [
  // Permanentes.
  colors(
    'borde',
    [
      'card',
      'color-picker',
      'combobox',
      'command',
      'data-table',
      'dialog',
      'empty',
      'form-field',
      'input',
      'input-group',
      'input-mask',
      'input-otp',
      'loading',
      'number-input',
      'pagination',
      'password',
      'select',
      'sheet',
      'table',
      'tabs',
      'tags-input',
      'textarea',
    ],
    /^mimi(?!-checkbox)(?!.*\[page-size\])/,
    both('nube'),
    'Nube lleva el borde suave en los campos: lo eligió el usuario',
    'permanente',
  ),
  colors(
    'borde',
    ['data-table', 'pagination'],
    /\[page-size\]$/,
    ALL,
    'el tamaño de página va dentro de la barra, que ya tiene su borde',
    'permanente',
  ),

  // La pista y lo vacío.
  colors('pista', ['progress', 'slider'], /./, ALL, TRACK),
  colors('icono', ['progress'], /^mimi-progress svg/, ALL, TRACK),
  colors(
    'icono',
    ['rating'],
    /^mimi-rating svg/,
    ['mimi/light', 'mono/light', 'simple/light', 'nube/light', 'pop/light'],
    'las estrellas vacías casi no se distinguen del fondo',
  ),

  // El borde de los campos.
  colors(
    'borde',
    ['pagination', 'table'],
    /^mimiinput /,
    both('mimi', 'mono', 'simple'),
    'el campo de la página, en la barra, lleva el borde más suave',
  ),
  colors(
    'borde',
    ['data-table'],
    /^mimiinput input\[footer\]/,
    ['mimi/dark', ...both('simple'), 'pop/dark'],
    'el campo de la página, en la barra, lleva el borde más suave',
  ),
  colors(
    'borde',
    ['data-table'],
    /^mimi-checkbox /,
    ['simple/light'],
    'la casilla de una fila lleva el borde suave sobre el fondo de la tabla',
  ),
  {
    ...colors(
      'borde',
      ['data-table'],
      /^mimi-checkbox /,
      both('mimi', 'mono'),
      'la casilla de una fila lleva el borde suave sobre el fondo de la tabla',
    ),
    varies: true,
  },
  {
    ...colors(
      'borde',
      ['table'],
      /^mimi-checkbox /,
      ['mimi/light', 'mono/light'],
      'la casilla de una fila lleva el borde suave sobre el fondo de la tabla',
    ),
    varies: true,
  },
  colors(
    'borde',
    ['table'],
    /^mimi-checkbox /,
    ['simple/light'],
    'la casilla de una fila lleva el borde suave sobre el fondo de la tabla',
  ),
  colors(
    'borde',
    ['form-field'],
    /^mimiinput /,
    ['mimi/light', 'mono/light', 'simple/light'],
    'el borde de un campo con error es un rojo claro',
  ),
  colors(
    'borde',
    ['input-otp'],
    /\[box\]$/,
    ['pop/light'],
    'el borde de las casillas de un código correcto es un verde claro',
  ),

  // Lo elegido.
  colors(
    'elegido',
    ['button-group', 'date-range', 'input-otp', 'toggle-group'],
    /./,
    both('simple'),
    CHOSEN,
  ),
  { ...colors('elegido', ['toggle-group'], /./, both('mimi'), CHOSEN), varies: true },
  colors('elegido', ['data-table'], /\[density\]$/, both('simple'), CHOSEN),
  colors('elegido', ['color-picker'], / radio/, both('simple'), CHOSEN),
  colors('elegido', ['tabs'], /./, both('mimi', 'simple'), CHOSEN),
  colors('elegido', ['toolbar'], /./, [...both('mimi', 'simple'), 'nube/dark'], CHOSEN),
  colors(
    'elegido',
    ['color-picker'],
    /\[(palette|recent)\]$/,
    ['mimi/dark', 'nube/dark'],
    'el aro del color elegido se confunde con algunos colores',
  ),
  {
    ...colors(
      'elegido',
      ['color-picker'],
      /\[(palette|recent)\]$/,
      ['mono/dark', 'simple/dark', 'pop/dark'],
      'el aro del color elegido se confunde con algunos colores',
    ),
    varies: true,
  },

  // El foco.
  colors(
    'foco',
    [
      'card',
      'combobox',
      'command',
      'data-table',
      'date-picker',
      'dialog',
      'input-mask',
      'input-otp',
      'loading',
      'number-input',
      'pagination',
      'password',
      'sheet',
      'table',
      'tabs',
      'textarea',
      'time-picker',
    ],
    // Los campos y lo que se les parece. Un botón cualquiera, no: tiene su propio aro.
    /( (input|textarea|combobox|spinbutton)\b|popovertrigger |groupbutton )/,
    HALO_AT,
    HALO,
  ),
  colors('foco', ['color-picker'], /(\[value\]|popovertrigger .*)$/, HALO_AT, HALO),
  colors('foco', ['date-range'], /popovertrigger /, HALO_AT, HALO),
  colors('foco', ['input'], /^mimiinput /, HALO_AT, HALO),
  colors('foco', ['input'], /^mimitextarea /, ['mimi/light'], HALO),
  colors('foco', ['input-group'], /^mimiinput /, HALO_AT, HALO),
  colors('foco', ['input-group'], /groupbutton /, both('simple'), HALO),
  colors('foco', ['form-field'], /^mimitextarea /, HALO_AT, HALO),
  colors('foco', ['form-field'], /^mimi-tags-input /, ['simple/light'], HALO),
  colors(
    'foco',
    ['select', 'tags-input'],
    / (combobox|input)\[/,
    ['mimi/light', 'simple/light'],
    HALO,
  ),
  colors(
    'foco',
    ['form-field', 'stepper'],
    /^mimiinput /,
    both('mimi', 'mono', 'simple'),
    ERROR_HALO,
  ),
  colors(
    'foco',
    ['form-field'],
    /^(mimicaretkeys|mimi-select|mimipopovertrigger) /,
    ['mimi/dark', ...both('mono', 'simple')],
    ERROR_HALO,
  ),
  colors('foco', ['file-upload'], /./, both('mimi', 'mono', 'simple'), HALO),
  colors(
    'foco',
    ['tags-input'],
    /\[remove\]$/,
    ['mimi/light', 'simple/light'],
    'el aro de la X de un chip es más claro que su fondo',
  ),
  colors(
    'foco',
    ['form-field'],
    /\[remove\]$/,
    ['simple/light'],
    'el aro de la X de un chip es más claro que su fondo',
  ),
  colors(
    'foco',
    ['color-picker'],
    /\[(palette|recent)\]$/,
    ['simple/dark'],
    'el aro del foco se queda corto sobre el panel',
  ),
  colors(
    'foco',
    // El mismo calendario: Calendar tiene página, y se mide, desde la 0.13.0-T3.
    ['calendar', 'date-range'],
    / gridcell/,
    ['mimi/light'],
    'el aro del foco se queda corto sobre el día elegido',
  ),
  colors(
    'foco',
    ['image-preview'],
    /\[strip\]$/,
    ['simple/light'],
    'el aro del foco se queda corto sobre el fondo oscurecido',
  ),
  colors(
    'foco',
    ['data-table'],
    / region/,
    both('pop'),
    'el aro de la zona con desplazamiento se confunde con el borde de la tabla',
  ),
  colors(
    'foco',
    ['toolbar'],
    /./,
    ['pop/dark'],
    'el aro del foco se confunde con la sombra del botón elegido',
  ),
];
