/**
 * Preset tipado del tema (spec 6.3). Cada propiedad se convierte en una variable --mimi-*
 * de theme-base.css. Los derivados con color-mix (primary-hover, ring-soft, switch-off y los
 * <tono>-soft, <tono>-hover y <tono>-ring) no están aquí: se recalculan solos a partir de los
 * colores.
 */

/** Colores. `colors` se aplica en claro y `darkColors` en oscuro. */
export interface MimiColorTokens {
  background?: string;
  foreground?: string;
  card?: string;
  cardForeground?: string;
  popover?: string;
  popoverForeground?: string;
  primary?: string;
  primaryForeground?: string;
  secondary?: string;
  secondaryForeground?: string;
  muted?: string;
  mutedForeground?: string;
  accent?: string;
  accentForeground?: string;
  destructive?: string;
  destructiveForeground?: string;
  border?: string;
  input?: string;
  inputBackground?: string;
  /** Borde de un campo con el puntero encima (por defecto, mezcla de foreground e input). */
  inputHover?: string;
  /** Fondo de un campo de solo lectura (por defecto, mezcla de muted y el fondo del campo). */
  inputReadonly?: string;
  ring?: string;
  /**
   * Texto de énfasis de la marca:la única forma de texto violeta. En claro, `brand-600`
   * (5,4:1 sobre el fondo); en oscuro, `brand-400` (6,9:1). El violeta de la marca nunca va como
   * texto sobre el fondo oscuro, ni el claro sobre el claro.
   */
  brandText?: string;
  /** Degradado de la marca (fondos y acentos, nunca texto fino). */
  brandGradient?: string;
  /** Fondo que oscurece la página detrás de paneles y diálogos. */
  overlay?: string;
  success?: string;
  successForeground?: string;
  /** Texto sobre el fondo suave de success. */
  successSoftForeground?: string;
  warning?: string;
  warningForeground?: string;
  warningSoftForeground?: string;
  info?: string;
  infoForeground?: string;
  infoSoftForeground?: string;
  destructiveSoftForeground?: string;
  /** Cuánto tono lleva cada fondo suave (-soft), en porcentaje: '12%'. */
  softMix?: string;
  tooltip?: string;
  tooltipForeground?: string;
  /** Fondo translúcido de las píldoras flotantes (mimi-toolbar, Pagination). */
  glass?: string;
  glassBorder?: string;
  /**
   * Fondo de los botones sólidos de cada tono y su texto. Si el preset cambia el color del tono
   * (`primary`) y no el suyo (`primarySolid`), el botón usa el del tono, como hasta la 0.9.9.
   */
  primarySolid?: string;
  primarySolidForeground?: string;
  successSolid?: string;
  successSolidForeground?: string;
  warningSolid?: string;
  warningSolidForeground?: string;
  infoSolid?: string;
  infoSolidForeground?: string;
  destructiveSolid?: string;
  destructiveSolidForeground?: string;
  /** Borde de botones, grupos y paneles, y con el puntero encima. */
  rim?: string;
  rimHover?: string;
  /** La luz que sigue al puntero: el brillo de dentro y el del borde. */
  glowColor?: string;
  glowEdge?: string;
  /** Lo elegido (pestaña, opción, página…): fondo, texto y borde. */
  selectedBg?: string;
  selectedFg?: string;
  selectedBorder?: string;
  /** Lo resaltado con el puntero o el teclado. */
  highlightBg?: string;
  highlightBorder?: string;
  /** Banda de un rango o de las filas elegidas. */
  rangeBg?: string;
}

/** Sombras (`box-shadow` completo). `shadows` en claro y `darkShadows` en oscuro. */
export interface MimiShadowTokens {
  card?: string;
  primary?: string;
  primaryHover?: string;
  destructive?: string;
  destructiveHover?: string;
  neutral?: string;
  neutralHover?: string;
  /** Pulgar del Switch. */
  thumb?: string;
  success?: string;
  successHover?: string;
  warning?: string;
  warningHover?: string;
  info?: string;
  infoHover?: string;
  /** Menús, diálogos, toasts y píldoras flotantes. */
  popover?: string;
  /** Glow (opción glow): van a --mimi-glow y --mimi-glow-<tono>, sin el prefijo shadow-. */
  glow?: string;
  glowPrimary?: string;
  glowSuccess?: string;
  glowWarning?: string;
  glowInfo?: string;
  glowDestructive?: string;
}

/** Radios fijos. Si no se definen, sm y card se calculan a partir de `radius`. */
export interface MimiRadiusTokens {
  sm?: string;
  card?: string;
}

