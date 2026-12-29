# API pública hasta la 1.0 (1.0-6)

Revisión de la API de ui-core de la tanda 2 de la 0.9.0 (26/11/2026, modo autónomo; rama `auto/0.9.0-tanda2-2026-11-26`). Desde la 1.0.0, lo que esté aquí solo cambia de forma compatible (spec 12). Contiene:

1. La **convención**: nombres, sufijos, entradas comunes, eventos, textos, configuración global y tokens.
2. Los **cambios** que la aplican (C1 a C9), con su motivo y si son RUPTURA (todos con su «Cómo actualizar» en el CHANGELOG «Por publicar»).
3. Las **decisiones del usuario** (P1 a P6, del 29/11/2026): cosas de gusto que quedaron pendientes en la revisión y que se aplicaron después.
4. El **inventario**, componente por componente: piezas, selectores, entradas, salidas, textos, variables propias y exports del `index.ts`. Los exports son la lista fija: `packages/ui-core/src/lib/api-1.0.spec.ts` la compara con los `index.ts` y falla si algo entra o sale sin pasar por aquí.

El inventario se escribió **antes de cambiar nada**, con cada inconsistencia marcada (⚠C1… ⚠P6); después de aplicar un cambio, la marca pasa a ✔ y el nombre a su forma nueva.

## 1. Convención

**Piezas y selectores**

- Clase `Mimi<Pieza>`; un componente de elemento, `mimi-<pieza>` (el kebab de la clase sin `Mimi`: `MimiDatePicker` ↔ `mimi-date-picker`).
- Una directiva sobre un elemento nativo, `elemento[mimi<Pieza>]` (`button[mimiBtn]`, `input[mimiInput]`, `td[mimiTd]`); una directiva de atributo, `[mimi<Pieza>]`; una plantilla, `ng-template[mimi<Pieza>]`.
- Si `Mimi<Pieza>` ya es el nombre de un tipo, la clase lleva un sufijo: `MimiTreeNodeTemplate` (`MimiTreeNode` es el nodo), `MimiTabElement` (`mimi-tab`; `MimiTab` es la plantilla), `MimiOptionItem` (`mimi-option`; `MimiOption` es la opción de Select).
- Cada componente con varias piezas exporta `Mimi<Componente>Imports`.

**Tipos, funciones y constantes exportados**

- Tipos e interfaces: `Mimi<Nombre>` (C4).
- Funciones y constantes: `mimi<Nombre>` y `MIMI_<NOMBRE>` (C5). Excepciones con forma propia de Angular: `inject<…>` y `provide<…>` (`injectMimiToast`, `provideMimiTheme`), `cn` y `withMessage`.
- Lo que solo usan otros componentes de Mimi no va en el `index.ts`: se importa del archivo (`@/components/ui/table/table`), como ya hacían Menu, Dialog y Select (C8).

**Entradas**

- Los controles de formulario aceptan las mismas: `disabled`, `readonly` (o su motivo de no tenerla), `invalid`, `touched`, `dirty` y `required` (las escribe el formulario), `id`, `aria-label`, `aria-labelledby` y `aria-describedby` (M.16: los ids del usuario se suman a los propios), `class`, `size` y `panelClass` si tienen panel. La tabla de qué control acepta cuál está en la spec 8.
- Límites: `min` y `max` cuando son del tipo del valor (Number Input y Slider: lo exige `FormValueControl`, y Signal Forms los escribe desde `min()`/`max()` del esquema); en las fechas, `minDate` y `maxDate`, también en Date Picker y Calendar (C2).
- Paneles: `presentation` (`auto`, `popover`, `sheet`, `fullscreen`) y `sheetTitle` (el título de la hoja; por defecto, el `aria-label`) en todos los que se abren en una hoja en el teléfono (C9); `side` y `align` donde el panel se puede colocar.
- Una directiva que agrega comportamiento a otro elemento lleva su prefijo en todas las entradas (`mimiTooltipSide`, `mimiBlockMessage`); una que es el componente de su elemento, no (`variant`, `size`, `align`) (C7).
- `size` es siempre `MimiSize` (`sm`, `md`, `lg`) con `MimiSized`, salvo la escala propia de Avatar (Pagination y Progress también desde P4).

**Salidas**

- Verbo en presente, sin «on»: `touch`, `create`, `remove`, `retry`, `run`, `finish`, `activate`, `paginate`, `searchChange`.
- Participio cuando el presente sería un evento del DOM que burbujea (`selected` de Menu Item y de Calendar: `select` lo es) o cuando avisa de algo que ya terminó, con su resultado (`closed` de Dialog, `rejected` de File Upload, `reordered` y `moved` de Sortable List). Sin excepciones (P3, decidido por el usuario el 29/11/2026).
- Los `model()` emiten `<nombre>Change` (Angular).

**Textos**

- Un componente con texto propio (visible o anunciado) tiene: la interfaz `Mimi<Componente>Text`, `MIMI_<COMPONENTE>_TEXT_EN` y `_ES`, el token `MIMI_<COMPONENTE>_TEXT` (en inglés por defecto) y `provideMimi<Componente>Text(parte)`, que acepta una parte.
- El nombre es el de la carpeta donde vive (C3).
- Sin texto propio, no tiene: Toggle Group, Input Mask, Input OTP y Progress no pintan ni anuncian nada que no ponga el usuario (su nombre, `aria-label`, y su contenido), así que no les falta. Card, Badge, Avatar, Separator, Skeleton, Table, Tabs, Toolbar, Tooltip, Accordion, Popover y Sheet, igual (Sheet y los menús en la hoja usan los de `MimiOverlayText`).
- Excepción: Form Field usa `MIMI_ERROR_MESSAGES` (`_EN`, `_ES`) y `provideMimiErrorMessages`: son mensajes por clave de error, no textos del componente.

**Configuración global**

- `Mimi<X>Config`, `MIMI_<X>_CONFIG_DEFAULT`, el token `MIMI_<X>_CONFIG` y `provideMimi<X>(parte)`: Overlay, Table, Toast y Loading (C6). El tema: `provideMimiTheme(preset)`.

**Tokens y atributos**

- Variables CSS `--mimi-<componente>-<propiedad>` con el nombre completo del componente (P5, 29/11/2026: `button`, `calendar`, `date-picker`, `date-range`, `file-upload`, `number-input`, `tags-input`, `toggle-group`; hasta la 0.8.0, `btn`, `cal`, `date`, `upload`, `dropzone`, `number`, `tags`, `toggle`), expuestas en el preset como `components.<componente>.<propiedad>`. Quedan los prefijos de siempre de Form Field (`field`), Input Mask (`mask`), Input OTP (`otp`) y Data Table (`table`, compartido con Table).
- Estado en `data-*`: `data-state`, `data-disabled`, `data-invalid`, `data-readonly`, `data-size`, `data-variant`, `data-tone`, `data-slot`.

## 2. Cambios (aplicados en esta tanda)

| Id  | Qué                                                                                                                                                                                                                                                                                                                                                                                               | Motivo                                                                                                                                                                                                                        | RUPTURA    |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- |
| C1  | Date Range: selector `mimi-date-range` → `mimi-date-range-picker` (la clase sigue siendo `MimiDateRangePicker`; el ítem de la CLI sigue siendo `date-range`)                                                                                                                                                                                                                                      | Selector y clase iguales, como `mimi-date-picker` / `MimiDatePicker`. Se cambia el selector y no la clase: `MimiDateRange` ya es el tipo del valor (`{ start, end }`), y «picker» empareja con Date Picker.                   | sí         |
| C2  | Calendar y Date Picker: `min`/`max` → `minDate`/`maxDate`                                                                                                                                                                                                                                                                                                                                         | La misma familia con el mismo nombre (Date Range ya los llamaba así, porque `FormValueControl` daría a `min` el tipo del periodo). Además, con `[formField]` Signal Forms no deja enlazar `[min]` (NG8022): con `minDate` sí. | sí         |
| C3  | `MimiDatePickerText`, `MIMI_DATE_PICKER_TEXT(_EN/_ES)` y `provideMimiDatePickerText` → `MimiCalendarText`, `MIMI_CALENDAR_TEXT(_EN/_ES)` y `provideMimiCalendarText`                                                                                                                                                                                                                              | Viven en `calendar/` y los usan Calendar, Date Picker y Date Range: el nombre es el de la carpeta.                                                                                                                            | sí         |
| C4  | Tipos sin prefijo → `MimiAvatarSize`, `MimiAvatarStatus`, `MimiBadgeVariant`, `MimiBadgeTone`, `MimiButtonVariant`, `MimiButtonTone`, `MimiButtonSize`, `MimiInputSize`, `MimiSeparatorOrientation`                                                                                                                                                                                               | Eran los 9 tipos públicos (de unos 150) sin `Mimi`; sin él chocan con los tipos del proyecto del usuario (`ButtonVariant`).                                                                                                   | sí         |
| C5  | Valores sin prefijo → `mimiAvatarVariants`, `mimiBadgeVariants`, `mimiButtonVariants`, `mimiInputVariants`, `mimiTextareaVariants`, `mimiSeparatorVariants`, `mimiResolveBadgeTone`, `mimiResolveButtonTone`                                                                                                                                                                                      | La misma regla que el resto de las funciones públicas (`mimiFormatDate`, `mimiCompareValues`…).                                                                                                                               | sí         |
| C6  | `MIMI_TOAST_DEFAULTS` → `MIMI_TOAST_CONFIG_DEFAULT`; Loading suma `MimiLoadingConfig` y `MIMI_LOADING_CONFIG_DEFAULT`, y `provideMimiLoading` acepta `Partial<MimiLoadingConfig>`                                                                                                                                                                                                                 | Una sola forma para la configuración global (la de Overlay y Table).                                                                                                                                                          | sí (Toast) |
| C7  | (anulado al revisar el inventario) Tooltip y `[mimiBlock]` ya cumplían la regla del prefijo: `delay` y `minDuration` son los nombres de la propiedad, y sus alias públicos son `mimiTooltipDelay`, `mimiBlockDelay` y `mimiBlockMinDuration`                                                                                                                                                      | La primera pasada del inventario leía el alias solo en la misma línea que `input(`.                                                                                                                                           | no         |
| C8  | Fuera del `index.ts` (siguen en su archivo): `MIMI_CHECKBOX_BOX_STYLES`, `injectMimiChipAnnouncer`, `MIMI_FORM_FIELD_CONTEXT`, `MimiFormFieldContext`, `MIMI_DEFAULT_ROW_ID`, `MIMI_TABLE_CELL`, `MIMI_TABLE_CELL_BG`, `MIMI_TABLE_HEAD`, `MIMI_TABLE_SCROLL_CELL`, `MIMI_TABLE_SORT_BUTTON`, `MIMI_TABLE_SORT_ICON`, `MIMI_TABLE_STACK`, `MimiThOutlet`, `mimiLabelCells`, `mimiClearStackRoles` | Piezas internas que solo usan otros componentes de Mimi (Tree, Combobox, Tags Input, Data Table) o el propio componente: quedaban en la API pública sin querer (como el `MimiSelectList` de la 0.7.0).                        | sí (menor) |
| C9  | `sheetTitle` en Date Picker, Date Range, `mimi-color-input` y Command Dialog (por defecto, el `aria-label`)                                                                                                                                                                                                                                                                                       | Los demás paneles que se abren en una hoja lo tienen. Sin él, con un `<mimi-form-field label>` (sin `aria-label`), la hoja de Date Picker salía sin título.                                                                   | no         |

