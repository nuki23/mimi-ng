/**
 * Los estados de los campos, en un solo juego (Parte 2 de la unificación de los controles,
 * 12/11/2026). Van aparte de
 * `control-styles.ts` porque Button importa aquel archivo y no los necesita: así no entran en el
 * JS de quien solo usa Button. Clases completas y literales, cada una en un solo literal (sin
 * `[…].join()`), para que Tailwind las detecte y el empaquetador quite las que no se usan.
 *
 * Desde la 0.10.0 llevan el borde de luz (`mimi-light`; el componente añade la directiva
 * `MimiLight`), se hunden con `--mimi-press-scale-field` y, al presionar, toman una sombra interior
 * (`--mimi-field-press`).
 *
 * La sombra de los campos es `--mimi-shadow-field` (la línea de luz de arriba), y los grosores
 * heredan de los globales: `--mimi-input-border-width` de `--mimi-border-width` y
 * `--mimi-input-focus-ring-width` de `--mimi-focus-ring-width` (spec 6).
 *
 * Todas usan los tokens de Input (spec 13): `--mimi-input-border-width`, `--mimi-input-border`,
 * `--mimi-input-border-hover`, `--mimi-input-border-focus`, `--mimi-input-focus-ring-width`,
 * `--mimi-input-error`, `--mimi-input-disabled-opacity` y, para la solo lectura, el global
 * `--mimi-input-readonly`.
 *
 * - Borde: el de Input. Hover: el borde de hover (no en deshabilitado ni en solo lectura).
 * - Foco: borde del anillo y halo `ring-soft`, solo con el teclado en los que son botones.
 * - Clic (profundidad B, decidida por el usuario el 13/11/2026; sustituye a la A): todos se
 *   hunden (`--mimi-press-scale`, que es 1 con «reducir movimiento») y les crece el halo, como a
 *   Button, también los de escribir. En un campo compuesto se hunde la caja entera; los botones
 *   pequeños de dentro (− y +, el ojo, la X) no se hunden aparte.
 * - Deshabilitado: `--mimi-disabled-opacity` y cursor no permitido.
 * - Solo lectura: fondo propio, sin hover ni clic, cursor normal; se puede enfocar.
 * - Error: borde `destructive` (también con hover) y halo de error solo con el foco. Un filo interior
 *   de 1px lo hace más grueso, para que no dependa solo del color (WCAG 1.4.1), sin mover el texto
 *   (`--mimi-tone-inset-width`; en Tinta, 0: allí engorda el borde).
 * - Alto contraste (`forced-colors`): el anillo es una sombra y no se pinta; el foco es un contorno.
 * - Efectos para temas al enfocar (o con el panel abierto), neutros por defecto: una línea abajo
 *   (`--mimi-input-focus-line`, su grosor; su color, `--mimi-input-focus-line-color`, por defecto
 *   el del anillo), subir (`--mimi-input-focus-lift`, nunca con movimiento reducido) y una sombra
 *   (`--mimi-input-focus-shadow`). La línea es una sombra interior en la ranura `--tw-inset-shadow`
 *   de Tailwind 4, que el anillo y la sombra del campo ya suman en su `box-shadow`; solo en el
 *   estado. El campo no lleva ninguna clase de fondo salvo el color, así que un fondo propio (por
 *   ejemplo, el ícono de una lupa) se ve como en la 0.9.2.
 *   La sombra de la línea se escribe una vez en el campo, en `--mimi-field-line` (interna; en el
 *   propio campo, así ve las variables del tema que haya en ese punto), sin respaldo en el grosor:
 *   sin `--mimi-input-focus-line` no vale. Cada estado pone
 *   `--tw-inset-shadow: var(--mimi-field-line, 0 0 #0000)`: sin tema, `0 0 #0000`, el mismo valor
 *   que Tailwind le da en reposo, así que nada cambia. El respaldo hace falta: Tailwind registra
 *   `--tw-inset-shadow` con `syntax: "*"`, y con esa sintaxis un valor que no vale no vuelve al
 *   inicial, se queda vacío y se lleva todo el `box-shadow` (sin él, el anillo del foco
 *   desaparecía).
 *   La subida no tiene respaldo (sin la variable, `translate: none`) y la sombra tiene de respaldo
 *   la del campo.
 * - Radio: `mimi-shape` (theme-base.css) da `--mimi-field-radius`, la mitad del alto del tamaño, como
 *   Button. Cada campo la lee detrás de su variable propia.
 */

/**
 * La caja de un campo compuesto (un `<input>` dentro: Number Input, Password, Combobox, Tags Input,
 * Input Mask). Estados en `data-invalid`, `data-disabled` y `data-readonly` de la caja; el foco,
 * con `focus-within` (está en el input de dentro). Al hacer clic en cualquier parte (el texto o un
 * botón de dentro), se hunde la caja entera.
 */