export interface MimiFontTokens {
  sans?: string;
  mono?: string;
  /** Títulos (Card, Dialog, Sheet, Popover, Empty). Sin definir, la de siempre (0.12.0). */
  heading?: string;
  /** Etiquetas de los campos y títulos de sección y de columna. Sin definir, la de siempre. */
  label?: string;
  /** Números (Calendar, Pagination, Progress, Slider, Number Input…). Sin definir, la de siempre. */
  number?: string;
  /** Button. Sin definir, `sans` (0.12.0). */
  button?: string;
}

export interface MimiMotionTokens {
  /** Lista de transiciones. Debe animar `scale` y `translate` (pulgar del Switch y `lift`). */
  transition?: string;
  pressScale?: string | number;
  /** Escala al presionar de Switch y Checkbox. */
  pressScaleSm?: string | number;
  lift?: string;
}

/** Alturas compartidas por Button, Input y Textarea (cascada de la spec 6.2). */
export interface MimiControlSizeTokens {
  height?: string;
  heightSm?: string;
  heightLg?: string;
}

/**
 * Tokens compartidos por todos los controles (spec 13, nivel 2). Las alturas van a
 * --mimi-control-height*; el resto, sin prefijo: focusRing → --mimi-focus-ring.
 */
export interface MimiSharedTokens extends MimiControlSizeTokens {
  /** Halo de foco en campos y botones (box-shadow). */
  focusRing?: string;
  /** Contorno de foco con teclado (outline). */
  focusOutline?: string;
  focusOffset?: string;
  disabledOpacity?: string | number;
  iconSize?: string;
  iconSizeSm?: string;
}

/** Variables CSS de Mimi por su nombre completo. */
export type MimiThemeVariables = Readonly<Record<`--mimi-${string}`, string | number>>;

/**
 * Efectos: la luz, la píldora deslizante, el hundido, el movimiento y los desenfoques. Iguales en
 * claro y oscuro. «Reducir movimiento» del sistema siempre gana.
 */
export interface MimiEffectTokens {
  /**
   * Fuerza de la luz que sigue al puntero, de 0 a 1 (`--mimi-glow-strength`). `false` (o 0) la
   * apaga del todo: los componentes ni escuchan el puntero. `true`, 1.
   */
  glow?: number | boolean;
  /**
   * Cuánto se ve la luz de un botón sólido sin el puntero encima, de 0 a 1 (`--mimi-glow-rest`,
   * 0.12.0). `false` (o 0): solo se enciende con el puntero.
   */
  glowRest?: number | boolean;
  /**
   * La píldora de lo elegido o resaltado se desliza (`--mimi-highlight-motion`). `false`: cambia
   * de sitio sin moverse. Un texto es la duración: `'0.3s'`.
   */
  highlightSlide?: boolean | string;
  /**
   * Escala al presionar botones (`--mimi-press-scale`: 0.975 se hunde un poco); los campos la
   * siguen, algo menos. `false` (o 1): no se hunden.
   */
  press?: number | false;
  /**
   * Escala de las duraciones de los resortes y las entradas (`--mimi-motion-scale`): 1, normal;
   * 0.5, el doble de rápido; `false` (o 0), sin movimiento.
   */
  motion?: number | boolean;
  /** Desenfoque del fondo detrás de Dialog y Sheet. */
  overlayBlur?: string;
  /** Desenfoque de las píldoras translúcidas. */
  glassBlur?: string;
}

/** Tokens por componente. Cada componente los lee con la cascada de la spec 6.2. */
export interface MimiControlTokens extends MimiControlSizeTokens {
  radius?: string;
  /** Padding horizontal del tamaño default: --mimi-<prefijo>-px. */
  px?: string;
  fontSize?: string;
  borderWidth?: string;
  focusRingWidth?: string;
}

/** px y fontSize se aplican al tamaño md; sm y lg usan los valores del diseño. */
export interface MimiButtonTokens extends MimiControlTokens {
  /** Espacio entre ícono y texto del tamaño default. */
  gap?: string;
  /** Escala al presionar; si no, --mimi-press-scale. Con movimiento reducido vale 1. */
  pressScale?: string | number;
  fontWeight?: string | number;
  letterSpacing?: string;
  /** Cuánto sube con el ratón encima (`--mimi-button-hover-lift`). Sin definir, nada; nunca con movimiento reducido. */
  hoverLift?: string;
}

/** El color del marcador va en el CSS, con --mimi-input-placeholder (spec 6.2). */
export interface MimiInputTokens extends MimiControlTokens {
  disabledOpacity?: string | number;
  /**
   * Efectos al enfocar un campo, para temas (todos los campos, `utils/field-styles.ts`). Sin
   * definir, nada: Mimi se ve igual. `focusLine`: grosor de una línea abajo, una sombra interior
   * que aparece con el foco (`focusLineColor`, por defecto el del anillo; no toca el fondo del
   * campo). `focusLift`: cuánto sube (nunca con movimiento reducido). `focusShadow`: la sombra.
   */
  focusLine?: string;
  focusLineColor?: string;
  focusLift?: string;
  focusShadow?: string;
}