**Además, en esta tanda y con la misma convención:** M.24 (Data Table con propiedades lógicas, RTL), M.16 y M.21 (`readonly`, `aria-labelledby` y `aria-describedby` en todos los controles) y M.1, M.3, M.6 y M.14 (en el informe, punto 4).

## 3. Decididas por el usuario (29/11/2026)

Las seis estaban pendientes desde el 26/11/2026 (cosas de gusto sin una opción claramente mejor); el usuario las decidió el 29/11/2026 y se aplicaron en un commit cada una, con sus pruebas.

| Id  | Qué                                                                                                                                                                                      | Opciones                                                                                                                                     | Decisión                                                                                                                                                                                                                                                                                                                                                                                                 |
| --- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| P1  | Data Table: `density` y `size` (1.0-8)                                                                                                                                                   | (a) unir en `size` y quitar `density`; (b) los dos, documentados como ejes distintos.                                                        | **Decidido por el usuario (29/11/2026): (b), sin pisarse.** `size` fija la base (texto, controles y alto de fila) y `density` solo ajusta el relleno vertical sobre ella (`compact` −4 px, `comfortable` +8 px; la cabecera, la mitad); ningún modo con alto fijo. Aplicado (spec 13, Data Table). **RUPTURA** (los tres tokens `*-comfortable`).                                                        |
| P2  | Input OTP: `success` (booleano) frente a `tone`                                                                                                                                          | (a) `tone="success"`; (b) `success`, como `invalid`.                                                                                         | **Decidido por el usuario (29/11/2026): (b).** Es un estado del valor (el código se comprobó), como `invalid`, no un color que se elige; `tone` es el color de Button, Badge, Progress y Menu. Sin cambio de código; lo fija una prueba (`input-otp.spec.ts`, «P2»).                                                                                                                                     |
| P3  | Nombres de eventos fuera de la regla: `datePick` (Calendar, en vez de `pick`) y los participios (`closed`, `selected`, `rejected`, `reordered`, `moved`)                                 | (a) renombrarlos a la regla estricta del presente; (b) dejarlos, con la regla del participio de arriba.                                      | **Decidido por el usuario (29/11/2026): (b), sin excepciones.** Se quedan los participios, y `datePick` de Calendar pasa a la misma regla que las demás listas: `selected`. **RUPTURA** (CHANGELOG).                                                                                                                                                                                                     |
| P4  | Pagination y Progress con `size` propio (`MimiPaginationSize`, `MimiProgressSize`, los dos `sm \| md \| lg`), sin heredar `mimiSize`                                                     | (a) `MimiSized` como el resto (heredan el tamaño de un `[mimiSize]` de arriba; Pagination pasaría de `sm` a `md` por defecto); (b) dejarlos. | **Decidido por el usuario (29/11/2026): (a) para los dos.** Heredan el tamaño con `MimiSized` como el resto (`MimiPaginationSize` y `MimiProgressSize` se quitan: `MimiSize`); Pagination pasa a `md` por defecto, y donde deba ser pequeña (el pie de Data Table) ese componente le pasa `size="sm"`. **RUPTURA** (CHANGELOG).                                                                          |
| P5  | Variables con abreviatura: `--mimi-btn-*`, `--mimi-upload-*` y `--mimi-dropzone*` (File Upload), `--mimi-number-*`, `--mimi-tags-*`, `--mimi-cal-*` y `--mimi-date-*`, `--mimi-toggle-*` | (a) renombrarlas al nombre del componente; (b) dejarlas.                                                                                     | **Decidido por el usuario (29/11/2026): (a).** Renombradas en todo (tema, componentes, sitio, spec y tabla de tokens; también el alias de Tailwind `dropzone*` → `file-upload-dropzone*`). Como un nombre viejo no da error, `ng g mimi` al actualizar busca en el CSS y las plantillas del usuario los nombres viejos y avisa con el nuevo, sin cambiar sus archivos (spec 5). **RUPTURA** (CHANGELOG). |
| P6  | `buttonVariants` y los demás `cva` (C5) son el nombre que conoce quien viene de shadcn/ui                                                                                                | (a) `mimiButtonVariants` (aplicado); (b) volver a `buttonVariants` como excepción.                                                           | **Decidido por el usuario (29/11/2026): (a).** Se queda como está (`mimiButtonVariants`…, la regla sin excepciones).                                                                                                                                                                                                                                                                                     |

## 4. Inventario

Por componente (la carpeta de `packages/ui-core/src/lib/components/`, más `utils` y `theme`). «Comunes» son las entradas de la convención (desde la M.16, también `aria-describedby` en Checkbox, Switch, Select, Combobox, Date Picker, Date Range, `mimi-color-input`, File Upload, Number Input, Slider, Tags Input, Toggle Group y Tree, aunque su fila no lo repita; la tabla completa, en la spec 8); `[(x)]` es un `model()`; `*`, obligatoria. Las plantillas y directivas sin entradas ni salidas pueden no tener fila: están en «Exports». «Variables propias» son las `--mimi-<componente>-*` que lee el componente (las del tema, en la spec 6).

### accordion

| Pieza                | Selector               | Entradas                                                                                  | Salidas |
| -------------------- | ---------------------- | ----------------------------------------------------------------------------------------- | ------- |
| `MimiAccordion`      | `mimi-accordion`       | `size`, `multiple`, `[(value)]`, `indicator`, `level`, `region`, comunes: disabled, class | —       |
| `MimiAccordionTitle` | `[mimiAccordionTitle]` | —                                                                                         | —       |
| `MimiAccordionStart` | `[mimiAccordionStart]` | —                                                                                         | —       |
| `MimiAccordionEnd`   | `[mimiAccordionEnd]`   | —                                                                                         | —       |
| `MimiAccordionItem`  | `mimi-accordion-item`  | `value`, `title`, comunes: disabled, class                                                | —       |

- **Variables propias** (`--mimi-…`): accordion-bg, accordion-border, accordion-content-text, accordion-h, accordion-hover, accordion-px, accordion-radius, accordion-text.
- **Exports** (`index.ts`): `MimiAccordion`, `MimiAccordionEnd`, `MimiAccordionImports`, `MimiAccordionIndicator`, `MimiAccordionItem`, `MimiAccordionStart`, `MimiAccordionTitle`.

### avatar

| Pieza                | Selector               | Entradas                                                 | Salidas |
| -------------------- | ---------------------- | -------------------------------------------------------- | ------- |
| `MimiAvatar`         | `mimi-avatar`          | `size` (escala propia, `MimiAvatarSize`), comunes: class | —       |
| `MimiAvatarImage`    | `img[mimiAvatarImage]` | `src`, comunes: class                                    | —       |
| `MimiAvatarFallback` | `mimi-avatar-fallback` | `label`, comunes: class                                  | —       |

- **Variables propias** (`--mimi-…`): avatar-bg, avatar-fg, avatar-radius, avatar-s, avatar-size, avatar-text.
- **Exports** (`index.ts`): `MimiAvatar`, `MimiAvatarFallback`, `MimiAvatarImage`, `MimiAvatarImports`, `MimiAvatarSize` ✔C4, `MimiAvatarStatus` ✔C4, `mimiAvatarVariants` ✔C5.

### badge

| Pieza       | Selector          | Entradas                                  | Salidas |
| ----------- | ----------------- | ----------------------------------------- | ------- |
| `MimiBadge` | `span[mimiBadge]` | `size`, `variant`, `tone`, comunes: class | —       |

- **Variables propias** (`--mimi-…`): badge-font-size, badge-font-weight, badge-h, badge-height, badge-px, badge-px-s, badge-radius.
- **Exports** (`index.ts`): `MimiBadge`, `MimiBadgeTone` ✔C4, `MimiBadgeVariant` ✔C4, `mimiBadgeVariants` ✔C5, `mimiResolveBadgeTone` ✔C5.

### button

| Pieza        | Selector                      | Entradas                                                       | Salidas |
| ------------ | ----------------------------- | -------------------------------------------------------------- | ------- |
| `MimiButton` | `button[mimiBtn], a[mimiBtn]` | `variant`, `tone`, `size`, `loading`, comunes: disabled, class | —       |

- **Variables propias** (`--mimi-…`) ✔P5: button-border-width, button-focus-ring-width, button-font-size, button-font-weight, button-gap, button-gap-s, button-h, button-height, button-letter-spacing, button-press-scale, button-px, button-px-s, button-radius, button-text.
- **Exports** (`index.ts`): `MimiButton`, `MimiButtonSize` ✔C4, `MimiButtonTone` ✔C4, `MimiButtonVariant` ✔C4, `mimiButtonVariants` ✔C5, `mimiResolveButtonTone` ✔C5.

### button-group

Agregado en la 0.9.4 (G5.10, D14), después de congelar la API: es una adición, no una ruptura.

| Pieza             | Selector            | Entradas                              | Salidas |
| ----------------- | ------------------- | ------------------------------------- | ------- |
| `MimiButtonGroup` | `[mimiButtonGroup]` | `size`, `orientation`, comunes: class | —       |

- Sin texto propio; el nombre del grupo es el `aria-label` del usuario. Sin variables propias: usa las de Button (`button-press-scale`, `button-hover-lift`) y `--mimi-border-width`.
- **Exports** (`index.ts`): `MimiButtonGroup`, `MimiButtonGroupOrientation`.

### calendar

| Pieza          | Selector        | Entradas                                                                                                                                             | Salidas        |
| -------------- | --------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- | -------------- |
| `MimiCalendar` | `mimi-calendar` | `size`, `[(value)]`, `mode`, `rangeStart`, `rangeEnd`, `minDate` ✔C2, `maxDate` ✔C2, `isDateDisabled`, `locale`, `weekStart`, `fill`, comunes: class | `selected` ✔P3 |

- **Textos** `MimiCalendarText` ✔C3 (de Calendar, Date Picker y Date Range): pickDate, pickRange, previous, next, changeView, today, goToday, unavailable, pickEnd, pickStart, days, required.
- **Variables propias** (`--mimi-…`) ✔P5: calendar-cell, calendar-cell-hover, calendar-cell-radius, calendar-cell-size, calendar-nav, calendar-range, calendar-selected-bg, calendar-selected-fg, calendar-today-ring.
- **Exports** (`index.ts`): `MIMI_CALENDAR_TEXT` ✔C3, `MIMI_CALENDAR_TEXT_EN` ✔C3, `MIMI_CALENDAR_TEXT_ES` ✔C3, `MIMI_TODAY`, `MimiCalendar`, `MimiCalendarText` ✔C3, `MimiCalendarView`, `MimiDate`, `MimiDateRange`, `fromMimiDate`, `mimiAddDays`, `mimiAddMonths`, `mimiClampDate`, `mimiDaysBetween`, `mimiFormatDate`, `mimiIsDate`, `mimiStartOfMonth`, `mimiWeekStart`, `mimiWeekday`, `provideMimiCalendarText` ✔C3, `toMimiDate`.

### card

| Pieza                 | Selector                | Entradas                                         | Salidas |
| --------------------- | ----------------------- | ------------------------------------------------ | ------- |
| `MimiCard`            | `[mimiCard]`            | `size`, `variant`, `interactive`, comunes: class | —       |
| `MimiCardHeader`      | `[mimiCardHeader]`      | comunes: class                                   | —       |
| `MimiCardTitle`       | `[mimiCardTitle]`       | comunes: class                                   | —       |
| `MimiCardDescription` | `[mimiCardDescription]` | comunes: class                                   | —       |
| `MimiCardContent`     | `[mimiCardContent]`     | comunes: class                                   | —       |
| `MimiCardFooter`      | `[mimiCardFooter]`      | comunes: class                                   | —       |