export const fieldBoxStyles =
  'forced-colors:focus-within:[outline:2px_solid_Highlight] [--mimi-field-line:inset_0_calc(var(--mimi-input-focus-line)*-1)_0_0_var(--mimi-input-focus-line-color,var(--mimi-ring))] focus-within:[--tw-inset-shadow:var(--mimi-field-line,0_0_#0000)] motion-safe:focus-within:[translate:0_calc(var(--mimi-input-focus-lift)*-1)] focus-within:shadow-[shadow:var(--mimi-input-focus-shadow,var(--mimi-shadow-field,0_0_transparent))] relative isolate mimi-light mimi-shape mimi-transition not-data-[disabled]:not-data-[readonly]:active:scale-[var(--mimi-press-scale-field,var(--mimi-press-scale))] not-data-[disabled]:not-data-[readonly]:active:[--tw-inset-shadow:var(--mimi-field-press,var(--mimi-field-line,0_0_#0000))] shadow-[shadow:var(--mimi-shadow-field,0_0_transparent)] border-[length:var(--mimi-field-edge,var(--mimi-input-border-width,var(--mimi-border-width,1px)))] border-[color:var(--mimi-input-border,var(--mimi-input))] bg-[color:var(--mimi-input-bg,var(--mimi-input-background))] not-data-[disabled]:not-data-[readonly]:hover:border-[color:var(--mimi-input-border-hover,var(--mimi-input-hover))] focus-within:border-[color:var(--mimi-input-border-focus,var(--mimi-ring))] focus-within:ring-[length:var(--mimi-input-focus-ring-width,var(--mimi-focus-ring-width,3px))] focus-within:ring-ring-soft not-data-[disabled]:not-data-[readonly]:active:ring-[length:var(--mimi-input-focus-ring-width,var(--mimi-focus-ring-width,3px))] not-data-[disabled]:not-data-[readonly]:active:ring-ring-soft data-[invalid]:[--mimi-field-edge:var(--mimi-tone-border-width)] data-[invalid]:inset-ring-[length:var(--mimi-tone-inset-width,1px)] data-[invalid]:inset-ring-[color:var(--mimi-input-error,var(--mimi-destructive))] data-[invalid]:border-[color:var(--mimi-input-error,var(--mimi-destructive))] data-[invalid]:hover:border-[color:var(--mimi-input-error,var(--mimi-destructive))] data-[invalid]:focus-within:border-[color:var(--mimi-input-error,var(--mimi-destructive))] data-[invalid]:focus-within:ring-destructive-ring data-[disabled]:cursor-not-allowed data-[disabled]:opacity-[var(--mimi-input-disabled-opacity,var(--mimi-disabled-opacity,0.5))] data-[readonly]:cursor-default data-[readonly]:bg-[color:var(--mimi-input-readonly)]';

/**
 * Lo que Input y Textarea añaden a sus clases: el hover, el clic (se hunde y le crece el halo) y la
 * solo lectura del `<input readonly>` nativo. El borde, el foco, el error y el deshabilitado ya los
 * ponen sus variantes con los mismos tokens.
 */
export const fieldNativeStyles =
  'forced-colors:focus-visible:[outline:2px_solid_Highlight] [--mimi-field-line:inset_0_calc(var(--mimi-input-focus-line)*-1)_0_0_var(--mimi-input-focus-line-color,var(--mimi-ring))] focus-visible:[--tw-inset-shadow:var(--mimi-field-line,0_0_#0000)] motion-safe:focus-visible:[translate:0_calc(var(--mimi-input-focus-lift)*-1)] focus-visible:shadow-[shadow:var(--mimi-input-focus-shadow,var(--mimi-shadow-field,0_0_transparent))] mimi-light mimi-shape mimi-transition not-disabled:not-[[readonly]]:active:scale-[var(--mimi-press-scale-field,var(--mimi-press-scale))] not-disabled:not-[[readonly]]:active:[--tw-inset-shadow:var(--mimi-field-press,var(--mimi-field-line,0_0_#0000))] not-disabled:not-[[readonly]]:hover:border-[color:var(--mimi-input-border-hover,var(--mimi-input-hover))] aria-invalid:hover:border-[color:var(--mimi-input-error,var(--mimi-destructive))] not-disabled:not-[[readonly]]:active:ring-[length:var(--mimi-input-focus-ring-width,var(--mimi-focus-ring-width,3px))] not-disabled:not-[[readonly]]:active:ring-ring-soft [&[readonly]]:cursor-default [&[readonly]]:bg-[color:var(--mimi-input-readonly)]';