export interface MimiCardTokens {
  radius?: string;
  borderWidth?: string;
  shadow?: string;
  /** Relleno de las piezas en `md` (1.5rem; el único relleno, sigue al `size`). */
  padding?: string;
  /** Hueco entre dos piezas seguidas en `md` (1rem). */
  gap?: string;
  /** Sombra de `variant="elevated"` (por defecto, la de los paneles flotantes). */
  shadowElevated?: string;
  /** Fondo de `variant="flat"` (por defecto, `muted`). */
  flatBg?: string;
  /** Borde y sombra de una tarjeta `interactive` con el puntero encima. */
  borderHover?: string;
  shadowHover?: string;
}

export interface MimiAvatarTokens {
  size?: string;
  sizeSm?: string;
  sizeLg?: string;
  radius?: string;
}

export interface MimiSwitchTokens {
  /** Ancho de la pista. El pulgar se desplaza ancho − alto. */
  width?: string;
  /** Alto de la pista. El pulgar mide alto − 4px. */
  height?: string;
}

export interface MimiCheckboxTokens {
  size?: string;
  radius?: string;
}

/** FormField (prefijo field). */
export interface MimiFieldTokens {
  gap?: string;
  labelSize?: string;
  labelWeight?: string | number;
}

export interface MimiSeparatorTokens {
  /** Grosor de la línea. */
  size?: string;
}

export interface MimiSkeletonTokens {
  radius?: string;
  /** Duración del pulso: '1.6s'. */
  duration?: string;
}

export interface MimiBadgeTokens {
  height?: string;
  px?: string;
  fontSize?: string;
  fontWeight?: string | number;
  /** --mimi-badge-radius. */
  radius?: string;
}

/** Textarea: si no se definen, usa los de Input y después los compartidos. */
export interface MimiTextareaTokens {
  radius?: string;
  minHeight?: string;
  lineHeight?: string;
  py?: string;
}

/** Popover. Fondo, borde y sombra van en el CSS (`--mimi-popover-bg`, `-border`, `-shadow`). */
export interface MimiPopoverTokens {
  radius?: string;
  /** Padding del panel (16px). */
  padding?: string;
  /** Lado de la flecha (10px). */
  arrow?: string;
}

/** Tooltip. Fondo y texto van en el CSS (`--mimi-tooltip-bg`, `--mimi-tooltip-fg`). */
export interface MimiTooltipTokens {
  radius?: string;
  fontSize?: string;
  /** Lado de la flecha (8px). */
  arrow?: string;
  /** Retraso al abrir (300ms). `mimiTooltipDelay` lo cambia en un tooltip. */
  delay?: string;
}

/**
 * Dropdown Menu y Context Menu. Fondo, borde, sombra, hover, atajo y tono de peligro van en el CSS
 * (`--mimi-menu-bg`, `-border`, `-shadow`, `-item-hover`, `-shortcut`, `-danger`, `-danger-hover`).
 */
export interface MimiMenuTokens {
  radius?: string;
  /** Ancho del panel (240px). */
  width?: string;
  /** Alto de cada ítem (40px; sm 34px, lg 46px). */
  itemHeight?: string;
  itemRadius?: string;
}

/**
 * Select. Fondos, borde, sombra y opción activa van en el CSS (`--mimi-select-trigger-bg`,
 * `-border`, `-menu-bg`, `-menu-shadow`, `-option-hover`).
 */
export interface MimiSelectTokens {
  /** Radio del disparador y del panel. */
  radius?: string;
  /** Alto del disparador (el de los controles). */
  height?: string;
  /** Alto de cada opción (40px; sm 34px, lg 46px). */
  optionHeight?: string;
  optionRadius?: string;
}

/**
 * Dialog. El fondo oscurecido, el fondo del panel y la sombra van en el CSS
 * (`--mimi-dialog-overlay`, `-bg`, `-shadow`).
 */
export interface MimiDialogTokens {
  radius?: string;
  /** Ancho del panel (420px). */
  width?: string;
  /** Relleno a los lados del encabezado, el cuerpo y el pie (24px). */
  padding?: string;
  /** Tamaño de la X (32px). */
  closeSize?: string;
  /** Desenfoque del fondo (el global `effects.overlayBlur`). */
  overlayBlur?: string;
}

/**
 * Confirm. Los colores del círculo del tono danger van en el CSS (`--mimi-confirm-icon-bg`,
 * `-icon-fg`).
 */
export interface MimiConfirmTokens {
  /** Ancho del panel (el de Dialog en su `size`; `sm` por defecto, 360px). */
  width?: string;
}