- **Variables propias** (`--mimi-…`): card-bg, card-border, card-border-hover, card-border-width, card-fg, card-flat-bg, card-foreground, card-gap, card-gap-s, card-p, card-padding, card-radius, card-shadow, card-shadow-elevated, card-shadow-hover.
- **Exports** (`index.ts`): `MimiCard`, `MimiCardContent`, `MimiCardDescription`, `MimiCardFooter`, `MimiCardHeader`, `MimiCardImports`, `MimiCardTitle`, `MimiCardVariant`.

### checkbox

| Pieza          | Selector        | Entradas                                                                                                                                           | Salidas |
| -------------- | --------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- | ------- |
| `MimiCheckbox` | `mimi-checkbox` | `size`, `[(checked)]`, `[(indeterminate)]`, comunes: disabled, readonly, invalid, touched, dirty, required, id, aria-label, aria-labelledby, class | `touch` |

- **Variables propias** (`--mimi-…`): checkbox-border, checkbox-check, checkbox-checked-bg, checkbox-radius, checkbox-s, checkbox-size.
- **Exports** (`index.ts`): `MimiCheckbox`.
- Fuera del índice (✔C8, en `checkbox.ts`): MIMI_CHECKBOX_BOX_STYLES.

### radio-group

Agregado en la 0.9.4 (G5.11, D14), después de congelar la API: es una adición, no una ruptura.

| Pieza                       | Selector                      | Entradas                                                                                                                                                            | Salidas |
| --------------------------- | ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------- |
| `MimiRadioGroup`            | `mimi-radio-group`            | `size`, `[(value)]`, `variant`, `orientation`, comunes: disabled, readonly, invalid, touched, dirty, required, aria-label, aria-labelledby, aria-describedby, class | `touch` |
| `MimiRadioGroupItem`        | `mimi-radio-group-item`       | `value`, comunes: disabled, aria-label, class                                                                                                                       | —       |
| `MimiRadioGroupIcon`        | `[mimiRadioGroupIcon]`        | comunes: class                                                                                                                                                      | —       |
| `MimiRadioGroupDescription` | `[mimiRadioGroupDescription]` | comunes: class                                                                                                                                                      | —       |

- Sin texto propio.
- **Variables propias** (`--mimi-…`): radio-group-border, radio-group-card-bg, radio-group-card-border, radio-group-card-padding, radio-group-card-radius, radio-group-checked, radio-group-dot, radio-group-gap.
- **Exports** (`index.ts`): `MimiRadioGroup`, `MimiRadioGroupDescription`, `MimiRadioGroupIcon`, `MimiRadioGroupImports`, `MimiRadioGroupItem`, `MimiRadioGroupOrientation`, `MimiRadioGroupVariant`.

### chip

| Pieza      | Selector    | Entradas                                              | Salidas  |
| ---------- | ----------- | ----------------------------------------------------- | -------- |
| `MimiChip` | `mimi-chip` | `size`, `removable`, `label`, comunes: invalid, class | `remove` |

- **Textos** `MimiChipText`: remove, added, removed.
- **Variables propias** (`--mimi-…`): chip-bg, chip-fg, chip-font-size, chip-foreground, chip-h, chip-height, chip-radius, chip-remove-size, chip-text.
- **Exports** (`index.ts`): `MIMI_CHIP_TEXT`, `MIMI_CHIP_TEXT_EN`, `MIMI_CHIP_TEXT_ES`, `MimiChip`, `MimiChipText`, `provideMimiChipText`.
- Fuera del índice (✔C8, en `chip.ts`): injectMimiChipAnnouncer.

### color-picker

| Pieza             | Selector            | Entradas                                                                                                                                                                                                                                     | Salidas |
| ----------------- | ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------- |
| `MimiColorPicker` | `mimi-color-picker` | `size`, `[(value)]`, `swatches`, `[(recent)]`, `showRecent`, `format`, comunes: disabled, readonly, invalid, touched, dirty, class                                                                                                           | `touch` |
| `MimiColorInput`  | `mimi-color-input`  | `size`, `[(value)]`, `swatches`, `[(recent)]`, `showRecent`, `format`, `placeholder`, `panelClass`, `presentation`, `sheetTitle` ✔C9, comunes: disabled, readonly, invalid, touched, dirty, required, id, aria-label, aria-labelledby, class | `touch` |

- **Textos** `MimiColorPickerText`: area, saturation, brightness (M.14; antes `areaValue`), hue, format, value, palette, recent, noRecent, pickColor, clipped, required.
- **Variables propias** (`--mimi-…`): color-picker-area-height, color-picker-area-radius, color-picker-bg, color-picker-hue-height, color-picker-padding, color-picker-radius, color-picker-shadow, color-picker-swatch-border, color-picker-swatch-gap, color-picker-thumb-border, color-picker-thumb-shadow, color-picker-width.
- **Exports** (`index.ts`): `MIMI_COLOR_PICKER_TEXT`, `MIMI_COLOR_PICKER_TEXT_EN`, `MIMI_COLOR_PICKER_TEXT_ES`, `MimiColorFormat`, `MimiColorInput`, `MimiColorPicker`, `MimiColorPickerImports`, `MimiColorPickerText`, `MimiHsv`, `MimiRgb`, `mimiFormatOklch`, `mimiHexToRgb`, `mimiHsvToRgb`, `mimiNormalizeHex`, `mimiOklchToRgb`, `mimiParseColor`, `mimiRgbToHex`, `mimiRgbToHsv`, `mimiRgbToOklch`, `provideMimiColorPickerText`.

### combobox

| Pieza                | Selector                          | Entradas                                                                                                                                                                                                                                                                                                               | Salidas                           |
| -------------------- | --------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------- |
| `MimiComboboxStart`  | `[mimiComboboxStart]`             | comunes: class                                                                                                                                                                                                                                                                                                         | —                                 |
| `MimiComboboxOption` | `ng-template[mimiComboboxOption]` | —                                                                                                                                                                                                                                                                                                                      | —                                 |
| `MimiCombobox`       | `mimi-combobox`                   | `size`, `options`, `[(value)]`, `multiple`, `hint`, `compareWith`, `filterWith`, `searchMode`, `creatable`, `loading`, `clearable`, `placeholder`, `panelClass`, `side`, `align`, `presentation`, `sheetTitle`, comunes: disabled, readonly, invalid, touched, dirty, required, id, aria-label, aria-labelledby, class | `touch`, `searchChange`, `create` |

- **Textos** `MimiComboboxText`: create, noResults, noResultsHint, noOptions, loading, results, help, more, clear.
- **Variables propias** (`--mimi-…`): combobox-height, combobox-menu-bg, combobox-menu-max-height, combobox-menu-shadow, combobox-option-height, combobox-option-hover, combobox-option-radius, combobox-radius.
- **Exports** (`index.ts`): `MIMI_COMBOBOX_TEXT`, `MIMI_COMBOBOX_TEXT_EN`, `MIMI_COMBOBOX_TEXT_ES`, `MimiCombobox`, `MimiComboboxImports`, `MimiComboboxOption`, `MimiComboboxStart`, `MimiComboboxText`, `provideMimiComboboxText`.

### command

| Pieza               | Selector                       | Entradas                                                                                                                                         | Salidas |
| ------------------- | ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------ | ------- |
| `MimiCommandIcon`   | `ng-template[mimiCommandIcon]` | —                                                                                                                                                | —       |
| `MimiCommandEmpty`  | `[mimiCommandEmpty]`           | —                                                                                                                                                | —       |
| `MimiCommand`       | `mimi-command`                 | `size`, `items`, `[(query)]`, `placeholder`, comunes: aria-label, class                                                                          | `run`   |
| `MimiCommandDialog` | `mimi-command-dialog`          | `size`, `[(open)]`, `items`, `placeholder`, `shortcut`, `presentation` (sin hoja: en el teléfono, pantalla completa), comunes: aria-label, class | `run`   |

- **Textos** `MimiCommandText`: placeholder, label, navigate, run, results, noResults, noResultsHint; opcional desde la 0.13.0: close.
- **Variables propias** (`--mimi-…`): command-active, command-icon-size, command-input-font-size, command-input-h, command-input-height, command-item-h, command-item-height, command-item-radius, command-list-height, command-text, command-top, command-width.
- **Exports** (`index.ts`): `MIMI_COMMAND_TEXT`, `MIMI_COMMAND_TEXT_EN`, `MIMI_COMMAND_TEXT_ES`, `MimiCommand`, `MimiCommandDialog`, `MimiCommandEmpty`, `MimiCommandGroup`, `MimiCommandIcon`, `MimiCommandIconContext`, `MimiCommandImports`, `MimiCommandItem`, `MimiCommandText`, `MimiCommandTone`, `provideMimiCommandText`.

### confirm

- **Textos** `MimiConfirmText`: confirm, cancel.
- **Variables propias** (`--mimi-…`): confirm-icon-bg, confirm-icon-fg, confirm-width.
- **Exports** (`index.ts`): `MIMI_CONFIRM_TEXT`, `MIMI_CONFIRM_TEXT_EN`, `MIMI_CONFIRM_TEXT_ES`, `MimiConfirmFn`, `MimiConfirmOptions`, `MimiConfirmText`, `injectMimiConfirm`, `provideMimiConfirmText`.

### context-menu

| Pieza                    | Selector                              | Entradas                                                                               | Salidas |
| ------------------------ | ------------------------------------- | -------------------------------------------------------------------------------------- | ------- |
| `MimiContextMenu`        | `mimi-context-menu`                   | `size`, `[(open)]`, `presentation`, `sheetTitle`, comunes: aria-label, disabled, class | —       |
| `MimiContextMenuTrigger` | `[mimiContextMenuTrigger]`            | `mimiContextMenuTriggerData`                                                           | —       |
| `MimiContextMenuContent` | `ng-template[mimiContextMenuContent]` | —                                                                                      | —       |

- **Exports** (`index.ts`): `MimiContextMenu`, `MimiContextMenuContent`, `MimiContextMenuImports`, `MimiContextMenuTrigger`, `MimiMenuCheckboxItem`, `MimiMenuItem`, `MimiMenuItemTone`, `MimiMenuLabel`, `MimiMenuRadioGroup`, `MimiMenuRadioItem`, `MimiMenuSeparator`, `MimiMenuSub`, `MimiMenuSubContent`, `MimiMenuSubTrigger`.

### data-table

| Pieza              | Selector                        | Entradas                                                                                                                                                                                                                                                                                                                  | Salidas |
| ------------------ | ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------- |
| `MimiTableCell`    | `ng-template[mimiTableCell]`    | `mimiTableCell`*                                                                                                                                                                                                                                                                                                          | —       |
| `MimiTableDetail`  | `ng-template[mimiTableDetail]`  | —                                                                                                                                                                                                                                                                                                                         | —       |
| `MimiTableActions` | `ng-template[mimiTableActions]` | —                                                                                                                                                                                                                                                                                                                         | —       |
| `MimiTableBulk`    | `ng-template[mimiTableBulk]`    | —                                                                                                                                                                                                                                                                                                                         | —       |
| `MimiTableEmpty`   | `[mimiTableEmpty]`              | —                                                                                                                                                                                                                                                                                                                         | —       |
| `MimiDataTable`    | `mimi-data-table`               | `size`, `data`, `columns`, `rowId`, `selectable`, `toolbar`, `loading`, `total`, `pageSizeOptions`, `paginationPosition`, `searchPlaceholder`, `[(selection)]`, `[(expanded)]`, `expandMode`, `[(sort)]`, `[(query)]`, `[(filters)]`, `[(page)]`, `[(pageSize)]`, `[(density)]` ✔P1, `mobile`, comunes: aria-label, class | —       |