/**
 * Un `<button>` con aspecto de campo (el disparador de Date Picker, Date Range y Color Picker):
 * los estados de Input, el foco solo con el teclado (`focus-visible`), y al hacer clic se hunde y le
 * crece el halo (funciona como botón). Error con `aria-invalid`; solo lectura con `data-readonly`
 * (un `<button>` no admite `aria-readonly`: el disparador lleva `aria-disabled`, como File Upload).
 * Con el panel abierto (`aria-expanded`, lo pone `mimiPopoverTrigger`), el borde y el anillo del
 * foco, como Combobox, aunque se haya abierto con el ratón. En alto contraste, el foco es un contorno.
 */
export const fieldTriggerStyles =
  '[--mimi-field-line:inset_0_calc(var(--mimi-input-focus-line)*-1)_0_0_var(--mimi-input-focus-line-color,var(--mimi-ring))] focus-visible:[--tw-inset-shadow:var(--mimi-field-line,0_0_#0000)] aria-expanded:[--tw-inset-shadow:var(--mimi-field-line,0_0_#0000)] motion-safe:focus-visible:[translate:0_calc(var(--mimi-input-focus-lift)*-1)] motion-safe:aria-expanded:[translate:0_calc(var(--mimi-input-focus-lift)*-1)] focus-visible:shadow-[shadow:var(--mimi-input-focus-shadow,var(--mimi-shadow-field,0_0_transparent))] aria-expanded:shadow-[shadow:var(--mimi-input-focus-shadow,var(--mimi-shadow-field,0_0_transparent))] outline-none forced-colors:focus-visible:[outline:2px_solid_Highlight] shadow-[shadow:var(--mimi-shadow-field,0_0_transparent)] border-[length:var(--mimi-field-edge,var(--mimi-input-border-width,var(--mimi-border-width,1px)))] border-[color:var(--mimi-input-border,var(--mimi-input))] bg-[color:var(--mimi-input-bg,var(--mimi-input-background))] relative isolate mimi-light mimi-shape mimi-transition not-disabled:not-data-[readonly]:hover:border-[color:var(--mimi-input-border-hover,var(--mimi-input-hover))] focus-visible:border-[color:var(--mimi-input-border-focus,var(--mimi-ring))] focus-visible:ring-[length:var(--mimi-input-focus-ring-width,var(--mimi-focus-ring-width,3px))] focus-visible:ring-ring-soft aria-expanded:border-[color:var(--mimi-input-border-focus,var(--mimi-ring))] aria-expanded:ring-[length:var(--mimi-input-focus-ring-width,var(--mimi-focus-ring-width,3px))] aria-expanded:ring-ring-soft aria-invalid:aria-expanded:border-[color:var(--mimi-input-error,var(--mimi-destructive))] aria-invalid:aria-expanded:ring-destructive-ring not-disabled:not-data-[readonly]:active:scale-[var(--mimi-press-scale-field,var(--mimi-press-scale))] not-disabled:not-data-[readonly]:active:[--tw-inset-shadow:var(--mimi-field-press,var(--mimi-field-line,0_0_#0000))] not-disabled:not-data-[readonly]:active:ring-[length:var(--mimi-input-focus-ring-width,var(--mimi-focus-ring-width,3px))] not-disabled:not-data-[readonly]:active:ring-ring-soft aria-invalid:[--mimi-field-edge:var(--mimi-tone-border-width)] aria-invalid:inset-ring-[length:var(--mimi-tone-inset-width,1px)] aria-invalid:inset-ring-[color:var(--mimi-input-error,var(--mimi-destructive))] aria-invalid:border-[color:var(--mimi-input-error,var(--mimi-destructive))] aria-invalid:hover:border-[color:var(--mimi-input-error,var(--mimi-destructive))] aria-invalid:focus-visible:border-[color:var(--mimi-input-error,var(--mimi-destructive))] aria-invalid:focus-visible:ring-destructive-ring disabled:cursor-not-allowed disabled:opacity-[var(--mimi-input-disabled-opacity,var(--mimi-disabled-opacity,0.5))] data-[readonly]:cursor-default data-[readonly]:bg-[color:var(--mimi-input-readonly)]';

/**
 * La caja del Select (el botón de dentro tiene el foco): los mismos estados que
 * `fieldTriggerStyles`, leídos de los `data-*` de la caja. `data-focus-visible` lo pone el Select
 * con el origen del foco (FocusMonitor): solo con el teclado o desde el código. Con el panel
 * abierto (`data-state="open"`), el borde y el anillo del foco, como Combobox. En alto contraste el
 * anillo (una sombra) no se pinta y aquí no hay cursor de texto: el foco es un contorno.
 */