/**
 * Toast. El fondo, el borde y la sombra van en el CSS (`--mimi-toast-bg`, `-border`, `-shadow`).
 */
export interface MimiToastTokens {
  radius?: string;
  /** Ancho de la pila (340px). */
  width?: string;
  /** Separación de la pila con el borde de la pantalla (16px). */
  offset?: string;
  /** Cuánto asoma cada toast de atrás con la pila colapsada (12px). */
  stackGap?: string;
}

/**
 * Tabs. Los colores (pestañas, indicador y píldora) van en el CSS (`--mimi-tabs-fg`,
 * `-active-fg`, `-indicator`, `-pill-bg`, `-pill-active`).
 */
export interface MimiTabsTokens {
  /** Alto de las pestañas subrayadas (43px, más 1px de la línea: el de un campo). */
  height?: string;
  /** Curva del indicador (`cubic-bezier(.3, 1.35, .5, 1)`). */
  spring?: string;
}

/**
 * mimi-toolbar. Fondo, borde, sombra, disco activo, anillo y presionado van en el CSS
 * (`--mimi-toolbar-bg`, `-border`, `-shadow`, `-active-bg`, `-active-fg`, `-ring`, `-pressed-bg`).
 */
export interface MimiToolbarTokens {
  /** Tamaño de cada botón (34px; sm 24px, lg 40px). */
  itemSize?: string;
  /** Desenfoque del fondo (el global `effects.glassBlur`). */
  blur?: string;
}

/**
 * Pagination. Fondo, borde, sombra flotante y error van en el CSS (`--mimi-pagination-bg`,
 * `-border`, `-shadow`, `-error`).
 */
export interface MimiPaginationTokens {
  /** Tamaño de ← y → y alto del selector (34px; sm 24px, lg 40px: 10 menos que un campo). */
  itemSize?: string;
  /** Ancho del campo de página (sm 44px, md 52px). */
  inputWidth?: string;
  /** Desenfoque del fondo (el global `effects.glassBlur`). */
  blur?: string;
}

/**
 * Toggle Group. Fondo, textos, indicador y su sombra van en el CSS (`--mimi-toggle-group-bg`,
 * `-fg`, `-active-fg`, `-indicator`, `-indicator-shadow`).
 */
export interface MimiToggleGroupTokens {
  /** Radio de cada ítem y del indicador (sale del alto); el del grupo es radio + relleno. */
  radius?: string;
  /** Relleno del grupo (4px). */
  padding?: string;
  /** Separación entre ítems (2px). */
  gap?: string;
  /** Alto de cada ítem (34px; sm 24px, lg 40px). */
  itemHeight?: string;
  /** Relleno horizontal de cada ítem (12px). */
  itemPx?: string;
  /** Ancho mínimo de un ítem (el de uno solo con ícono, 44px). */
  iconWidth?: string;
  /** Tamaño de texto (13.5px). */
  fontSize?: string;
  /** Curva del indicador (`cubic-bezier(.3, 1.35, .5, 1)`, la de Tabs). */
  spring?: string;
}

/**
 * Progress. La pista y la parte llena van en el CSS (`--mimi-progress-track`, `-fill`).
 */
export interface MimiProgressTokens {
  /** Grosor de la barra (8px). */
  height?: string;
  /** Tamaño del círculo `default` (76px). */
  circleSize?: string;
  /** Grosor del trazo del círculo `default`, en unidades del viewBox de 36 (3). */
  circleWidth?: string | number;
}

/**
 * Number Input. El fondo del botón en hover va en el CSS (`--mimi-number-input-button-hover`); el
 * borde, el fondo y los anillos son los de Input (globales).
 */
export interface MimiNumberInputTokens {
  /** Altura (el alto de control). */
  height?: string;
  /** Radio de la caja (la mitad del alto, como Button). */
  radius?: string;
  /** Relleno horizontal de la caja (4px). */
  px?: string;
  /** Tamaño de los botones − y + (30px). */
  buttonSize?: string;
  /** Radio de los botones (el de la caja − 4px). */
  buttonRadius?: string;
}

/**
 * Password. El hover del botón y la pista del medidor van en el CSS
 * (`--mimi-password-toggle-hover`, `-meter-track`); los colores de los niveles son los globales
 * `--mimi-strength-*`.
 */
export interface MimiPasswordTokens {
  /** Botón de mostrar u ocultar (32px). */
  toggleSize?: string;
  /** Radio del botón (el del campo − 4px). */
  toggleRadius?: string;
  /** Alto de cada barra del medidor (6px). */
  meterHeight?: string;
  /** Separación entre barras (4px). */
  meterGap?: string;
}

/**
 * Input Mask. El color del marcador y el fondo del prefijo van en el CSS
 * (`--mimi-mask-placeholder`, `-prefix-bg`); la caja usa los tokens de Input.
 */