- **Textos** `MimiDataTableText`: search, clearSearch, selectAll, selectRow, selected, clearSelection, filter, clearFilters, density, compact, comfortable, expand, select, details, actions, loading, empty, emptyHint, noResults, noResultsHint, range, refine, sortBy, showResults, ascending, descending, active, results.
- **Variables propias** (`--mimi-…`): table-bg, table-density-comfortable ✔P1, table-density-compact ✔P1, table-density-shift ✔P1, table-expanded-bg, table-font-size, table-sticky-shadow, table-text ✔P1, table-toolbar-height.
- **Exports** (`index.ts`): `MIMI_DATA_TABLE_TEXT`, `MIMI_DATA_TABLE_TEXT_EN`, `MIMI_DATA_TABLE_TEXT_ES`, `MimiDataTable`, `MimiDataTableImports`, `MimiDataTableText`, `MimiTableActions`, `MimiTableBulk`, `MimiTableCell`, `MimiTableCellContext`, `MimiTableColumn`, `MimiTableDensity`, `MimiTableDetail`, `MimiTableEmpty`, `MimiTableFilterOption`, `MimiTableFilters`, `MimiTablePaginationPosition`, `MimiTableRowContext`, `MimiTableSort`, `provideMimiDataTableText`.

### date-picker

| Pieza            | Selector           | Entradas                                                                                                                                                                                                                                                                    | Salidas |
| ---------------- | ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------- |
| `MimiDatePicker` | `mimi-date-picker` | `size`, `[(value)]`, `minDate` ✔C2, `maxDate` ✔C2, `isDateDisabled`, `locale`, `weekStart`, `format`, `placeholder`, `panelClass`, `presentation`, `sheetTitle` ✔C9, comunes: disabled, readonly, invalid, touched, dirty, required, id, aria-label, aria-labelledby, class | `touch` |

- **Variables propias** (`--mimi-…`) ✔P5: date-picker-menu-bg, date-picker-menu-shadow, date-picker-padding.
- **Exports** (`index.ts`): `MimiDatePicker`.

### date-range

| Pieza                 | Selector                     | Entradas                                                                                                                                                                                                                                                                       | Salidas |
| --------------------- | ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------- |
| `MimiDateRangePicker` | `mimi-date-range-picker` ✔C1 | `size`, `[(value)]`, `minDate`, `maxDate`, `isDateDisabled`, `presets`, `locale`, `weekStart`, `format`, `placeholder`, `panelClass`, `presentation`, `sheetTitle` ✔C9, comunes: disabled, readonly, invalid, touched, dirty, required, id, aria-label, aria-labelledby, class | `touch` |

- **Variables propias** (`--mimi-…`) ✔P5: date-picker-padding, date-range-presets-width.
- **Exports** (`index.ts`): `MimiDateRangePicker`, `MimiDateRangePreset`.

### dialog

| Pieza                   | Selector                         | Entradas                                                                                                                                                                       | Salidas      |
| ----------------------- | -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------ |
| `MimiDialog`            | `mimi-dialog`                    | `[(open)]`, `width`, `maxWidth`, `size` (el ancho), `padding`, `closeOnEscape`, `closeOnBackdropClick`, `disableClose`, `closeButton`, `autoFocus`, comunes: class, aria-label | `closed` ⚠P3 |
| `MimiDialogTrigger`     | `[mimiDialogTrigger]`            | —                                                                                                                                                                              | —            |
| `MimiDialogContent`     | `ng-template[mimiDialogContent]` | —                                                                                                                                                                              | —            |
| `MimiDialogHeader`      | `mimi-dialog-header`             | comunes: class                                                                                                                                                                 | —            |
| `MimiDialogTitle`       | `[mimiDialogTitle]`              | comunes: class                                                                                                                                                                 | —            |
| `MimiDialogDescription` | `[mimiDialogDescription]`        | comunes: class                                                                                                                                                                 | —            |
| `MimiDialogBody`        | `mimi-dialog-body`               | comunes: class                                                                                                                                                                 | —            |
| `MimiDialogFooter`      | `mimi-dialog-footer`             | comunes: class                                                                                                                                                                 | —            |
| `MimiDialogClose`       | `[mimiDialogClose]`              | `mimiDialogClose`                                                                                                                                                              | —            |

- **Textos** `MimiDialogText`: close.
- **Variables propias** (`--mimi-…`): dialog-bg, dialog-close-size, dialog-overlay, dialog-overlay-blur, dialog-padding, dialog-radius, dialog-shadow, dialog-width.
- **Exports** (`index.ts`): `MIMI_DIALOG_DATA`, `MIMI_DIALOG_TEXT`, `MIMI_DIALOG_TEXT_EN`, `MIMI_DIALOG_TEXT_ES`, `MimiDialog`, `MimiDialogBody`, `MimiDialogClose`, `MimiDialogConfig`, `MimiDialogContent`, `MimiDialogDescription`, `MimiDialogFooter`, `MimiDialogHeader`, `MimiDialogImports`, `MimiDialogRef`, `MimiDialogService`, `MimiDialogText`, `MimiDialogTitle`, `MimiDialogTrigger`, `provideMimiDialogText`.

### dropdown-menu

| Pieza                     | Selector                               | Entradas                                                                                      | Salidas |
| ------------------------- | -------------------------------------- | --------------------------------------------------------------------------------------------- | ------- |
| `MimiDropdownMenu`        | `mimi-dropdown-menu`                   | `size`, `[(open)]`, `side`, `align`, `presentation`, `sheetTitle`, comunes: aria-label, class | —       |
| `MimiDropdownMenuTrigger` | `[mimiDropdownMenuTrigger]`            | —                                                                                             | —       |
| `MimiDropdownMenuContent` | `ng-template[mimiDropdownMenuContent]` | —                                                                                             | —       |

- **Exports** (`index.ts`): `MimiDropdownMenu`, `MimiDropdownMenuAlign`, `MimiDropdownMenuContent`, `MimiDropdownMenuImports`, `MimiDropdownMenuSide`, `MimiDropdownMenuTrigger`, `MimiMenuCheckboxItem`, `MimiMenuItem`, `MimiMenuItemTone`, `MimiMenuLabel`, `MimiMenuRadioGroup`, `MimiMenuRadioItem`, `MimiMenuSeparator`, `MimiMenuSub`, `MimiMenuSubContent`, `MimiMenuSubTrigger`.

### empty

Agregado en la 0.9.4 (G5.9, D14), después de congelar la API: es una adición, no una ruptura.

| Pieza                  | Selector                 | Entradas                          | Salidas |
| ---------------------- | ------------------------ | --------------------------------- | ------- |
| `MimiEmpty`            | `mimi-empty`             | `size`, `variant`, comunes: class | —       |
| `MimiEmptyIcon`        | `[mimiEmptyIcon]`        | comunes: class                    | —       |
| `MimiEmptyTitle`       | `[mimiEmptyTitle]`       | comunes: class                    | —       |
| `MimiEmptyDescription` | `[mimiEmptyDescription]` | comunes: class                    | —       |
| `MimiEmptyActions`     | `[mimiEmptyActions]`     | comunes: class                    | —       |

- Sin texto propio: no pinta ni anuncia nada que no ponga el usuario.
- **Variables propias** (`--mimi-…`): empty-border, empty-gap-s, empty-icon-bg, empty-icon-fg, empty-icon-s, empty-icon-size, empty-p, empty-padding, empty-radius, empty-svg, empty-text, empty-title.
- **Exports** (`index.ts`): `MimiEmpty`, `MimiEmptyActions`, `MimiEmptyDescription`, `MimiEmptyIcon`, `MimiEmptyImports`, `MimiEmptyTitle`, `MimiEmptyVariant`.

### file-upload

| Pieza            | Selector           | Entradas                                                                                                                                                                                    | Salidas                 |
| ---------------- | ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------- |
| `MimiFileUpload` | `mimi-file-upload` | `size`, `[(value)]`, `accept`, `multiple`, `maxSize`, `maxFiles`, `heading`, `hint`, comunes: disabled, readonly, invalid, touched, dirty, required, id, aria-label, aria-labelledby, class | `rejected` ⚠P3, `touch` |
| `MimiFileIcon`   | `[mimiFileIcon]`   | —                                                                                                                                                                                           | —                       |
| `MimiFileList`   | `mimi-file-list`   | `emptyFocus`, comunes: aria-label, class                                                                                                                                                    | —                       |
| `MimiFileItem`   | `mimi-file-item`   | `file`, `name`, `size` (el peso, no la escala), `type`, `thumbnailUrl`, `status`, `progress`, `error`, `retryable`, comunes: class                                                          | `remove`, `retry`       |

- **Textos** `MimiFileUploadText`: title, drop, readonly, list, uploading, uploaded, retry, remove, tooLarge, wrongType, tooMany, added, rejected, done, failed, required.
- **Variables propias** (`--mimi-…`) ✔P5: file-upload-active-bg, file-upload-active-border, file-upload-bg, file-upload-border, file-upload-dropzone-active, file-upload-dropzone-active-border, file-upload-height, file-upload-hint, file-upload-icon-s, file-upload-icon-size, file-upload-item-radius, file-upload-min-h, file-upload-p, file-upload-radius, file-upload-svg, file-upload-thumb-size, file-upload-title.
- **Exports** (`index.ts`): `MIMI_FILE_UPLOAD_TEXT`, `MIMI_FILE_UPLOAD_TEXT_EN`, `MIMI_FILE_UPLOAD_TEXT_ES`, `MimiFileIcon`, `MimiFileItem`, `MimiFileList`, `MimiFileRejection`, `MimiFileStatus`, `MimiFileUpload`, `MimiFileUploadImports`, `MimiFileUploadText`, `mimiFileMatchesAccept`, `mimiFormatFileSize`, `provideMimiFileUploadText`.

### form-field

| Pieza           | Selector          | Entradas                                                                        | Salidas |
| --------------- | ----------------- | ------------------------------------------------------------------------------- | ------- |
| `MimiFormError` | `mimi-form-error` | comunes: class                                                                  | —       |
| `MimiFormField` | `mimi-form-field` | `label`, `errors`, `description`, `hint`, `showError`, comunes: required, class | —       |

- **Variables propias** (`--mimi-…`): field-error, field-gap, field-label-size, field-label-weight.
- **Exports** (`index.ts`): `MIMI_ERROR_MESSAGES`, `MIMI_ERROR_MESSAGES_EN`, `MIMI_ERROR_MESSAGES_ES`, `MimiErrorMessage`, `MimiErrorMessages`, `MimiFormError`, `MimiFormField`, `MimiFormFieldImports`, `mimiErrorText`, `provideMimiErrorMessages`, `withMessage`.
- Fuera del índice (✔C8, en `form-error.ts`): MIMI_FORM_FIELD_CONTEXT, MimiFormFieldContext.

### image-preview

Agregado en la 0.9.4 (G5.4, D14), después de congelar la API: es una adición, no una ruptura.

| Pieza              | Selector             | Entradas                                               | Salidas |
| ------------------ | -------------------- | ------------------------------------------------------ | ------- |
| `MimiImagePreview` | `mimi-image-preview` | `images` (obligatoria), `galleryClass`, comunes: class | —       |