export const fieldTriggerBoxStyles =
  'forced-colors:data-[focus-visible]:[outline:2px_solid_Highlight] relative isolate mimi-light mimi-shape [--mimi-field-line:inset_0_calc(var(--mimi-input-focus-line)*-1)_0_0_var(--mimi-input-focus-line-color,var(--mimi-ring))] data-[focus-visible]:[--tw-inset-shadow:var(--mimi-field-line,0_0_#0000)] data-[state=open]:[--tw-inset-shadow:var(--mimi-field-line,0_0_#0000)] motion-safe:data-[focus-visible]:[translate:0_calc(var(--mimi-input-focus-lift)*-1)] motion-safe:data-[state=open]:[translate:0_calc(var(--mimi-input-focus-lift)*-1)] data-[focus-visible]:shadow-[shadow:var(--mimi-input-focus-shadow,var(--mimi-shadow-field,0_0_transparent))] data-[state=open]:shadow-[shadow:var(--mimi-input-focus-shadow,var(--mimi-shadow-field,0_0_transparent))] shadow-[shadow:var(--mimi-shadow-field,0_0_transparent)] border-[length:var(--mimi-field-edge,var(--mimi-input-border-width,var(--mimi-border-width,1px)))] border-[color:var(--mimi-input-border,var(--mimi-input))] bg-[color:var(--mimi-input-bg,var(--mimi-input-background))] not-data-[disabled]:not-data-[readonly]:hover:border-[color:var(--mimi-input-border-hover,var(--mimi-input-hover))] data-[focus-visible]:border-[color:var(--mimi-input-border-focus,var(--mimi-ring))] data-[focus-visible]:ring-[length:var(--mimi-input-focus-ring-width,var(--mimi-focus-ring-width,3px))] data-[focus-visible]:ring-ring-soft data-[state=open]:border-[color:var(--mimi-input-border-focus,var(--mimi-ring))] data-[state=open]:ring-[length:var(--mimi-input-focus-ring-width,var(--mimi-focus-ring-width,3px))] data-[state=open]:ring-ring-soft data-[invalid]:data-[state=open]:border-[color:var(--mimi-input-error,var(--mimi-destructive))] data-[invalid]:data-[state=open]:ring-destructive-ring not-data-[disabled]:not-data-[readonly]:has-[[role=combobox]:active]:scale-[var(--mimi-press-scale-field,var(--mimi-press-scale))] not-data-[disabled]:not-data-[readonly]:has-[[role=combobox]:active]:[--tw-inset-shadow:var(--mimi-field-press,var(--mimi-field-line,0_0_#0000))] not-data-[disabled]:not-data-[readonly]:has-[[role=combobox]:active]:ring-[length:var(--mimi-input-focus-ring-width,var(--mimi-focus-ring-width,3px))] not-data-[disabled]:not-data-[readonly]:has-[[role=combobox]:active]:ring-ring-soft data-[invalid]:[--mimi-field-edge:var(--mimi-tone-border-width)] data-[invalid]:inset-ring-[length:var(--mimi-tone-inset-width,1px)] data-[invalid]:inset-ring-[color:var(--mimi-input-error,var(--mimi-destructive))] data-[invalid]:border-[color:var(--mimi-input-error,var(--mimi-destructive))] data-[invalid]:hover:border-[color:var(--mimi-input-error,var(--mimi-destructive))] data-[invalid]:data-[focus-visible]:border-[color:var(--mimi-input-error,var(--mimi-destructive))] data-[invalid]:data-[focus-visible]:ring-destructive-ring data-[disabled]:cursor-not-allowed data-[disabled]:opacity-[var(--mimi-input-disabled-opacity,var(--mimi-disabled-opacity,0.5))] data-[readonly]:bg-[color:var(--mimi-input-readonly)]';

/**
 * Un botón pequeño dentro de un campo (− y + de Number Input, el ojo de Password): ícono atenuado
 * que pasa a `foreground` con el fondo `accent` al pasar el ratón, para que el hover se vea
 * también en claro (accent sobre el fondo del campo casi no se distingue).
 */
export const fieldButtonHoverStyles =
  'text-muted-foreground enabled:not-aria-disabled:hover:text-foreground';

/**
 * Clic de los controles de elegir (Checkbox, Switch, los ítems de Toggle Group): se hunden poco
 * (`--mimi-press-scale-sm`) y les crece el halo, como a Button. En solo lectura, nada.
 */
export const choicePressStyles =
  'not-disabled:not-aria-readonly:active:scale-(--mimi-press-scale-sm) not-disabled:not-aria-readonly:active:ring-[length:var(--mimi-focus-ring-width,3px)] not-disabled:not-aria-readonly:active:ring-ring-soft aria-readonly:cursor-default';