export interface MimiInputMaskTokens {
  /** Separación entre el prefijo, el ícono y el texto (8px). */
  gap?: string;
  /** Alto del prefijo (26px). */
  prefixHeight?: string;
  /** Radio del prefijo (el global `radius-sm`). */
  prefixRadius?: string;
}

/**
 * Input OTP. Fondo, borde, separador y cursor van en el CSS (`--mimi-otp-bg`, `-border`,
 * `-separator`, `-caret`).
 */
export interface MimiInputOtpTokens {
  /** Ancho de la casilla (44px). */
  width?: string;
  /** Alto de la casilla (44px). */
  height?: string;
  /** Separación entre casillas (8px). */
  gap?: string;
  /** Radio (el global `radius`). */
  radius?: string;
  /** Tamaño del carácter (18px). */
  fontSize?: string;
}

/** Chip (Tags Input y Combobox). Los colores van en el CSS (`--mimi-chip-bg`, `-fg`). */
export interface MimiChipTokens {
  /** Alto (26px). */
  height?: string;
  /** Radio (el global `badge-radius`). */
  radius?: string;
  /** Tamaño de texto (13px). */
  fontSize?: string;
  /** Botón de quitar (18px). */
  removeSize?: string;
}

/** Tags Input. El borde con el límite alcanzado va en el CSS (`--mimi-tags-input-full-border`). */
export interface MimiTagsInputTokens {
  /** Separación entre chips (6px). */
  gap?: string;
  /** Relleno de la caja (`5px 10px 5px 6px`). */
  padding?: string;
  /** Ancho mínimo del campo de texto (120px). */
  inputMinWidth?: string;
}

/**
 * Slider. Pista, relleno, pulgar y su sombra van en el CSS (`--mimi-slider-track`, `-fill`,
 * `-thumb`, `-thumb-shadow`); la burbuja usa los colores de Tooltip.
 */
export interface MimiSliderTokens {
  /** Grosor de la pista (8px). */
  height?: string;
  /** Tamaño del pulgar (24px). */
  thumbSize?: string;
}

/**
 * Combobox. El fondo y la sombra del panel y la opción activa van en el CSS
 * (`--mimi-combobox-menu-bg`, `-menu-shadow`, `-option-hover`).
 */
export interface MimiComboboxTokens {
  /** Alto del campo (el global `control-height`). */
  height?: string;
  /** Radio del campo y del panel (el global `radius`). */
  radius?: string;
  /** Alto máximo del panel (228px). */
  menuMaxHeight?: string;
  /** Alto mínimo de cada opción (40px; sm 34px, lg 46px). */
  optionHeight?: string;
  /** Radio de cada opción (el global `radius-sm`). */
  optionRadius?: string;
}

/**
 * Calendario, Date Picker y Date Range (una tabla). Cada clave da
 * la variable de su componente: los colores van en el CSS (`--mimi-calendar-cell-hover`,
 * `-selected-bg`, `-selected-fg`, `-range`, `-today-ring`; `--mimi-date-picker-menu-bg`,
 * `-menu-shadow`).
 */
export interface MimiDateTokens {
  /** Tamaño de cada día (36px): `--mimi-calendar-cell-size`. */
  cellSize?: string;
  /** Radio de cada día (el global `radius-sm`): `--mimi-calendar-cell-radius`. */
  cellRadius?: string;
  /** Relleno del panel (12px): `--mimi-date-picker-padding`. */
  padding?: string;
  /** Ancho de la columna de atajos del rango (168px): `--mimi-date-range-presets-width`. */
  presetsWidth?: string;
}

/**
 * File Upload. Fondos y bordes de la zona van en el CSS (`--mimi-file-upload-bg`, `-border`,
 * `-active-bg`, `-active-border`).
 */
export interface MimiFileUploadTokens {
  /** Radio de la zona (el global `radius-card`). */
  radius?: string;
  /** Alto mínimo de la zona (176px). */
  height?: string;
  /** Cuadro del ícono (48px). */
  iconSize?: string;
  /** Radio de cada fila (el global `radius-card`). */
  itemRadius?: string;
  /** Miniatura de cada fila (40px). */
  thumbSize?: string;
}

/**
 * Color Picker. Fondo, sombra, el borde y la sombra de los pulgares y el borde de las muestras
 * van en el CSS (`--mimi-color-picker-bg`, `-shadow`, `-thumb-border`, `-thumb-shadow`,
 * `-swatch-border`).
 */