- Métodos: `open(index?)`, `close()`; señal `index`. `exportAs`: `mimiImagePreview`.
- Textos: `MIMI_IMAGE_PREVIEW_TEXT` (`view`, `viewer`, `counter`, `previous`, `next`, `zoomIn`, `zoomOut`, `rotate`, `download`, `close`, `thumbnails`; opcionales desde la 0.9.5: `zoomHelp`, `zoomLevel`), `MIMI_IMAGE_PREVIEW_TEXT_EN`, `MIMI_IMAGE_PREVIEW_TEXT_ES`, `provideMimiImagePreviewText`.
- **Variables propias** (`--mimi-…`): image-preview-radius, image-preview-tool.
- **Exports** (`index.ts`): `MimiImage`, `MimiImagePreview`, `MimiImagePreviewImports`, `MimiImagePreviewText`, `MIMI_IMAGE_PREVIEW_TEXT`, `MIMI_IMAGE_PREVIEW_TEXT_EN`, `MIMI_IMAGE_PREVIEW_TEXT_ES`, `provideMimiImagePreviewText`.

### input

| Pieza       | Selector           | Entradas                            | Salidas |
| ----------- | ------------------ | ----------------------------------- | ------- |
| `MimiInput` | `input[mimiInput]` | `size`, `showError`, comunes: class | —       |

- **Variables propias** (`--mimi-…`): input-background, input-bg, input-border, input-border-focus, input-border-width, input-disabled-opacity, input-error, input-fg, input-focus-ring-width, input-font-size, input-h, input-height, input-placeholder, input-px, input-radius, input-text.
- **Exports** (`index.ts`): `MimiInput`, `MimiInputSize` ✔C4, `mimiInputVariants` ✔C5.

### input-group

Agregado en la 0.10.0, después de congelar la API: es una adición, no una ruptura.

| Pieza                  | Selector                       | Entradas                  | Salidas |
| ---------------------- | ------------------------------ | ------------------------- | ------- |
| `MimiInputGroup`       | `[mimiInputGroup]`             | `size`, comunes: class    | —       |
| `MimiInputGroupText`   | `[mimiInputGroupText]`         | `variant`, comunes: class | —       |
| `MimiInputGroupButton` | `button[mimiInputGroupButton]` | `variant`, comunes: class | —       |

- Sin textos propios (todo lo que dice lo pone el usuario).
- **Exports** (`index.ts`): `MimiInputGroup`, `MimiInputGroupButton`, `MimiInputGroupButtonVariant`, `MimiInputGroupImports`, `MimiInputGroupText`, `MimiInputGroupTextVariant`.

### input-mask

| Pieza            | Selector           | Entradas                                                                                                                                                                                                    | Salidas |
| ---------------- | ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------- |
| `MimiMaskPrefix` | `[mimiMaskPrefix]` | comunes: class                                                                                                                                                                                              | —       |
| `MimiMaskStart`  | `[mimiMaskStart]`  | comunes: class                                                                                                                                                                                              | —       |
| `MimiMaskEnd`    | `[mimiMaskEnd]`    | comunes: class                                                                                                                                                                                              | —       |
| `MimiInputMask`  | `mimi-input-mask`  | `size`, `[(value)]`, `mask`*, `inputmode`, `autocomplete`, `placeholder`, `ghost`, comunes: disabled, readonly, invalid, touched, dirty, required, id, aria-label, aria-labelledby, aria-describedby, class | `touch` |

- Sin textos propios (todo lo que dice lo pone el usuario).
- **Variables propias** (`--mimi-…`): mask-gap, mask-placeholder, mask-prefix-bg, mask-prefix-height, mask-prefix-radius.
- **Exports** (`index.ts`): `MimiInputMask`, `MimiInputMaskImports`, `MimiMaskEnd`, `MimiMaskPrefix`, `MimiMaskStart`, `mimiApplyMask`, `mimiMaskLength`, `mimiUnmask`.

### input-otp

| Pieza                   | Selector                             | Entradas                                                                                                                                                                                                                              | Salidas |
| ----------------------- | ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------- |
| `MimiInputOtpSeparator` | `ng-template[mimiInputOtpSeparator]` | —                                                                                                                                                                                                                                     | —       |
| `MimiInputOtp`          | `mimi-input-otp`                     | `size`, `[(value)]`, `length`, `separatorAfter`, `separator`, `alphanumeric`, `success` ✔P2, `autocomplete`, comunes: disabled, readonly, invalid, touched, dirty, required, id, aria-label, aria-labelledby, aria-describedby, class | `touch` |

- Sin textos propios (un solo `<input>` con el nombre del usuario).
- **Variables propias** (`--mimi-…`): otp-bg, otp-border, otp-caret, otp-font-size, otp-gap, otp-gap-s, otp-h, otp-height, otp-radius, otp-separator, otp-text, otp-w, otp-width.
- **Exports** (`index.ts`): `MimiInputOtp`, `MimiInputOtpImports`, `MimiInputOtpSeparator`.

### loading

| Pieza       | Selector      | Entradas                                                                                   | Salidas |
| ----------- | ------------- | ------------------------------------------------------------------------------------------ | ------- |
| `MimiBlock` | `[mimiBlock]` | `mimiBlock`, `mimiBlockMessage`, `mimiBlockDelay`, `mimiBlockMinDuration`, `mimiBlockSize` | —       |

- **Textos** `MimiLoadingText`: loading, done.
- **Variables propias** (`--mimi-…`): loading-bg, loading-blur, loading-fg, loading-panel-bg, loading-shadow, loading-spinner, loading-z.
- **Exports** (`index.ts`): `MIMI_LOADING_CONFIG`, `MIMI_LOADING_CONFIG_DEFAULT` ✔C6, `MimiLoadingConfig` ✔C6, `MIMI_LOADING_TEXT`, `MIMI_LOADING_TEXT_EN`, `MIMI_LOADING_TEXT_ES`, `MimiBlock`, `MimiLoadingOptions`, `MimiLoadingRef`, `MimiLoadingService`, `MimiLoadingText`, `injectMimiLoading`, `provideMimiLoading`, `provideMimiLoadingText`.

### menu

| Pieza                  | Selector                          | Entradas                                                         | Salidas        |
| ---------------------- | --------------------------------- | ---------------------------------------------------------------- | -------------- |
| `MimiMenuItem`         | `mimi-menu-item`                  | `tone`, `shortcut`, `textValue`, comunes: disabled, class        | `selected` ⚠P3 |
| `MimiMenuCheckboxItem` | `mimi-menu-checkbox-item`         | `[(checked)]`, `shortcut`, `textValue`, comunes: disabled, class | —              |
| `MimiMenuRadioGroup`   | `mimi-menu-radio-group`           | `[(value)]`, comunes: aria-label, class                          | —              |
| `MimiMenuRadioItem`    | `mimi-menu-radio-item`            | `value`*, `textValue`, comunes: disabled, class                  | —              |
| `MimiMenuLabel`        | `mimi-menu-label`                 | comunes: class                                                   | —              |
| `MimiMenuSeparator`    | `mimi-menu-separator`             | comunes: class                                                   | —              |
| `MimiMenuSubTrigger`   | `mimi-menu-sub-trigger`           | `textValue`, comunes: disabled, class                            | —              |
| `MimiMenuSubContent`   | `ng-template[mimiMenuSubContent]` | —                                                                | —              |
| `MimiMenuSub`          | `mimi-menu-sub`                   | comunes: class                                                   | —              |

- **Variables propias** (`--mimi-…`): menu-bg, menu-border, menu-danger, menu-danger-hover, menu-item-h, menu-item-height, menu-item-hover, menu-item-radius, menu-radius, menu-shadow, menu-shortcut, menu-text, menu-width.
- **Exports** (`index.ts`): `MimiMenuCheckboxItem`, `MimiMenuItem`, `MimiMenuItemTone`, `MimiMenuItemsImports`, `MimiMenuLabel`, `MimiMenuRadioGroup`, `MimiMenuRadioItem`, `MimiMenuSeparator`, `MimiMenuSub`, `MimiMenuSubContent`, `MimiMenuSubTrigger`.

### number-input

| Pieza             | Selector            | Entradas                                                                                                                                                                             | Salidas |
| ----------------- | ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------- |
| `MimiNumberInput` | `mimi-number-input` | `size`, `[(value)]`, `min`, `max`, `step`, `format`, `locale`, `placeholder`, comunes: disabled, readonly, invalid, touched, dirty, required, id, aria-label, aria-labelledby, class | `touch` |

- **Textos** `MimiNumberInputText`: decrement, increment.
- **Variables propias** (`--mimi-…`) ✔P5: number-input-button-hover, number-input-button-radius, number-input-button-size, number-input-height, number-input-px, number-input-radius.
- **Exports** (`index.ts`): `MIMI_NUMBER_INPUT_TEXT`, `MIMI_NUMBER_INPUT_TEXT_EN`, `MIMI_NUMBER_INPUT_TEXT_ES`, `MimiNumberInput`, `MimiNumberInputText`, `provideMimiNumberInputText`.

### option-list

| Pieza            | Selector         | Entradas                                    | Salidas |
| ---------------- | ---------------- | ------------------------------------------- | ------- |
| `MimiOptgroup`   | `mimi-optgroup`  | `label`                                     | —       |
| `MimiOptionItem` | `mimi-option`    | `value`, `label`, `hint`, comunes: disabled | —       |
| `MimiHighlight`  | `mimi-highlight` | `text`*, `query`, comunes: class            | —       |

- **Exports** (`index.ts`): `MimiCompareWith`, `MimiHighlight`, `MimiListFilter`, `MimiListOption`, `MimiListOptionContext`, `MimiListOptionGroup`, `MimiOptgroup`, `MimiOptionItem`, `MimiSearchMode`, `mimiCompareFn`, `mimiDefaultListFilter`, `mimiNormalizeText`.

### pagination

| Pieza            | Selector          | Entradas                                                                                                             | Salidas    |
| ---------------- | ----------------- | -------------------------------------------------------------------------------------------------------------------- | ---------- |
| `MimiPagination` | `mimi-pagination` | `[(page)]`, `[(pageSize)]`, `total`*, `pageSizeOptions`, `size` ✔P4, `variant`, comunes: disabled, aria-label, class | `paginate` |

- **Textos** `MimiPaginationText`: label, previous, next, page, pageSize, pageSizeOption, outOfRange, announce.
- **Variables propias** (`--mimi-…`): pagination-bg, pagination-blur, pagination-border, pagination-error, pagination-input-width, pagination-item-size, pagination-shadow.
- **Exports** (`index.ts`): `MIMI_PAGINATION_TEXT`, `MIMI_PAGINATION_TEXT_EN`, `MIMI_PAGINATION_TEXT_ES`, `MimiPagination`, `MimiPaginationEvent`, `MimiPaginationImports`, `MimiPaginationText`, `MimiPaginationVariant`, `provideMimiPaginationText`.

### password

| Pieza          | Selector        | Entradas                                                       | Salidas |
| -------------- | --------------- | -------------------------------------------------------------- | ------- |
| `MimiPassword` | `mimi-password` | `size`, `meter`, `rules`, `strength`, comunes: readonly, class | —       |

- **Textos** `MimiPasswordText`: show, weak, medium, strong, announce, minLength, uppercase, number, symbol.
- **Variables propias** (`--mimi-…`): password-meter-gap, password-meter-height, password-meter-track, password-toggle-hover, password-toggle-radius, password-toggle-size.
- **Exports** (`index.ts`): `MIMI_PASSWORD_TEXT`, `MIMI_PASSWORD_TEXT_EN`, `MIMI_PASSWORD_TEXT_ES`, `MimiPassword`, `MimiPasswordLevel`, `MimiPasswordRule`, `MimiPasswordText`, `mimiPasswordLevel`, `provideMimiPasswordText`.