export interface MimiColorPickerTokens {
  /** Radio del panel (30 / 35 / 38px: el de sus campos más el relleno y el borde). */
  radius?: string;
  /** Ancho del panel (300px). */
  width?: string;
  /** Relleno y separación (12px). */
  padding?: string;
  /** Alto del área de saturación (160px). */
  areaHeight?: string;
  /** Radio del área (el de Input en su tamaño). */
  areaRadius?: string;
  /** Alto de la barra de tono (16px). */
  hueHeight?: string;
  /** Separación de las muestras (7px). */
  swatchGap?: string;
}

/**
 * Tree. Fondo, hover y el nodo elegido van en el CSS (`--mimi-tree-bg`, `-hover`, `-selected`,
 * `-selected-fg`).
 */
export interface MimiTreeTokens {
  /** Relleno del contenedor (6px). */
  padding?: string;
  /** Alto de cada nodo (40px; sm 34px, lg 46px). */
  rowHeight?: string;
  /** Radio del nodo (el global `radius-sm`). */
  rowRadius?: string;
  /** Sangría por nivel (30px). */
  indent?: string;
  /** Tamaño de texto (14px). */
  fontSize?: string;
}

/**
 * Sortable List. Fondo, el hover del asa y los colores del hueco van en el CSS
 * (`--mimi-sortable-bg`, `-handle-hover`, `-drop`, `-drop-bg`).
 */
export interface MimiSortableTokens {
  /** Alto mínimo de cada elemento (56px). */
  itemHeight?: string;
  /** Separación entre elementos (8px). */
  gap?: string;
  /** Radio del elemento y del hueco (el global `radius`). */
  radius?: string;
  /** Giro y escala del elemento levantado (`rotate(-1.5deg) scale(1.03)`). */
  lift?: string;
  /** Curva del reacomodo (`cubic-bezier(.2, .8, .2, 1)`). */
  easing?: string;
}

/**
 * Command. El fondo del comando activo va en el CSS (`--mimi-command-active`).
 */
export interface MimiCommandTokens {
  /** Ancho del panel en el diálogo (560px). */
  width?: string;
  /** Distancia del panel al borde superior en el diálogo (36px). */
  top?: string;
  /** Alto de la fila del buscador (44px). */
  inputHeight?: string;
  /** Tamaño del texto del buscador (14.5px). */
  inputFontSize?: string;
  /** Alto máximo de la lista (332px). */
  listHeight?: string;
  /** Alto de cada comando (40px). */
  itemHeight?: string;
  /** Radio del comando (el global `radius-sm`). */
  itemRadius?: string;
  /** Caja del ícono del comando (18px). */
  iconSize?: string;
}

/**
 * Data Table. Los fondos (tabla, encabezado, hover, elegida, detalle) y la sombra de la columna
 * fija van en el CSS (`--mimi-table-bg`, `-head-bg`, `-row-hover`, `-row-selected`,
 * `-expanded-bg`, `-sticky-shadow`).
 */
export interface MimiTableTokens {
  /** Alto de fila de la base, con `size="md"` (42px); la densidad le suma o le resta. */
  rowHeight?: string;
  /** Alto del encabezado de la base, `md` (38px). */
  headHeight?: string;
  /** Texto de las celdas, `md` (13px). */
  fontSize?: string;
  /** Lo que la densidad compacta suma a la fila (-4px; la cabecera, la mitad). */
  densityCompact?: string;
  /** Lo que la densidad cómoda suma a la fila (8px; la cabecera, la mitad). */
  densityComfortable?: string;
  /** Relleno horizontal de la celda (10px). */
  cellPx?: string;
  /** Alto mínimo de la barra (56px). */
  toolbarHeight?: string;
}

/**
 * Tokens por componente (spec 13). Solo los que no dependen del modo: los colores de los
 * componentes (`--mimi-<prefijo>-bg`, `-fg`, `-border`…) se cambian en el CSS (spec 6.2).
 */