### popover

| Pieza                    | Selector                          | Entradas                                                                                                                                | Salidas |
| ------------------------ | --------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- | ------- |
| `MimiPopover`            | `mimi-popover`                    | `size`, `[(open)]`, `blocked`, `side`, `align`, `arrow`, `presentation`, `mobilePresentation`, `sheetTitle`, comunes: aria-label, class | —       |
| `MimiPopoverTrigger`     | `[mimiPopoverTrigger]`            | —                                                                                                                                       | —       |
| `MimiPopoverContent`     | `ng-template[mimiPopoverContent]` | —                                                                                                                                       | —       |
| `MimiPopoverTitle`       | `[mimiPopoverTitle]`              | comunes: class                                                                                                                          | —       |
| `MimiPopoverDescription` | `[mimiPopoverDescription]`        | comunes: class                                                                                                                          | —       |
| `MimiPopoverClose`       | `[mimiPopoverClose]`              | —                                                                                                                                       | —       |

- **Variables propias** (`--mimi-…`): popover-arrow, popover-arrow-offset, popover-bg, popover-border, popover-padding, popover-radius, popover-shadow, popover-w.
- **Exports** (`index.ts`): `MimiPopover`, `MimiPopoverAlign`, `MimiPopoverClose`, `MimiPopoverContent`, `MimiPopoverDescription`, `MimiPopoverImports`, `MimiPopoverSide`, `MimiPopoverTitle`, `MimiPopoverTrigger`.

### progress

| Pieza          | Selector        | Entradas                                                                                 | Salidas |
| -------------- | --------------- | ---------------------------------------------------------------------------------------- | ------- |
| `MimiProgress` | `mimi-progress` | `value`, `max`, `tone`, `shape`, `size` ✔P4, comunes: aria-label, aria-labelledby, class | —       |

- Sin textos propios (el nombre lo pone el usuario; el porcentaje es un número).
- **Variables propias** (`--mimi-…`): progress-circle-size, progress-circle-width, progress-fill, progress-height, progress-track.
- **Exports** (`index.ts`): `MimiProgress`, `MimiProgressShape`, `MimiProgressTone`.

### scroll-area

Agregado en la 0.9.4 (G5.12, D14), después de congelar la API: es una adición, no una ruptura.

| Pieza            | Selector           | Entradas                                                            | Salidas |
| ---------------- | ------------------ | ------------------------------------------------------------------- | ------- |
| `MimiScrollArea` | `[mimiScrollArea]` | `orientation`, `edges`, comunes: aria-label, aria-labelledby, class | —       |

- Sin texto propio. `exportAs: 'mimiScrollArea'`; `overflows` (signal de solo lectura) dice si el contenido no cabe.
- **Variables propias** (`--mimi-…`): scrollbar-fade, scrollbar-shadow, scrollbar-size, scrollbar-thumb, scrollbar-track, scrollbar-width.
- **Exports** (`index.ts`): `MimiScrollArea`, `MimiScrollAreaOrientation`.

### select

| Pieza                 | Selector                        | Entradas                                                                                                                                                                                                                                                                                                                           | Salidas                 |
| --------------------- | ------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------- |
| `MimiSelectOption`    | `ng-template[mimiSelectOption]` | —                                                                                                                                                                                                                                                                                                                                  | —                       |
| `MimiSelectHighlight` | `mimi-select-highlight`         | `text`*, `query`, comunes: class                                                                                                                                                                                                                                                                                                   | —                       |
| `MimiSelect`          | `mimi-select`                   | `size`, `options`, `[(value)]`, `compareWith`, `placeholder`, `search`, `searchPlaceholder`, `filterWith`, `searchMode`, `clearable`, `loading`, `panelClass`, `side`, `align`, `matchWidth`, `presentation`, `sheetTitle`, comunes: disabled, readonly, invalid, touched, dirty, required, id, aria-label, aria-labelledby, class | `touch`, `searchChange` |

- **Textos** `MimiSelectText`: search, results, noResults, noResultsFor, loading, clear.
- **Variables propias** (`--mimi-…`): select-border, select-height, select-menu-bg, select-menu-shadow, select-option-height, select-option-hover, select-option-radius, select-radius, select-trigger-bg.
- **Exports** (`index.ts`): `MIMI_SELECT_TEXT`, `MIMI_SELECT_TEXT_EN`, `MIMI_SELECT_TEXT_ES`, `MimiOption`, `MimiOptionGroup`, `MimiSelect`, `MimiSelectFilter`, `MimiSelectHighlight`, `MimiSelectImports`, `MimiSelectOption`, `MimiSelectOptionContext`, `MimiSelectText`, `provideMimiSelectText`.

### separator

| Pieza           | Selector         | Entradas                                    | Salidas |
| --------------- | ---------------- | ------------------------------------------- | ------- |
| `MimiSeparator` | `mimi-separator` | `orientation`, `decorative`, comunes: class | —       |

- **Variables propias** (`--mimi-…`): separator-color, separator-size.
- **Exports** (`index.ts`): `MimiSeparator`, `MimiSeparatorOrientation` ✔C4, `mimiSeparatorVariants` ✔C5.

### sheet

| Pieza                  | Selector                        | Entradas                                                                              | Salidas |
| ---------------------- | ------------------------------- | ------------------------------------------------------------------------------------- | ------- |
| `MimiSheet`            | `mimi-sheet`                    | `size`, `[(open)]`, `side`, `closeButton`, `disableClose`, comunes: aria-label, class | —       |
| `MimiSheetTrigger`     | `[mimiSheetTrigger]`            | —                                                                                     | —       |
| `MimiSheetContent`     | `ng-template[mimiSheetContent]` | —                                                                                     | —       |
| `MimiSheetHeader`      | `[mimiSheetHeader]`             | comunes: class                                                                        | —       |
| `MimiSheetTitle`       | `[mimiSheetTitle]`              | comunes: class                                                                        | —       |
| `MimiSheetDescription` | `[mimiSheetDescription]`        | comunes: class                                                                        | —       |
| `MimiSheetBody`        | `[mimiSheetBody]`               | comunes: class                                                                        | —       |
| `MimiSheetFooter`      | `[mimiSheetFooter]`             | comunes: class                                                                        | —       |
| `MimiSheetClose`       | `[mimiSheetClose]`              | —                                                                                     | —       |

- **Exports** (`index.ts`): `MimiSheet`, `MimiSheetBody`, `MimiSheetClose`, `MimiSheetContent`, `MimiSheetDescription`, `MimiSheetFooter`, `MimiSheetHeader`, `MimiSheetImports`, `MimiSheetSide`, `MimiSheetTitle`, `MimiSheetTrigger`.

### sidebar

Agregado en la 0.9.4 (G5.1, D14), después de congelar la API: es una adición, no una ruptura.

| Pieza                   | Selector                                      | Entradas                                                                        | Salidas                         |
| ----------------------- | --------------------------------------------- | ------------------------------------------------------------------------------- | ------------------------------- |
| `MimiSidebar`           | `mimi-sidebar`                                | `collapsed` (model), `open` (model), `breakpoint`, `aria-label`, comunes: class | `collapsedChange`, `openChange` |
| `MimiSidebarCollapse`   | `button[mimiSidebarCollapse]`                 | `aria-label`, comunes: class                                                    | —                               |
| `MimiSidebarTrigger`    | `button[mimiSidebarTrigger]`                  | `mimiSidebarTrigger` (obligatoria), `aria-label`, comunes: class                | —                               |
| `MimiSidebarHeader`     | `[mimiSidebarHeader]`                         | comunes: class                                                                  | —                               |
| `MimiSidebarContent`    | `[mimiSidebarContent]`                        | comunes: class                                                                  | —                               |
| `MimiSidebarFooter`     | `[mimiSidebarFooter]`                         | comunes: class                                                                  | —                               |
| `MimiSidebarGroup`      | `[mimiSidebarGroup]`                          | comunes: class                                                                  | —                               |
| `MimiSidebarGroupLabel` | `[mimiSidebarGroupLabel]`                     | comunes: class                                                                  | —                               |
| `MimiSidebarItem`       | `a[mimiSidebarItem], button[mimiSidebarItem]` | `current`, `tooltip`, comunes: class                                            | —                               |
| `MimiSidebarLabel`      | `[mimiSidebarLabel]`                          | comunes: class                                                                  | —                               |
| `MimiSidebarBadge`      | `[mimiSidebarBadge]`                          | comunes: class                                                                  | —                               |

- Métodos de `MimiSidebar`: `toggle()`, `close()`; señales `mobile` e `isCollapsed`. `exportAs`: `mimiSidebar`.
- Textos: `MIMI_SIDEBAR_TEXT` (`collapse`, `expand`, `open`), `MIMI_SIDEBAR_TEXT_EN`, `MIMI_SIDEBAR_TEXT_ES`, `provideMimiSidebarText`.
- **Variables propias** (`--mimi-…`): sidebar-badge-bg, sidebar-badge-fg, sidebar-bg, sidebar-border, sidebar-button, sidebar-item-current, sidebar-item-height, sidebar-item-hover, sidebar-padding, sidebar-sheet-width, sidebar-text, sidebar-width, sidebar-width-collapsed.
- **Exports** (`index.ts`): `MimiSidebar`, `MimiSidebarBadge`, `MimiSidebarCollapse`, `MimiSidebarContent`, `MimiSidebarFooter`, `MimiSidebarGroup`, `MimiSidebarGroupLabel`, `MimiSidebarHeader`, `MimiSidebarImports`, `MimiSidebarItem`, `MimiSidebarLabel`, `MimiSidebarText`, `MimiSidebarTrigger`, `MIMI_SIDEBAR_TEXT`, `MIMI_SIDEBAR_TEXT_EN`, `MIMI_SIDEBAR_TEXT_ES`, `provideMimiSidebarText`.

### skeleton

| Pieza          | Selector        | Entradas       | Salidas |
| -------------- | --------------- | -------------- | ------- |
| `MimiSkeleton` | `mimi-skeleton` | comunes: class | —       |

- **Variables propias** (`--mimi-…`): skeleton-bg, skeleton-duration, skeleton-radius.
- **Exports** (`index.ts`): `MimiSkeleton`.

### slider

| Pieza        | Selector      | Entradas                                                                                                                                                                                         | Salidas |
| ------------ | ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------- |
| `MimiSlider` | `mimi-slider` | `size`, `[(value)]`, `range`, `min`, `max`, `bounds`, `step`, `marks`, `format`, `showValue`, comunes: disabled, readonly, invalid, touched, dirty, required, aria-label, aria-labelledby, class | `touch` |

- **Textos** `MimiSliderText`: minimum, maximum.
- **Variables propias** (`--mimi-…`): slider-fill, slider-h, slider-height, slider-thumb, slider-thumb-s, slider-thumb-shadow, slider-thumb-size, slider-track.
- **Exports** (`index.ts`): `MIMI_SLIDER_TEXT`, `MIMI_SLIDER_TEXT_EN`, `MIMI_SLIDER_TEXT_ES`, `MimiSlider`, `MimiSliderMark`, `MimiSliderShowValue`, `MimiSliderText`, `MimiSliderValue`, `provideMimiSliderText`.

### sortable-list