export interface MimiComponentTokens {
  button?: MimiButtonTokens;
  input?: MimiInputTokens;
  card?: MimiCardTokens;
  avatar?: MimiAvatarTokens;
  switch?: MimiSwitchTokens;
  checkbox?: MimiCheckboxTokens;
  formField?: MimiFieldTokens;
  separator?: MimiSeparatorTokens;
  skeleton?: MimiSkeletonTokens;
  badge?: MimiBadgeTokens;
  textarea?: MimiTextareaTokens;
  popover?: MimiPopoverTokens;
  tooltip?: MimiTooltipTokens;
  menu?: MimiMenuTokens;
  select?: MimiSelectTokens;
  dialog?: MimiDialogTokens;
  confirm?: MimiConfirmTokens;
  toast?: MimiToastTokens;
  tabs?: MimiTabsTokens;
  toolbar?: MimiToolbarTokens;
  pagination?: MimiPaginationTokens;
  toggleGroup?: MimiToggleGroupTokens;
  progress?: MimiProgressTokens;
  numberInput?: MimiNumberInputTokens;
  password?: MimiPasswordTokens;
  inputMask?: MimiInputMaskTokens;
  inputOtp?: MimiInputOtpTokens;
  chip?: MimiChipTokens;
  tagsInput?: MimiTagsInputTokens;
  slider?: MimiSliderTokens;
  combobox?: MimiComboboxTokens;
  date?: MimiDateTokens;
  fileUpload?: MimiFileUploadTokens;
  colorPicker?: MimiColorPickerTokens;
  tree?: MimiTreeTokens;
  sortable?: MimiSortableTokens;
  command?: MimiCommandTokens;
  dataTable?: MimiTableTokens;
  loading?: MimiLoadingTokens;
  sheet?: MimiSheetTokens;
  accordion?: MimiAccordionTokens;
  stepper?: MimiStepperTokens;
  empty?: MimiEmptyTokens;
  radioGroup?: MimiRadioGroupTokens;
  scrollArea?: MimiScrollAreaTokens;
  timePicker?: MimiTimePickerTokens;
  rating?: MimiRatingTokens;
  timeline?: MimiTimelineTokens;
  imagePreview?: MimiImagePreviewTokens;
  sidebar?: MimiSidebarTokens;
}

/**
 * Sidebar: las medidas de la barra y de sus ítems. Los colores van en el CSS
 * (`--mimi-sidebar-bg`, `-border`, `-item-hover`, `-item-current`, `-badge-bg`, `-badge-fg`).
 */
export interface MimiSidebarTokens {
  /** Ancho abierta (14.75rem, 236 px). */
  width?: string;
  /** Ancho plegada (61 px). */
  widthCollapsed?: string;
  /** Ancho de la hoja en el teléfono (18rem). */
  sheetWidth?: string;
  /** Relleno de la barra (10px). */
  padding?: string;
  /** Alto de cada ítem (40px; sm 34px, lg 46px). */
  itemHeight?: string;
  /** Tamaño del texto de los ítems (14px). */
  text?: string;
  /** Tamaño de los botones de plegar y de abrir (1.875rem, 30 px). */
  button?: string;
}

/** Image Preview: las esquinas de las miniaturas y el tamaño de los botones del visor. */
export interface MimiImagePreviewTokens {
  /** Radio de las miniaturas de la galería (el global `radius`). */
  radius?: string;
  /** Diámetro de los botones redondos del visor (24 / 34 / 40px: 10 menos que un campo). */
  tool?: string;
}

/**
 * Timeline: las medidas de la marca y de la línea. Los colores van en el CSS
 * (`--mimi-timeline-done`, `-done-foreground`, `-halo-color`, `-upcoming`, `-line-color`).
 */
export interface MimiTimelineTokens {
  /** Diámetro del punto de un paso, o de tu marca (1.75rem). */
  marker?: string;
  /** Diámetro del punto pequeño de un evento de actividad (0.75rem). */
  dot?: string;
  /** Grosor de la línea que une los eventos (2px). */
  line?: string;
  /** Espacio debajo de cada evento (1.25rem). */
  gap?: string;
  /** Grosor del halo del paso actual (4px). */
  halo?: string;
}

/**
 * Rating: el tamaño de las estrellas. Los colores van en el CSS (`--mimi-rating-fill`,
 * `-stroke`, `-empty`).
 */
export interface MimiRatingTokens {
  /** Lado de cada estrella en md (1.25rem; sm 1rem, lg 1.5rem). */
  size?: string;
}

/**
 * Time Picker: el panel. El disparador es el de Date Picker (los tokens de Input). Los colores van
 * en el CSS (`--mimi-time-picker-menu-bg`, `-menu-shadow`, `-selected`, `-selected-foreground`).
 */
export interface MimiTimePickerTokens {
  /** Relleno del panel (8px). */
  padding?: string;
  /** Alto máximo de cada columna (14rem). */
  columnHeight?: string;
  /** Ancho mínimo de cada columna (4.5rem). */
  columnWidth?: string;
  /** Ancho máximo de cada columna: hasta él reparten el ancho de la hoja del teléfono (7rem). */
  columnMaxWidth?: string;
  /** Espacio entre las columnas (0.5rem). */
  gap?: string;
  /** Alto de cada opción de la hora (40px; sm 34px, lg 46px). */
  optionHeight?: string;
}

/**
 * Scroll Area: la barra nativa. Prefijo `scrollbar` (`--mimi-scrollbar-*`). Los colores van en el
 * CSS (`--mimi-scrollbar-thumb`, `-thumb-hover`, `-track`; y `-fade` y `-shadow` para las sombras
 * de `edges`).
 */
export interface MimiScrollAreaTokens {
  /** `scrollbar-width` donde no hay `::-webkit-scrollbar` (Firefox): `thin` (por defecto), `auto` o `none`. */
  width?: string;
  /** Grosor de la barra en Chrome, Edge y Safari (`::-webkit-scrollbar`; 10px; `0` la oculta). */
  size?: string;
}