| Pieza                      | Selector                                   | Entradas                                                                                                                               | Salidas                      |
| -------------------------- | ------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------- |
| `MimiSortableGroup`        | `mimi-sortable-group, [mimiSortableGroup]` | —                                                                                                                                      | `moved` ⚠P3                  |
| `MimiSortableItemTemplate` | `ng-template[mimiSortableItem]`            | —                                                                                                                                      | —                            |
| `MimiSortableHeader`       | `[mimiSortableHeader]`                     | —                                                                                                                                      | —                            |
| `MimiSortableFooter`       | `[mimiSortableFooter]`                     | —                                                                                                                                      | —                            |
| `MimiSortableList`         | `mimi-sortable-list`                       | `size`, `[(items)]`, `itemLabel`, `trackBy`, `listId`, `orientation`, `accepts`, comunes: disabled, aria-label, aria-labelledby, class | `reordered` ⚠P3, `moved` ⚠P3 |

- **Textos** `MimiSortableText`: roleDescription, handle, instructions, grabbed, moved, dropped, canceled, instructionsGroup, movedToList, droppedInList, empty, rejected.
- **Variables propias** (`--mimi-…`): sortable-bg, sortable-drop, sortable-drop-bg, sortable-easing, sortable-gap, sortable-gap-s, sortable-handle-hover, sortable-item-h, sortable-item-height, sortable-lift, sortable-radius.
- **Exports** (`index.ts`): `MIMI_SORTABLE_TEXT`, `MIMI_SORTABLE_TEXT_EN`, `MIMI_SORTABLE_TEXT_ES`, `MimiSortableFooter`, `MimiSortableGroup`, `MimiSortableHeader`, `MimiSortableItemContext`, `MimiSortableItemTemplate`, `MimiSortableList`, `MimiSortableListImports`, `MimiSortableMove`, `MimiSortablePlace`, `MimiSortableReorder`, `MimiSortableText`, `provideMimiSortableText`.

### stepper

| Pieza             | Selector            | Entradas                                                                                   | Salidas  |
| ----------------- | ------------------- | ------------------------------------------------------------------------------------------ | -------- |
| `MimiStep`        | `mimi-step`         | `title`, `description`, `optional`, `completed`, `error`, `form`, comunes: disabled, class | —        |
| `MimiStepper`     | `mimi-stepper`      | `size`, `[(value)]`, `linear`, `orientation`, comunes: aria-label, class                   | `finish` |
| `MimiStepperNext` | `[mimiStepperNext]` | `mimiStepperNext`*                                                                         | —        |
| `MimiStepperPrev` | `[mimiStepperPrev]` | `mimiStepperPrev`*                                                                         | —        |

- **Textos** `MimiStepperText`: completed, current, pending, error, optional, step, announce, invalid.
- **Variables propias** (`--mimi-…`): stepper-hint, stepper-line, stepper-line-done, stepper-number, stepper-s, stepper-text.
- **Exports** (`index.ts`): `MIMI_STEPPER_TEXT`, `MIMI_STEPPER_TEXT_EN`, `MIMI_STEPPER_TEXT_ES`, `MimiStep`, `MimiStepForm`, `MimiStepState`, `MimiStepper`, `MimiStepperImports`, `MimiStepperNext`, `MimiStepperOrientation`, `MimiStepperPrev`, `MimiStepperText`, `provideMimiStepperText`.

### switch

| Pieza        | Selector      | Entradas                                                                                                                      | Salidas |
| ------------ | ------------- | ----------------------------------------------------------------------------------------------------------------------------- | ------- |
| `MimiSwitch` | `mimi-switch` | `size`, `[(checked)]`, comunes: disabled, readonly, invalid, touched, dirty, required, id, aria-label, aria-labelledby, class | `touch` |

- **Variables propias** (`--mimi-…`): switch-h, switch-height, switch-off, switch-thumb, switch-track-off, switch-track-on, switch-w, switch-width.
- **Exports** (`index.ts`): `MimiSwitch`.

### table

| Pieza           | Selector                | Entradas                                 | Salidas |
| --------------- | ----------------------- | ---------------------------------------- | ------- |
| `MimiTable`     | `table[mimiTable]`      | `size`, `mobile`, comunes: class         | —       |
| `MimiCaption`   | `caption[mimiCaption]`  | comunes: class                           | —       |
| `MimiThead`     | `thead[mimiThead]`      | comunes: class                           | —       |
| `MimiTbody`     | `tbody[mimiTbody]`      | comunes: class                           | —       |
| `MimiTr`        | `tr[mimiTr]`            | `selected`, comunes: class               | —       |
| `MimiTd`        | `td[mimiTd]`            | `align`, `label`, comunes: class         | —       |
| `MimiTh`        | `th[mimiTh]`            | `sort`, `scope`, `align`, comunes: class | —       |
| `MimiRowToggle` | `button[mimiRowToggle]` | `row`*, `controls`                       | —       |

- **Variables propias** (`--mimi-…`): table-bg, table-cell-px, table-font-size, table-head-bg, table-head-h, table-head-height, table-row-h, table-row-height, table-row-hover, table-row-selected.
- **Exports** (`index.ts`): `MIMI_TABLE_CONFIG`, `MIMI_TABLE_CONFIG_DEFAULT`, `MimiCaption`, `MimiRowColumn`, `MimiRowToggle`, `MimiTable`, `MimiTableConfig`, `MimiTableFilters`, `MimiTableImports`, `MimiTableMobile`, `MimiTableRow`, `MimiTableSort`, `MimiTableSortHandle`, `MimiTableState`, `MimiTableStateColumn`, `MimiTableStateOptions`, `MimiTbody`, `MimiTd`, `MimiTh`, `MimiThead`, `MimiTr`, `mimiCompareValues`, `mimiFilterSortRows`, `mimiNextSort`, `mimiTableState`, `provideMimiTable`.
- Fuera del índice (✔C8, en `table.ts` y `table-state.ts`; los usa Data Table): MIMI_TABLE_CELL, MIMI_TABLE_CELL_BG, MIMI_TABLE_HEAD, MIMI_TABLE_SCROLL_CELL, MIMI_TABLE_SORT_BUTTON, MIMI_TABLE_SORT_ICON, MIMI_TABLE_STACK, MimiThOutlet (la usa la plantilla de `MimiTh`), mimiLabelCells, mimiClearStackRoles y MIMI_DEFAULT_ROW_ID.

### tabs

| Pieza            | Selector                    | Entradas                                                                                                                    | Salidas |
| ---------------- | --------------------------- | --------------------------------------------------------------------------------------------------------------------------- | ------- |
| `MimiTab`        | `ng-template[mimiTab]`      | `mimiTab`, `label`, `count`, comunes: disabled                                                                              | —       |
| `MimiTabElement` | `mimi-tab`                  | `value`, `label`, `count`, comunes: disabled                                                                                | —       |
| `MimiTabLabel`   | `ng-template[mimiTabLabel]` | `mimiTabLabel`                                                                                                              | —       |
| `MimiTabs`       | `mimi-tabs`                 | `size`, `[(value)]`, `variant`, `orientation`, `preserveContent`, `panelClass`, comunes: aria-label, aria-labelledby, class | —       |

- **Variables propias** (`--mimi-…`): tabs-active-fg, tabs-count, tabs-fg, tabs-h-p, tabs-h-u, tabs-height, tabs-index, tabs-indicator, tabs-pill-active, tabs-pill-bg, tabs-pill-shadow, tabs-spring, tabs-text-p.
- **Exports** (`index.ts`): `MimiTab`, `MimiTabElement`, `MimiTabLabel`, `MimiTabs`, `MimiTabsImports`, `MimiTabsVariant`.

### tags-input

| Pieza           | Selector          | Entradas                                                                                                                                                                                                              | Salidas |
| --------------- | ----------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------- |
| `MimiTagsInput` | `mimi-tags-input` | `size`, `[(value)]`, `limit`, `separators`, `allowDuplicates`, `normalize`, `validate`, `hint`, `placeholder`, comunes: disabled, readonly, invalid, touched, dirty, required, id, aria-label, aria-labelledby, class | `touch` |

- **Textos** `MimiTagsInputText`: help, duplicate, full, fullPlaceholder.
- **Variables propias** (`--mimi-…`) ✔P5: tags-input-chip-readonly-border, tags-input-full-border, tags-input-gap, tags-input-input-min-width, tags-input-padding.
- **Exports** (`index.ts`): `MIMI_TAGS_INPUT_TEXT`, `MIMI_TAGS_INPUT_TEXT_EN`, `MIMI_TAGS_INPUT_TEXT_ES`, `MimiTagsInput`, `MimiTagsInputText`, `provideMimiTagsInputText`.

### textarea

| Pieza          | Selector                 | Entradas                            | Salidas |
| -------------- | ------------------------ | ----------------------------------- | ------- |
| `MimiTextarea` | `textarea[mimiTextarea]` | `size`, `showError`, comunes: class | —       |

- **Variables propias** (`--mimi-…`): textarea-bg, textarea-border, textarea-line-height, textarea-min-height, textarea-py, textarea-radius.
- **Exports** (`index.ts`): `MimiTextarea`, `mimiTextareaVariants` ✔C5.

### time-picker

Agregado en la 0.9.4 (G5.2, D14), después de congelar la API: es una adición, no una ruptura.

| Pieza            | Selector           | Entradas                                                                                                                                                                                                                                                            | Salidas |
| ---------------- | ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------- |
| `MimiTimePicker` | `mimi-time-picker` | `size`, `[(value)]`, `minTime`, `maxTime`, `minuteStep`, `hourCycle`, `locale`, `placeholder`, `presentation`, `sheetTitle`, `panelClass`, comunes: disabled, readonly, invalid, touched, dirty, required, id, aria-label, aria-labelledby, aria-describedby, class | `touch` |

- Textos: `MIMI_TIME_PICKER_TEXT` (`pickTime`, `hours`, `minutes`, `period`, `required`), `MIMI_TIME_PICKER_TEXT_EN`, `MIMI_TIME_PICKER_TEXT_ES`, `provideMimiTimePickerText`.
- **Variables propias** (`--mimi-…`): time-picker-column-height, time-picker-column-width, time-picker-menu-bg, time-picker-menu-shadow, time-picker-option-height, time-picker-padding, time-picker-selected, time-picker-selected-foreground.
- **Exports** (`index.ts`): `MimiTimePicker`, `MimiTime`, `MimiTimePickerText`, `MIMI_TIME_PICKER_TEXT`, `MIMI_TIME_PICKER_TEXT_EN`, `MIMI_TIME_PICKER_TEXT_ES`, `provideMimiTimePickerText`, `mimiDayPeriods`, `mimiFormatTime`, `mimiIsTime`, `mimiTime`, `mimiTimeToMinutes`, `mimiUses12Hours`.

### rating

Agregado en la 0.9.4 (G5.8, D14), después de congelar la API: es una adición, no una ruptura.

| Pieza        | Selector      | Entradas                                                                                                                                         | Salidas |
| ------------ | ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ | ------- |
| `MimiRating` | `mimi-rating` | `size`, `[(value)]`, `max`, comunes: disabled, readonly, invalid, touched, dirty, required, aria-label, aria-labelledby, aria-describedby, class | `touch` |

- Textos: `MIMI_RATING_TEXT` (`star`, `value`, `none`), `MIMI_RATING_TEXT_EN`, `MIMI_RATING_TEXT_ES`, `provideMimiRatingText`.
- **Variables propias** (`--mimi-…`): rating-empty, rating-fill, rating-s (escala por tamaño, en `theme-base.css`), rating-size, rating-stroke.
- **Exports** (`index.ts`): `MimiRating`, `MimiRatingText`, `MIMI_RATING_TEXT`, `MIMI_RATING_TEXT_EN`, `MIMI_RATING_TEXT_ES`, `provideMimiRatingText`.