/**
 * Radio Group. Los colores (el círculo, el elegido, las tarjetas) van en el CSS
 * (`--mimi-radio-group-border`, `-checked`, `-dot`, `-card-bg`, `-card-border`). El círculo toma
 * el tamaño de la casilla de Checkbox en cada tamaño.
 */
export interface MimiRadioGroupTokens {
  /** Separación entre opciones (0.75rem). */
  gap?: string;
  /** Radio de las tarjetas (el de las tarjetas, `--mimi-radius-card`). */
  cardRadius?: string;
  /** Relleno de las tarjetas (1rem). */
  cardPadding?: string;
}

/**
 * Empty. El borde punteado y los colores del círculo van en el CSS (`--mimi-empty-border`,
 * `-icon-bg`, `-icon-fg`). Los de tamaño valen para `md`; `sm` y `lg` usan los de la escala.
 */
export interface MimiEmptyTokens {
  /** Relleno (2rem; sm 1.5rem, lg 3rem). */
  padding?: string;
  /** Diámetro del círculo del ícono (44px; sm 36px, lg 52px). */
  iconSize?: string;
  /** Radio del borde punteado (el de las tarjetas, `--mimi-radius-card`). */
  radius?: string;
}

/**
 * Stepper. Los colores del círculo salen de los estados (primario, error, borde); la
 * línea entre pasos va en el CSS (`--mimi-stepper-line`, `-line-done`). Valen para `md`.
 */
export interface MimiStepperTokens {
  /** Diámetro del círculo del paso (32px; sm 28px, lg 40px). */
  indicatorSize?: string;
  /** Texto del título del paso (0.8125rem, 13 px). */
  fontSize?: string;
}

/**
 * Accordion. Fondo, borde y hover de la cabecera van en el CSS (`--mimi-accordion-bg`,
 * `-border`, `-hover`). Los de tamaño valen para `md`; `sm` y `lg` usan los de la escala.
 */
export interface MimiAccordionTokens {
  /** Radio del contenedor (el de las tarjetas, `--mimi-radius-card`). */
  radius?: string;
  /** Alto mínimo de la cabecera (52px). */
  triggerHeight?: string;
  /** Relleno a los lados de la cabecera y del contenido (1rem). */
  triggerPx?: string;
  /** Texto de la cabecera (0.90625rem, 14,5 px). */
  fontSize?: string;
}

/**
 * La hoja (Sheet y los paneles en el teléfono). Fondo, borde, sombra, asa y fondo
 * de detrás van en el CSS (`--mimi-sheet-bg`, `-border`, `-shadow`, `-handle`, `-overlay`).
 */
export interface MimiSheetTokens {
  /** Radio (el de las tarjetas, `--mimi-radius-card`). */
  radius?: string;
  /** Separación de los bordes de la pantalla (8px). */
  inset?: string;
  /** Alto máximo de la hoja inferior (85dvh). */
  maxH?: string;
  /** Ancho de la hoja lateral (24rem; con `size`, sm 20rem y lg 32rem). */
  w?: string;
  /** Desenfoque del fondo de detrás (el de `--mimi-overlay-blur`). */
  overlayBlur?: string;
}

/**
 * Carga. El fondo de la capa, el del panel, el texto y el anillo van en el CSS
 * (`--mimi-loading-bg`, `-panel-bg`, `-fg`, `-spinner`).
 */
export interface MimiLoadingTokens {
  /** El z-index de la capa (50). */
  z?: string;
  /** Desenfoque del fondo (el de `--mimi-overlay-blur`). */
  blur?: string;
  /** Sombra del panel (la de los paneles flotantes). */
  shadow?: string;
}

export interface MimiThemePreset {
  /** Solo informativo: no genera CSS. */
  name?: string;
  /**
   * Variables sueltas, con su nombre completo (`'--mimi-rim': 'initial'`), para lo que no tiene
   * propiedad propia. `variables` va a `:root` (antes que el resto del preset, que le gana) y
   * `darkVariables` a `.dark`. `initial` devuelve al componente su valor de respaldo.
   */
  variables?: MimiThemeVariables;
  darkVariables?: MimiThemeVariables;
  /** --mimi-radius */
  radius?: string;
  radii?: MimiRadiusTokens;
  colors?: MimiColorTokens;
  darkColors?: MimiColorTokens;
  shadows?: MimiShadowTokens;
  darkShadows?: MimiShadowTokens;
  fonts?: MimiFontTokens;
  motion?: MimiMotionTokens;
  effects?: MimiEffectTokens;
  controls?: MimiSharedTokens;
  components?: MimiComponentTokens;
}