### timeline

Agregado en la 0.9.4 (G5.5, D14), después de congelar la API: es una adición, no una ruptura.

| Pieza                     | Selector                    | Entradas                 | Salidas |
| ------------------------- | --------------------------- | ------------------------ | ------- |
| `MimiTimeline`            | `[mimiTimeline]`            | comunes: class           | —       |
| `MimiTimelineItem`        | `[mimiTimelineItem]`        | `status`, comunes: class | —       |
| `MimiTimelineMarker`      | `[mimiTimelineMarker]`      | comunes: class           | —       |
| `MimiTimelineHeader`      | `[mimiTimelineHeader]`      | comunes: class           | —       |
| `MimiTimelineTitle`       | `[mimiTimelineTitle]`       | comunes: class           | —       |
| `MimiTimelineTime`        | `[mimiTimelineTime]`        | comunes: class           | —       |
| `MimiTimelineDescription` | `[mimiTimelineDescription]` | comunes: class           | —       |

- Textos: `MIMI_TIMELINE_TEXT` (`done`, `current`, `upcoming`), `MIMI_TIMELINE_TEXT_EN`, `MIMI_TIMELINE_TEXT_ES`, `provideMimiTimelineText`.
- **Variables propias** (`--mimi-…`): timeline-done, timeline-done-foreground, timeline-dot, timeline-gap, timeline-halo, timeline-halo-color, timeline-line, timeline-line-color, timeline-marker, timeline-upcoming.
- **Exports** (`index.ts`): `MimiTimeline`, `MimiTimelineDescription`, `MimiTimelineHeader`, `MimiTimelineImports`, `MimiTimelineItem`, `MimiTimelineMarker`, `MimiTimelineStatus`, `MimiTimelineText`, `MimiTimelineTime`, `MimiTimelineTitle`, `MIMI_TIMELINE_TEXT`, `MIMI_TIMELINE_TEXT_EN`, `MIMI_TIMELINE_TEXT_ES`, `provideMimiTimelineText`.

### toast

- **Textos** `MimiToastText`: region, close.
- **Variables propias** (`--mimi-…`): toast-bg, toast-border, toast-circle, toast-desc, toast-enter, toast-icon, toast-min-h, toast-offset, toast-pl, toast-py, toast-radius, toast-shadow, toast-stack-gap, toast-title, toast-w, toast-width.
- **Exports** (`index.ts`): `MIMI_TOAST_CONFIG`, `MIMI_TOAST_CONFIG_DEFAULT` ✔C6, `MIMI_TOAST_TEXT`, `MIMI_TOAST_TEXT_EN`, `MIMI_TOAST_TEXT_ES`, `MimiToastAction`, `MimiToastConfig`, `MimiToastFn`, `MimiToastMessage`, `MimiToastOptions`, `MimiToastPosition`, `MimiToastPromiseMessages`, `MimiToastText`, `MimiToastVariant`, `injectMimiToast`, `provideMimiToast`, `provideMimiToastText`.

### toggle-group

| Pieza                 | Selector                      | Entradas                                                                                                                                       | Salidas |
| --------------------- | ----------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- | ------- |
| `MimiToggleGroupItem` | `button[mimiToggleGroupItem]` | `mimiToggleGroupItem`, comunes: class                                                                                                          | —       |
| `MimiToggleGroup`     | `mimi-toggle-group`           | `size`, `[(value)]`, `multiple`, `variant`, comunes: disabled, readonly, invalid, touched, dirty, required, aria-label, aria-labelledby, class | `touch` |

- Sin textos propios (el texto o el `aria-label` de cada botón es del usuario).
- **Variables propias** (`--mimi-…`) ✔P5: toggle-group-active-fg, toggle-group-bg, toggle-group-count, toggle-group-fg, toggle-group-font-size, toggle-group-gap, toggle-group-icon-width, toggle-group-index, toggle-group-indicator, toggle-group-indicator-shadow, toggle-group-item-height, toggle-group-item-px, toggle-group-padding, toggle-group-radius, toggle-group-spring, toggle-group-h ✔P5, toggle-group-px ✔P5.
- **Exports** (`index.ts`): `MimiToggleGroup`, `MimiToggleGroupImports`, `MimiToggleGroupItem`, `MimiToggleGroupVariant`.

### toolbar

| Pieza                  | Selector                  | Entradas                                                                                               | Salidas    |
| ---------------------- | ------------------------- | ------------------------------------------------------------------------------------------------------ | ---------- |
| `MimiToolbarItem`      | `button[mimiToolbarItem]` | `mimiToolbarItem`, `kind`, comunes: disabled, class                                                    | —          |
| `MimiToolbar`          | `mimi-toolbar`            | `size`, `orientation`, `wrap`, `[(value)]`, `[(pressed)]`, comunes: aria-label, aria-labelledby, class | `activate` |
| `MimiToolbarSeparator` | `mimi-toolbar-separator`  | comunes: class                                                                                         | —          |
| `MimiToolbarCount`     | `[mimiToolbarCount]`      | comunes: class                                                                                         | —          |

- **Variables propias** (`--mimi-…`): toolbar-active-bg, toolbar-active-fg, toolbar-bg, toolbar-blur, toolbar-border, toolbar-icon, toolbar-item-s, toolbar-item-size, toolbar-pressed-bg, toolbar-ring, toolbar-shadow.
- **Exports** (`index.ts`): `MimiToolbar`, `MimiToolbarCount`, `MimiToolbarImports`, `MimiToolbarItem`, `MimiToolbarItemKind`, `MimiToolbarOrientation`, `MimiToolbarSeparator`.

### tooltip

| Pieza         | Selector        | Entradas                                                                                                                                                                          | Salidas |
| ------------- | --------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------- |
| `MimiTooltip` | `[mimiTooltip]` | `mimiTooltip`, `mimiTooltipSide`, `mimiTooltipAlign`, `mimiTooltipDelay`, `mimiTooltipDisabled`, `mimiTooltipShortcut`, `mimiTooltipArrow`, `mimiTooltipClass`, `mimiTooltipSize` | —       |

- **Variables propias** (`--mimi-…`): tooltip-arrow, tooltip-arrow-offset, tooltip-bg, tooltip-delay, tooltip-fg, tooltip-font-size, tooltip-foreground, tooltip-px, tooltip-radius, tooltip-text.
- **Exports** (`index.ts`): `MIMI_TOOLTIP_SKIP_DELAY`, `MimiTooltip`, `MimiTooltipAlign`, `MimiTooltipSide`.

### tree

| Pieza                  | Selector                    | Entradas                                                                                                                                                                     | Salidas |
| ---------------------- | --------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------- |
| `MimiTreeNodeTemplate` | `ng-template[mimiTreeNode]` | —                                                                                                                                                                            | —       |
| `MimiTree`             | `mimi-tree`                 | `size`, `nodes`, `[(value)]`, `multiple`, `[(expanded)]`, `loadChildren`, comunes: disabled, readonly, invalid, touched, dirty, required, aria-label, aria-labelledby, class | `touch` |

- **Textos** `MimiTreeText`: loading, loadError.
- **Variables propias** (`--mimi-…`): tree-bg, tree-font-size, tree-hover, tree-indent, tree-padding, tree-row-h, tree-row-height, tree-row-radius, tree-selected, tree-selected-fg, tree-text.
- **Exports** (`index.ts`): `MIMI_TREE_TEXT`, `MIMI_TREE_TEXT_EN`, `MIMI_TREE_TEXT_ES`, `MimiTree`, `MimiTreeImports`, `MimiTreeNode`, `MimiTreeNodeContext`, `MimiTreeNodeTemplate`, `MimiTreeText`, `provideMimiTreeText`.

### utils

| Pieza           | Selector               | Entradas       | Salidas |
| --------------- | ---------------------- | -------------- | ------- |
| `MimiSized`     | (directiva anfitriona) | `size`         | —       |
| `MimiSizeScope` | `[mimiSize]`           | `mimiSize`*    | —       |
| `MimiLight`     | `[mimiLight]`          | —              | —       |
| `MimiListPill`  | `[mimiListPill]`       | `mimiListPill` | —       |

- Los estilos de los campos (`field*Styles`, `control*Styles`, `buttonFocusStyles`, `choicePressStyles`) son públicos: sirven para un control propio con el aspecto de Mimi.
- **Exports** (`index.ts`): `MIMI_SIZE`, `MimiLight`, `MimiListPill`, `MimiListPillMode`, `MimiSize`, `MimiSizeContext`, `MimiSizeScope`, `MimiSized`, `buttonFocusOutsideStyles`, `buttonFocusStyles`, `choicePressStyles`, `cn`, `controlDisabledStyles`, `controlInvalidStyles`, `controlPressStyles`, `fieldBoxStyles`, `fieldButtonHoverStyles`, `fieldFocusStyles`, `fieldNativeStyles`, `fieldTriggerBoxStyles`, `fieldTriggerStyles`, `injectMimiSize`, `lightOffStyles`, `lightSolidStyles`, `lightStyles`, `listItemActiveStyles`, `listItemSelectedStyles`, `listPillStyles`, `pillStyles`.

### theme

- **Exports** (`index.ts`): `MIMI_THEME`, `MIMI_THEME_MONO`, `MIMI_THEME_NEUTRAL`, `MIMI_THEME_SIMPLE`, `MIMI_THEME_STYLE_ID`, `MimiAccordionTokens`, `MimiAvatarTokens`, `MimiBadgeTokens`, `MimiButtonTokens`, `MimiCardTokens`, `MimiCheckboxTokens`, `MimiChipTokens`, `MimiColorPickerTokens`, `MimiColorTokens`, `MimiComboboxTokens`, `MimiCommandTokens`, `MimiComponentTokens`, `MimiConfirmTokens`, `MimiControlSizeTokens`, `MimiControlTokens`, `MimiDateTokens`, `MimiDialogTokens`, `MimiEffectTokens`, `MimiEmptyTokens`, `MimiFieldTokens`, `MimiFileUploadTokens`, `MimiFontTokens`, `MimiImagePreviewTokens`, `MimiInputMaskTokens`, `MimiInputOtpTokens`, `MimiInputTokens`, `MimiLoadingTokens`, `MimiMenuTokens`, `MimiMotionTokens`, `MimiNumberInputTokens`, `MimiPaginationTokens`, `MimiPasswordTokens`, `MimiPopoverTokens`, `MimiProgressTokens`, `MimiRadioGroupTokens`, `MimiRadiusTokens`, `MimiRatingTokens`, `MimiScrollAreaTokens`, `MimiSelectTokens`, `MimiSeparatorTokens`, `MimiShadowTokens`, `MimiSharedTokens`, `MimiSheetTokens`, `MimiSidebarTokens`, `MimiSkeletonTokens`, `MimiSliderTokens`, `MimiSortableTokens`, `MimiStepperTokens`, `MimiSwitchTokens`, `MimiTableTokens`, `MimiTabsTokens`, `MimiTagsInputTokens`, `MimiTextareaTokens`, `MimiThemePreset`, `MimiThemeVariables`, `MimiTimePickerTokens`, `MimiTimelineTokens`, `MimiToastTokens`, `MimiToggleGroupTokens`, `MimiToolbarTokens`, `MimiTooltipTokens`, `MimiTreeTokens`, `applyMimiTheme`, `mimiThemeToCss`, `provideMimiTheme`.
