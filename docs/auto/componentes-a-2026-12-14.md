# Tanda A de componentes nuevos: formularios (D14) — 14/12/2026

Rama `auto/componentes-a-2026-12-14`, desde `main` en `b861da3` (la fusión del PR #41, el inglés). Modo autónomo. Un commit por tarea y **un solo push al terminar** (A5, desde el 14/12/2026). **No se abrió ningún PR, no se publicó nada y no se etiquetó nada.**

## Resumen

**Quedaron `[x]`** (un commit cada una, con `pnpm format:check`, `pnpm test` y `pnpm build` en 0 antes de cada uno): G5.9 Empty, G5.10 Button Group, G5.11 Radio Group, G5.12 Scroll Area, G5.2 Time Picker, G5.8 Rating, G5.13 la guía «Formularios» y la M.38. **Ninguna en `[~]`.** Sin rupturas (solo se agrega) y sin dependencias nuevas.

**Lo que cambia en lo que copia la CLI** (para el CHANGELOG de la 0.9.4, «Added»; el detalle, en cada sección): seis componentes nuevos (`empty`, `button-group`, `radio-group`, `scroll-area`, `time-picker`, `rating`), sus textos (`MIMI_TIME_PICKER_TEXT`, `MIMI_RATING_TEXT`, con `_ES`), sus tokens en el preset (`MimiEmptyTokens`, `MimiRadioGroupTokens`, `MimiScrollAreaTokens`, `MimiTimePickerTokens`, `MimiRatingTokens`) y **`theme-base.css`**: las escalas por tamaño de Empty (`--mimi-empty-*`) y de Rating (`--mimi-rating-s`). Quien actualice el tema con la CLI recibe esas líneas; nada de lo que ya existía cambia.

**Bundle, antes → después de la tanda:**

|            | Crudo                      | gzip                     |
| ---------- | -------------------------- | ------------------------ |
| JS inicial | 312.55 → 312.57 kB         | 100.02 → 100.02 kB       |
| CSS global | 178.83 → 179.44 kB (+0.61) | 25.45 → 25.57 kB (+0.12) |

Por componente, en el CSS global: Empty +0.51 kB (sus escalas en `theme-base.css`), Rating +0.10 kB (`--mimi-rating-s`); Button Group, Radio Group, Scroll Area, Time Picker y la guía, 0 (sus clases van a `components.css`, que la página pide al entrar: hoy 192.0 kB crudo, 26.5 kB gzip). El CSS global queda **0.56 kB bajo el aviso de 180 kB**. Para recortar, si hiciera falta: las escalas de Empty y Rating podrían ir como respaldo en cada `var()` (como Scroll Area) en lugar de en `theme-base.css`. Ningún presupuesto se subió.

**Paquete de la CLI:** `pnpm build:cli` y `pnpm pack` (salida 0): **210 archivos** (la 0.9.3 tenía 195: +15, los de los seis componentes), 413 153 bytes; ninguno `.spec.`, `testing/` ni `.modificado`; sin correos ni rutas personales.

**Decisiones por defecto** (A3, filas en `decisiones-por-defecto.md`, pendientes de tu revisión): el aspecto de los seis componentes sin diseño (desde el código existente), los tokens nuevos de cada uno, el formato «08:05» de Time Picker en 24 horas, las fracciones de Rating solo en solo lectura, y el bloque `example` de la guía (80 líneas por pestaña y vista previa viva).

**Para que mires tú:**

- El aspecto de los seis componentes y de la guía en un navegador (no hay diseño aprobado; las capturas de la guía no se pudieron hacer: ver G5.13).
- Las decisiones por defecto de arriba.
- `theme-base.css` cambia (escalas de Empty y Rating): va en el CHANGELOG de la 0.9.4.
- La CI de «ng next · npm» ya no corre en los push: la verás en el cron del lunes o a mano.

_(Las revisiones y la CI, al final.)_

## 0. Decisiones del usuario en el plan (solo documentos)

Las decisiones del 14/12/2026, como **D14**:

- `docs/plan/version-1.0.md`: el bloque «Decidido por el usuario el 14/12/2026».
- `docs/plan/grupo-5.md`:
  - las tandas A y B, la 0.9.4 al terminar las dos, y las reglas comunes;
  - las tareas nuevas: G5.9 Empty, G5.10 Button Group, G5.11 Radio Group, G5.12 Scroll Area y G5.13 la guía «Formularios»;
  - la G5.3 y la G5.7, quitadas (sus IDs no se reutilizan), y la G5.6, después de la 1.0;
  - el cambio de D8 para estas dos tandas: sin diseño aprobado, cada componente parte del código existente.
- `docs/plan.md`:
  - el índice del Grupo 5, en el orden de la tanda;
  - la G5.3 y la G5.7, en «Terminado» (como las quitadas M.7 y M.10);
  - la **M.38** (el punto 8: «ng next · npm», solo con el cron y a mano), también en `docs/plan/mantenimiento.md`.
- `docs/spec.md`, «Hoja de ruta», Grupo 5: la tabla con la columna «Cuándo» y la nota de D14.

**IDs nuevos:** G5.9 a G5.13 y M.38. La guía «Formularios» va como G5.13 porque D14 la pone en la tanda A.

**Tiempos de las pruebas (en este commit; no cambian nada de lo que se prueba):**

- **El problema:** `pnpm test` salió en rojo tres veces seguidas, siempre por pruebas que pasaban de los 5 s, y cada vez otras.
  - 2 de la CLI;
  - después, `ci-filters.spec.ts` (lanza Node 15 veces);
  - después, 4 de la CLI.
- **La causa:** la máquina estaba cargada. Un proceso `java` que no lancé usaba unos 11 500 s de CPU y 5 GB; no lo toqué.
- **El cambio:**
  - `packages/cli/vitest.config.mts`: `testTimeout: 20_000` (cada prueba de la CLI corre un schematic, unos 3 s);
  - `ci-filters.spec.ts`: la prueba que lanza Node, `{ timeout: 20_000 }`, como `block-pages.spec.ts`.
- **El resultado:** con eso, las tres comprobaciones en 0 (894, 1304 y 232).

**Bundle antes de la tanda** (`main` en `b861da3`): JS inicial 312.55 kB crudo / 100.02 kB gzip; CSS global 178.83 kB crudo / 25.45 kB gzip.

## 1. G5.9 Empty (`mimi-empty`)

**Plan breve.** Un contenedor (`mimi-empty`, con `<ng-content />`) y cuatro directivas sobre los elementos del usuario (`[mimiEmptyIcon]`, `[mimiEmptyTitle]`, `[mimiEmptyDescription]`, `[mimiEmptyActions]`), como Card. `variant` `plain | dashed`, `size` con `MimiSized`. El aspecto parte de la zona de soltar de File Upload (el precedente más cercano: un círculo `muted` con el ícono, un título y un texto). Sin texto propio, así que sin `MIMI_EMPTY_TEXT`. Sin cambiar Data Table, Table ni Tree.

**Criterios de hecho:**

| Criterio                                                               | Evidencia                                                                                                                                                                                                                               |
| ---------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Componente con ranuras (ícono o imagen, título, descripción, acciones) | `packages/ui-core/src/lib/components/empty/empty.ts`; `empty.spec.ts`, 5 pruebas. **Rojo:** «Could not resolve "./empty"». **Verde:** 5 de 5.                                                                                           |
| `plain` y `dashed`; `sm`, `md` y `lg`                                  | `empty.spec.ts` («plain / dashed», «size y herencia del contenedor»); las variables de escala en `theme-base.css` (`--mimi-empty-p`, `-icon-s`, `-svg`, `-title`, `-text`, `-gap-s`).                                                   |
| Tokens del componente con respaldo a tokens existentes (A3)            | 6 variables `--mimi-empty-*` (tabla en spec 13), `MimiEmptyTokens` (`padding`, `iconSize`, `radius`). `provider.spec.ts`: **rojo** TS2353 («'empty' does not exist»), **verde** después. Fila en `docs/auto/decisiones-por-defecto.md`. |
| `class` del usuario con `cn()` en cada pieza                           | `empty.spec.ts` («class gana»).                                                                                                                                                                                                         |
| Ejemplos: tabla vacía, sin resultados, error al cargar, sin permisos   | `apps/docs/src/app/pages/docs/components/empty/examples/` (demo, tamaños, variantes, tabla, búsqueda, permisos, error), todos de menos de 80 líneas; `empty-page.spec.ts`.                                                              |
| Accesibilidad                                                          | El círculo es `aria-hidden`; sin rol propio. El ejemplo de búsqueda usa una región `role="status"` que ya existe antes del cambio; el de error, `role="alert"`. Puntos en la página.                                                    |
| Página con la plantilla, en español e inglés                           | `empty.page.ts`, `empty.page.en.ts`; `doc-pages.spec.ts` (límites y orden, los dos idiomas).                                                                                                                                            |
| axe en claro y oscuro                                                  | `pnpm e2e --project=chromium -g components.empty`: 7 de 7 (axe en claro y oscuro, en español y en inglés; sin español en la plantilla en `/en`; abre sin errores ni scroll lateral).                                                    |
| Registro de la CLI, README, schema, mapa de instalación, menú, `llms`  | `registry.json`, `ui/schema.json`, `packages/cli/README.md`, `install-map.json`, `docs-nav.ts`, `docs.routes.ts`, `llms/content.ts`, `foundations.data.ts` / `.en.ts`, `introduction-components.ts`.                                    |
| Spec                                                                   | Catálogo («Grupo 5»), archivos por componente, tabla de tamaños, sección 13 «Empty». `api-1.0.md`: sección `### empty` y `MimiEmptyTokens` en los exports del tema.                                                                     |

**Bundle:** JS inicial sin cambios (312.55 / 100.02 kB). CSS global 178.83 → 179.34 kB crudo (+0.51), 25.45 → 25.55 kB gzip (+0.10): son las variables de escala de `theme-base.css`; las clases del componente no entran en el CSS global (`@source not` en `styles.css`, como los demás).

**Para el CHANGELOG (Added):** componente **Empty** (`ng g mimi empty`): `MimiEmpty`, `MimiEmptyIcon`, `MimiEmptyTitle`, `MimiEmptyDescription`, `MimiEmptyActions`, `MimiEmptyImports`, `MimiEmptyVariant`. En el tema: las variables `--mimi-empty-*` de la escala en `theme-base.css` y el tipo `MimiEmptyTokens` (`components.empty` en el preset). Para quien actualiza: volver a correr `ng g mimi` con la CLI nueva actualiza el tema si no lo modificó; con un tema modificado, sin las variables nuevas, Empty usa sus valores de respaldo de `md` en los tres tamaños.

**Comprobaciones antes del commit:** `pnpm format:check` 0; `pnpm build` 0; `pnpm test` 0 (906, 1310 y 232). Un primer `pnpm test` salió en rojo en `sizes-page.spec.ts`: la fila nueva de la tabla de tamaños de la spec no estaba en la página «Tamaños»; la agregué en `sizes.data.ts` y `sizes.en.ts`.

**Alertas:** el doc comment citaba la tarea («G5.9»); lo quité de `empty.ts` y `types.ts` antes del commit (lo exige `internal-refs.spec.ts`).

## 2. G5.10 Button Group (`[mimiButtonGroup]`)

**Plan breve.** Una directiva sobre el elemento del usuario, sin plantilla: `role="group"`, `orientation` y `size` (`MimiSized`, que los Buttons de dentro heredan por la cascada de `[data-size]`). Los bordes y las esquinas se pegan con clases sobre los hijos directos (`[&>…]`) y sobre el disparador de un Dropdown Menu, que vive dentro de `mimi-dropdown-menu` (`display: contents`). Sin variables nuevas: dentro del grupo, `--mimi-button-press-scale: 1` y `--mimi-button-hover-lift: 0px`. Sin teclado propio (para flechas, Toolbar).

**Criterios de hecho:**

| Criterio                                                            | Evidencia                                                                                                                                                                    |
| ------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Fila o columna, bordes y esquinas pegados                           | `button-group.spec.ts` («horizontal…», «vertical…»). **Rojo:** «Could not resolve "./button-group"». **Verde:** 6 de 6.                                                      |
| `role="group"` y su nombre                                          | `button-group.spec.ts` («role="group" con tu aria-label»); `button-group-page.spec.ts` comprueba que cada grupo de los ejemplos tenga `aria-label`.                          |
| Con el disparador de un Dropdown Menu al lado                       | `button-group.spec.ts` (las clases `>:not(:first-child)>[aria-haspopup]` y el disparador dentro de `MIMI-DROPDOWN-MENU`); el ejemplo «Botón con menú» y su prueba de página. |
| Diferencia con Toggle Group                                         | El ejemplo «Acciones o elegir» (alternativas) y el punto de accesibilidad que remite a Toolbar.                                                                              |
| `size` heredado y `class` con `cn()`                                | `button-group.spec.ts` («size…», «class…»).                                                                                                                                  |
| Página con la plantilla, en español e inglés; axe en claro y oscuro | `button-group.page.ts`, `.page.en.ts`; `doc-pages.spec.ts`; e2e abajo.                                                                                                       |
| Registro de la CLI y del sitio                                      | `registry.json`, `ui/schema.json`, `packages/cli/README.md`, `install-map.json` (47 componentes), menú «Acciones y menús», rutas, `llms`, Fundamentos, Introducción.         |
| Spec                                                                | Catálogo, «Button Group (G5.10…)» con lo nuevo de aspecto, archivos por componente, «Sin tamaño propio»; `api-1.0.md`, `### button-group`.                                   |

**Comprobaciones:** la primera vuelta salió con dos fallos, los dos arreglados antes del commit:

- **CSS global 179.34 → 183.40 kB** (aviso de 180 kB): faltaba `button-group` en la lista `@source not` de `styles.css`, y sus clases entraban en el CSS global. Con la carpeta excluida, van a `components.css`, como las de los demás componentes que solo usan sus páginas.
- `docs-sidebar.spec.ts` fija los vecinos de cada página en el menú: la de Button ahora tiene a Button Group después. Actualicé esa línea y agregué la de Button Group.
- `packages/cli/src/ui.spec.ts` comprueba el principio de la lista de componentes disponibles: ahora lleva `button-group` después de `button`. En esa misma vuelta, 5 pruebas de la CLI pasaron de los 20 s con la máquina cargada; solas pasaron 232 de 232.

Después: `pnpm format:check` 0; `pnpm build` 0 (JS inicial 312.55 / 100.02 kB, sin cambios; CSS global 179.34 / 25.55 kB, sin cambios); `pnpm test` 0 (917, 1316 y 232); `pnpm e2e --project=chromium -g components.button-group`: 7 de 7 (axe en claro y oscuro, en los dos idiomas).

**Para el CHANGELOG (Added):** **Button Group** (`ng g mimi button-group`): `MimiButtonGroup` (`[mimiButtonGroup]`, `orientation`, `size`) y `MimiButtonGroupOrientation`. No cambia Button.

**Decidido por defecto (A3):** sin aviso en desarrollo por un grupo sin `aria-label` (`role="group"` sin nombre es válido; la página lo pide y la prueba de la página lo comprueba). Sin tokens propios.

## 3. G5.11 Radio Group (`mimi-radio-group`)

**Plan breve.** Base propia, como Toggle Group (`@angular/aria` no tiene grupo de radios): el grupo es `radiogroup`, cada `mimi-radio-group-item` es el `radio` (el anfitrión, con `tabindex` itinerante y el `FocusKeyManager` del CDK, sin input nativo). `FormValueControl<T | null>` con `MIMI_FIELD_CONTROL`, para que `mimi-form-field` le ponga id y mensaje. Variantes `list` y `card`; el círculo copia la casilla de Checkbox (tamaño, borde, fondo, hover). Tokens `--mimi-radio-group-*` que heredan de tokens existentes.

**Criterios de hecho:**

| Criterio                                                                            | Evidencia                                                                                                                                                                                                                                                                                                                               |
| ----------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| APG: una parada de Tab, flechas que mueven y eligen                                 | `radio-group.spec.ts` («una sola parada de Tab…», «las flechas mueven el foco y eligen, con vuelta y saltando la deshabilitada», «en derecha a izquierda…»). **Rojo:** «Could not resolve "./radio-group"». **Verde:** 16 de 16.                                                                                                        |
| `list` y `card` (ícono, título, texto; la elegida con borde `primary` y su marca)   | `radio-group.spec.ts` («variantes y orientación…»); `radio-group-page.spec.ts` («las tarjetas: la elegida con su ícono y su descripción»).                                                                                                                                                                                              |
| Vertical y horizontal; deshabilitado por grupo y por ítem; error con `data-invalid` | `radio-group.spec.ts` («variantes y orientación…», «opción deshabilitada…», «grupo deshabilitado…», «solo lectura…»; el error, en «Reactive Forms…»); `/docs/states`, fila «Radio Group» (`states-page.spec.ts`).                                                                                                                       |
| `FormValueControl` con Signal Forms, Reactive Forms y ngModel                       | `radio-group.spec.ts`, una prueba de cada uno; dentro de `mimi-form-field`, se nombra con su etiqueta y el error lo describe.                                                                                                                                                                                                           |
| Ejemplos: plan (card), envío (list), formulario con validación                      | `radio-group-cards`, `-demo`, `-form` (más tamaños y estados).                                                                                                                                                                                                                                                                          |
| Página en español e inglés; axe en claro y oscuro                                   | `radio-group.page.ts`, `.page.en.ts`; `doc-pages.spec.ts`; e2e abajo.                                                                                                                                                                                                                                                                   |
| Registro de la CLI y del sitio; tema                                                | `registry.json`, `ui/schema.json`, README, `install-map.json` (48); menú «Formularios», rutas, `llms`, Fundamentos, Introducción, `FORMS_SPECS`; `MimiRadioGroupTokens`, prefijo y su prueba en `provider.spec.ts` (**rojo:** TS2353 «'radioGroup' does not exist in type 'MimiComponentTokens'»; verde), tabla de variables del sitio. |
| Spec                                                                                | Catálogo, «Radio Group (G5.11…)» con lo nuevo de aspecto, archivos, tabla de tamaños (y `sizes.data.ts` / `sizes.en.ts`), «#### Radio Group» en la sección 13; `api-1.0.md`, `### radio-group`.                                                                                                                                         |

**Fallos encontrados por las pruebas antes del commit:**

- `CSS.escape` no existe en el entorno de las pruebas: la etiqueta de Form Field se busca comparando `htmlFor`.
- La prueba de la página encontró dos grupos sin nombre: el ejemplo de tamaños usaba `[attr.aria-label]`, que el componente pisa con su propia entrada (ahora `[aria-label]`), y la etiqueta de Form Field no se encontraba con la página aún sin conectar al documento (ahora se busca desde `getRootNode()`, que sirve también dentro de una sombra).
- `forms-tabs.spec.ts` cuenta los fragmentos de «Con formularios»: ahora son 19, con el de Radio Group.
- `focus-styles.spec.ts` encontró un `outline-none` nuevo (la opción de la lista, cuyo foco se dibuja en el círculo) y lo vio en el mismo bloque que el contorno de las tarjetas. Separé las clases de cada variante en su constante y agregué el archivo a la lista de la prueba, con el porqué.

Después: `pnpm format:check` 0; `pnpm build` 0 (JS inicial 312.55 / 99.86 kB; CSS global 179.34 / 25.55 kB, sin cambios: Radio Group va a `components.css`); `pnpm test` 0 (929, 1333 y 232); `pnpm e2e --project=chromium -g components.radio-group`: 7 de 7 (axe en claro y oscuro, en los dos idiomas); `-g docs.states` (con la fila nueva): verde.

**Para el CHANGELOG (Added):** **Radio Group** (`ng g mimi radio-group`): `MimiRadioGroup`, `MimiRadioGroupItem`, `MimiRadioGroupIcon`, `MimiRadioGroupDescription`, `MimiRadioGroupImports`, `MimiRadioGroupVariant`, `MimiRadioGroupOrientation`; en el tema, `MimiRadioGroupTokens` (`components.radioGroup`: `gap`, `cardRadius`, `cardPadding`) y las variables `--mimi-radio-group-*`. No cambia Checkbox ni Toggle Group.

**Decidido por defecto (A3):** el aspecto y los tokens (fila en `decisiones-por-defecto.md`); sin input nativo dentro de cada opción (el anfitrión es el `radio`, como las opciones de Toggle Group); el círculo usa `--mimi-checkbox-s`, sin variable de tamaño propia.

## 4. G5.12 Scroll Area (`[mimiScrollArea]`)

**Plan breve.** Una directiva sobre el elemento del usuario: el overflow del eje, la barra nativa con `scrollbar-width` y `scrollbar-color` (variables `--mimi-scrollbar-*` con respaldo en cada `var()`), `::-webkit-scrollbar` solo bajo `@supports not (scrollbar-color: auto)`, `tabindex="0"` solo si desborda (medido con `ResizeObserver` y `MutationObserver`), `role="region"` con nombre, y las sombras de `edges` solo con CSS.

**Soporte de Safari (comprobado el 14/12/2026):** `scrollbar-color` y `scrollbar-width` desde Safari 26.2 (diciembre de 2025); Chrome y Edge 121, Firefox 64. Chrome ignora `::-webkit-scrollbar` si hay propiedades estándar, así que las dos no se mezclan. Fuentes: https://caniuse.com/scrollbar-width, https://developer.chrome.com/docs/css-ui/scrollbar-styling y https://web-platform-dx.github.io/web-features-explorer/features/scrollbar-color. No lo probé en un Safari real (sin WebKit en este equipo; la CI tiene un trabajo de WebKit).

**Criterios de hecho:**

| Criterio                                                          | Evidencia                                                                                                                                                                                                                                                                                                                                                                                   |
| ----------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Barra nativa con el estilo de Mimi, variables nuevas con respaldo | `scroll-area.spec.ts` («la barra nativa: scrollbar-color y scrollbar-width con los tokens, y ::-webkit-scrollbar solo sin ellos»; sin barra dibujada). **Rojo:** «Could not resolve "./scroll-area"». **Verde:** 7 de 7.                                                                                                                                                                    |
| Sombras en los bordes sin JavaScript                              | `scroll-area.spec.ts` («edges: las sombras solo con CSS…»); el ejemplo «Sombras en los bordes».                                                                                                                                                                                                                                                                                             |
| Se enfoca solo si desborda; región con nombre                     | `scroll-area.spec.ts` («si el contenido cabe, no es una parada de Tab…», «con nombre es una región…», el aviso en desarrollo); `scroll-area-page.spec.ts` (cada zona de los ejemplos es una región con nombre).                                                                                                                                                                             |
| Página en español e inglés; axe en claro y oscuro                 | `scroll-area.page.ts`, `.page.en.ts`; `doc-pages.spec.ts`; e2e abajo.                                                                                                                                                                                                                                                                                                                       |
| Registro de la CLI y del sitio; tema                              | `registry.json` (solo `utils/cn`), `ui/schema.json`, README, `install-map.json` (49); menú «Estructura», rutas, `llms`, Fundamentos, Introducción, la etiqueta del control «edges» en `site.ts`; `MimiScrollAreaTokens` y el prefijo `scrollbar` (**rojo** en `provider.spec.ts`: TS2353 «'scrollArea' does not exist in type 'MimiComponentTokens'»; verde), tabla de variables del sitio. |
| Spec                                                              | Catálogo, «Scroll Area (G5.12…)» con lo nuevo de aspecto y el soporte, archivos, «Sin tamaño propio», «#### Scroll Area» en la sección 13; `api-1.0.md`, `### scroll-area`.                                                                                                                                                                                                                 |

**Fallos encontrados por las pruebas antes del commit:** jsdom no mide ni tiene `ResizeObserver`, y la directiva no volvía a medir sin él. Ahora el `MutationObserver` (con `subtree`) funciona siempre y la prueba simula el alto de la zona y del contenido. La prueba de la plantilla pidió la etiqueta del control «edges» en los textos del sitio. `theme-widths.spec.ts` encontró un grosor fijo (`border-2`, el borde transparente que separa el pulgar de la pista en un Safari anterior): ahora es un quinto de `--mimi-scrollbar-size`.

Después: `pnpm format:check` 0; `pnpm build` 0 (JS inicial 312.55 / 100.02 kB; CSS global 179.34 / 25.55 kB, sin cambios); `pnpm test` 0 (940, 1341 y 232); `pnpm e2e --project=chromium -g components.scroll-area`: 7 de 7 (axe en claro y oscuro, en los dos idiomas; corrió antes del cambio del borde del pulgar, que solo se aplica en un Safari anterior a la 26.2).

**Para el CHANGELOG (Added):** **Scroll Area** (`ng g mimi scroll-area`): `MimiScrollArea` (`[mimiScrollArea]`, `orientation`, `edges`) y `MimiScrollAreaOrientation`; en el tema, `MimiScrollAreaTokens` (`components.scrollArea`: `width`, `size`) y las variables `--mimi-scrollbar-*`.

**Decidido por defecto (A3):** fila en `decisiones-por-defecto.md`. Las variables no se declaran en `theme-base.css` (el respaldo va en cada `var()`): el CSS global no crece.

## 5. G5.2 Time Picker (`mimi-time-picker`)

**Plan breve.** De la familia de Date Picker: el mismo disparador (las clases de `MIMI_DATE_TRIGGER_CLASSES`, copiadas para no traer el calendario, con una prueba de que coinciden), el mismo nombre accesible, el mismo Popover (`role="dialog"`, hoja inferior en el teléfono) y el mismo `size`. El panel, una columna `listbox` por parte (horas, minutos y, en 12 horas, a. m. / p. m.), con una parada de Tab cada una. `FormValueControl<MimiTime | null>`; el valor, `'HH:mm'` en 24 horas. Textos `MIMI_TIME_PICKER_TEXT` con `_ES`.

**Criterios de hecho:**

| Criterio                                                      | Evidencia                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| ------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Coherente con Date Picker (disparador, panel, `size`)         | `time-picker.spec.ts` («disparador: el de Date Picker…», que compara cada clase con `MIMI_DATE_TRIGGER_CLASSES`; «abre un diálogo «Elegir hora»…»). **Rojo:** «Could not resolve "./time-picker"», «./time-picker-texts», «./times». **Verde:** 12 de 12.                                                                                                                                                                                 |
| Teclado y ARIA                                                | `time-picker.spec.ts` («teclado: ↑ ↓ Inicio y Fin mueven y eligen; Enter cierra», una parada de Tab por columna, `aria-disabled` fuera de rango y las flechas que las saltan).                                                                                                                                                                                                                                                            |
| 12 y 24 horas, `minTime`, `maxTime`, `minuteStep`             | `time-picker.spec.ts` («en 12 horas, una tercera columna…», «minTime y maxTime…», `times`).                                                                                                                                                                                                                                                                                                                                               |
| `FormValueControl` con Signal Forms, Reactive Forms y ngModel | `time-picker.spec.ts`, una prueba de cada uno (con Form Field en Reactive).                                                                                                                                                                                                                                                                                                                                                               |
| Página en español e inglés; axe en claro y oscuro             | `time-picker.page.ts`, `.page.en.ts`; `time-picker-page.spec.ts` (cada botón con nombre, los formatos); `doc-pages.spec.ts`; e2e abajo.                                                                                                                                                                                                                                                                                                   |
| Registro de la CLI y del sitio; tema                          | `registry.json` (con `popover`, sin `calendar`), `ui/schema.json`, README, `install-map.json` (50); menú «Formularios», rutas, `llms`, Fundamentos, Introducción, `FORMS_SPECS` (20, `forms-tabs.spec.ts`), `/docs/states` (fila «Time Picker», 22 filas); `MimiTimePickerTokens` y su prefijo (**rojo** en `provider.spec.ts`: TS2353 «'timePicker' does not exist in type 'MimiComponentTokens'»; verde), tabla de variables del sitio. |
| Spec                                                          | Catálogo, «Time Picker (G5.2…)» con lo nuevo de aspecto, archivos, la fila de tamaños de los controles (y `sizes.data.ts` / `sizes.en.ts`), «#### Time Picker» en la sección 13; `api-1.0.md`, `### time-picker`.                                                                                                                                                                                                                         |

**Fallos encontrados por las pruebas antes del commit:** la referencia de plantilla `#columns` chocaba con la señal `columns()` (TS2349: ahora `#columnList`). En 24 horas, `Intl` en español daba «8:05»: ahora la hora va con dos cifras («08:05»), como su columna (decisión anotada). Las columnas llevaban un `outline-none` que no hacía falta (no reciben el foco): quitado. `foundations-page.spec.ts` pidió `provideMimiTimePickerText` en la tabla de textos de Fundamentos.

Después: `pnpm format:check` 0; `pnpm build` 0 (JS inicial 312.55 / 100.01 kB; CSS global 179.34 / 25.55 kB, sin cambios); `pnpm test` 0 (951, 1354 y 232); `pnpm e2e --project=chromium -g components.time-picker`: 7 de 7 (axe en claro y oscuro, en los dos idiomas).

**Para el CHANGELOG (Added):** **Time Picker** (`ng g mimi time-picker`): `MimiTimePicker`, el tipo `MimiTime` y las funciones `mimiIsTime`, `mimiTimeToMinutes`, `mimiTime`, `mimiFormatTime`, `mimiUses12Hours`, `mimiDayPeriods`; textos `MIMI_TIME_PICKER_TEXT` (`_EN`, `_ES`, `provideMimiTimePickerText`); en el tema, `MimiTimePickerTokens` (`components.timePicker`) y las variables `--mimi-time-picker-*`. No cambia Date Picker.

**Decidido por defecto (A3):** fila en `decisiones-por-defecto.md`.

## 6. G5.8 Rating (`mimi-rating`)

**Plan breve.** Editable, el patrón «Radio Group» de la APG (el que pide la tarea): `role="radiogroup"` con una estrella `role="radio"` por punto, una parada de Tab y las flechas que mueven y eligen (`FocusKeyManager`, RTL con `Directionality`), como Radio Group. Solo lectura: una imagen (`role="img"`) con el valor en su nombre, que admite fracciones (el «promedio»). `sm`, `md` y `lg` con `MimiSized` y una escala propia. `FormValueControl<number | null>`. Textos `MIMI_RATING_TEXT` con `_ES`.

**Criterios de hecho:**

| Criterio                                                      | Evidencia                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| ------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Patrón de la APG (grupo de radios), teclado y ARIA            | `rating.spec.ts`: roles y `aria-checked`, una parada de Tab, «las flechas mueven el foco y eligen, con vuelta», «en derecha a izquierda, ← avanza y → retrocede», deshabilitado sin teclado. **Rojo:** «Could not resolve "./rating"» y «./rating-texts». **Verde:** 13 de 13.                                                                                                                                                                                                    |
| Solo lectura y editable; fracciones                           | `rating.spec.ts` («solo lectura: una imagen con el valor…», 4,5 llena media estrella y al revés en RTL); `rating-page.spec.ts` (el promedio, `role="img"` y «Promedio: 4,5…»).                                                                                                                                                                                                                                                                                                    |
| `sm`, `md` y `lg`                                             | `--mimi-rating-s` en `theme-base.css` (16 / 20 / 24 px), `data-size` (prueba), fila «Rating» de Tamaños (`sizes.data.ts`, `sizes.en.ts` y la spec).                                                                                                                                                                                                                                                                                                                               |
| `FormValueControl` con Signal Forms, Reactive Forms y ngModel | `rating.spec.ts`, una prueba de cada uno; con Form Field, el grupo toma el nombre de su etiqueta.                                                                                                                                                                                                                                                                                                                                                                                 |
| Página en español e inglés; axe en claro y oscuro             | `rating.page.ts`, `.page.en.ts`, `rating-page.spec.ts`, `doc-pages.spec.ts`; e2e abajo.                                                                                                                                                                                                                                                                                                                                                                                           |
| Registro de la CLI y del sitio; tema                          | `registry.json` (peers cdk y forms; `utils/cn`, `utils/field-state`, `utils/size`), `ui/schema.json`, README, `install-map.json` (51); menú «Formularios» (después de Slider), rutas, `llms`, Fundamentos (paquetes y tabla de textos), Introducción, `FORMS_SPECS` (21), `/docs/states` (fila «Rating», 23 filas); `MimiRatingTokens` (**rojo** en `provider.spec.ts`: TS2353 «'rating' does not exist in type 'MimiComponentTokens'»; verde) y la tabla de variables del sitio. |
| Spec                                                          | Catálogo, «Rating (G5.8…)» con lo nuevo de aspecto, archivos, tamaños, «#### Rating» en la sección 13; `api-1.0.md`, `### rating`.                                                                                                                                                                                                                                                                                                                                                |

**Fallos encontrados por las pruebas antes del commit:**

- `max` como `input(5)` no cumplía `FormValueControl` (TS2416: la interfaz pide `number | undefined`): ahora es `number | undefined` y las estrellas salen de un `computed` (5 por defecto), como Slider y Number Input.
- La referencia `#star` tenía el nombre de la variable del `@for`: renombrada `#starButton`.
- La prueba de teclado mandaba solo `key`; el `FocusKeyManager` lee `keyCode` (como en la prueba de Radio Group).

**Arreglos de lo anterior en este commit, cada uno con su prueba en rojo antes:**

- **`/docs/states` decía «Radio no está en la lista: Mimi no lo tiene»**, falso desde Radio Group (G5.11). **Rojo:** `states-page.spec.ts`, «expected '…' not to contain 'Radio no está en la lista'». Quitada la nota (los dos idiomas).
- **Time Picker (G5.2) mostraba su panel en inglés en la página en español** («Choose time»): faltaba `provideMimiTimePickerText(MIMI_TIME_PICKER_TEXT_ES)` en la página, como Date Picker con el calendario. **Rojo:** `time-picker-page.spec.ts`, «expected 'Choose time' to be 'Elegir hora'». Lo mismo para Rating («expected '1 star' to be '1 estrella'»).

Después: `pnpm format:check` 0; `pnpm build` 0 (JS inicial 312.55 / 100.02 kB; **CSS global 179.34 → 179.44 kB crudo, 25.55 → 25.57 kB gzip**: las tres líneas de `--mimi-rating-s` en `theme-base.css`; bajo el aviso de 180 kB); `pnpm test` 0 (962, 1368 y 232); `pnpm e2e --project=chromium -g "components.rating|components.time-picker|docs.states"`: 21 de 21 (axe en claro y oscuro, en los dos idiomas).

**Para el CHANGELOG (Added):** **Rating** (`ng g mimi rating`): `MimiRating`; textos `MIMI_RATING_TEXT` (`_EN`, `_ES`, `provideMimiRatingText`); en el tema, `MimiRatingTokens` (`components.rating`), las variables `--mimi-rating-*` y la escala `--mimi-rating-s` en `theme-base.css` (**cambia `theme-base.css`**: tres líneas nuevas, una por tamaño; quien actualice el tema con la CLI las recibe).

**Decidido por defecto (A3):** fila en `decisiones-por-defecto.md`.

## 7. G5.13 Guía «Formularios» (`/docs/forms`)

**Plan breve.** Una guía con la plantilla (`app-guide-page`, `forms.es.ts` y `forms.en.ts`) y cinco casos: inicio de sesión, registro (la contraseña que coincide), dirección (país → ciudad, con Select y Combobox), una lista que crece y un plan con Radio Group en tarjetas. Cada caso, dos archivos reales (Signal Forms y Reactive Forms) que se prueban de verdad. Para verlos, una pieza pequeña en la plantilla de guías: el bloque `example` (la vista previa viva y el código en pestañas).

**Criterios de hecho:**

| Criterio                                                                                  | Evidencia                                                                                                                                                                                                                                                                                                                                                                                                                            |
| ----------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Los cinco ejemplos, cada uno con Signal Forms y Reactive Forms, completos y que funcionan | `guides/forms/forms-examples.spec.ts`, 10 pruebas: errores al enviar vacío y envío con datos; la contraseña repetida, también si la contraseña cambia después; la ciudad deshabilitada sin país, sus opciones y que se borra al cambiar de país; agregar y quitar ítems (sin dejar la lista vacía); el plan y los términos. **Rojo:** «Could not resolve "./forms-…example"» (los diez). **Verde:** 10 de 10.                        |
| Pieza nueva pequeña, con su prueba y documentada                                          | Bloque `example` (`guide-page.types.ts`, `guide-page.rules.ts`, `guide-blocks.ts`, `page-v2/markdown.ts`); `guide-pages.spec.ts`: límites (dos pestañas como mínimo, 80 líneas por pestaña), se pinta con vista previa y pestañas Signal Forms / Reactive Forms y `aria-label`, «Copiar como Markdown» con las dos. **Rojo:** «Could not resolve "../pages/docs/guides/forms-page"». Documentado en `docs/spec/plantilla-pagina.md`. |
| La guía carga la hoja de componentes                                                      | `components-styles.spec.ts`, «la guía «Formularios» también la pide». **Rojo:** «expected null not to be null». `COMPONENTS_PREFIXES`; los ejemplos, excluidos de `styles.css` e incluidos en `components.css`.                                                                                                                                                                                                                      |
| Español e inglés                                                                          | `forms.en.ts`; `guide-pages.spec.ts` («en inglés: traducción completa, los mismos límites…»). Las demos y su código siguen en español, como en las páginas de componentes (en `/en`, con `lang="es"`).                                                                                                                                                                                                                               |
| Enlazada desde «Formularios» de Fundamentos                                               | `foundations.es.ts` y `.en.ts`; prueba «Fundamentos («Formularios») enlaza la guía». También en el menú («Guías», después de Estados), en las tarjetas de Introducción (`GUIDE_PATHS`: 6) y en `llms`.                                                                                                                                                                                                                               |

**E2E:** la primera vuelta de `pnpm e2e --project=chromium -g "docs/forms|docs/introduction|docs/foundations"` falló en «en inglés y sin español en la plantilla: /en/docs/forms»: la prueba encontraba los textos de las demos («Contraseña», «Elige un país»…). Las demos ya se excluyen de esa prueba (`example-preview`, `live`); se agregó la vista previa del bloque nuevo (`guide-example-preview`) a esa lista. Después: 22 de 22 (axe en claro y oscuro, sin scroll lateral, en español y en inglés).

Después: `pnpm format:check` 0; `pnpm build` 0 (JS inicial 312.55 → 312.57 kB crudo, 100.02 kB gzip; CSS global 179.44 / 25.57 kB, sin cambios: los ejemplos van a `components.css`); `pnpm test` 0 (981, 1368 y 232).

**NO COMPROBADO:** la captura de la guía (el script de Playwright fuera del repo quedó bloqueado por los permisos); lo visual lo cubren axe, «sin scroll lateral» y las pruebas del bloque.

**Para el CHANGELOG:** nada (solo el sitio).

**Decidido por defecto (A3):** fila en `decisiones-por-defecto.md` (el bloque `example`, con 80 líneas por pestaña y la vista previa viva).

## 8. M.38 «ng next · npm» solo con el cron y a mano

**Plan breve.** En `cli-clean-projects.yml`, la fila `next` de la matriz deja de estar fija: entra con un `include` calculado (`fromJSON(...)`) solo si el evento es `schedule` o `workflow_dispatch`; en los PR y los push, `include` es `[]`. Una condición `if:` del trabajo no sirve (no puede leer `matrix`), y un trabajo aparte repetiría todos los pasos. Los tres de Angular 22 no cambian.

| Criterio                                                                        | Evidencia                                                                                                                                                                        |
| ------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Una prueba que falle antes y compruebe la condición                             | `ci-filters.spec.ts`, «"ng next · npm" corre solo con el cron y a mano…». **Rojo:** «expected ' fail-fast: false\n matrix:…' not to match /- angular: next/». **Verde:** 4 de 4. |
| En la CI de la rama, «ng next · npm» no corre en el push y los de Angular 22 sí | Ver «CI de la rama», al final.                                                                                                                                                   |

**Para el CHANGELOG:** nada (solo la CI).

## 9. Revisiones (subagentes `revisor` y `accesibilidad`)

Las dos, en paralelo, con un tope de 45 minutos cada una (usaron unos 15 y 13), solo informando. Capturas en `C:\t\capturas\2026-12-14\revisor\` y `C:\t\capturas\2026-12-14\accesibilidad\`. Cada hallazgo aceptado se arregló con una prueba que falló antes, en un solo commit («fix: revisiones de la tanda A»).

**Arreglados:**

| Hallazgo                                           | Qué pasaba                                                                                                                                                                                                                                                                                   | Arreglo                                                                                                                                                                                                                                            | Rojo → verde                                                                                                                              |
| -------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| Accesibilidad H1 (Rating)                          | Las estrellas no recibían ninguna clase: la referencia de plantilla `#starButton` tapaba la propiedad `starButton`, y `[class]` recibía el elemento (`className` = `__ngContext__`). Sin anillo del tema, sin área táctil ni relleno. El error entró al renombrar la referencia (sección 6). | La referencia pasa a `#starEl`.                                                                                                                                                                                                                    | `rating.spec.ts`, «max, size y class»: «expected '**ngContext**' not to contain '**ngContext**'» → 15 de 15 en `rating`.                  |
| Accesibilidad H2 (Time Picker)                     | El anillo de foco de la opción elegida (por dentro, color de anillo) no se veía sobre su fondo `primary` (en oscuro, el mismo color).                                                                                                                                                        | En la elegida, el anillo toma el color de su texto (`--mimi-time-picker-selected-foreground`, respaldo `primary-foreground`). Spec actualizada.                                                                                                    | `time-picker.spec.ts`: «expected "… focus-visible:outline-ring …" to contain …» → verde.                                                  |
| Revisor H1 (Time Picker)                           | En 12 horas con `minTime`/`maxTime`, cambiar a. m./p. m. podía dejar una hora fuera del rango (`15:00` → «a. m.» daba `03:00`; sin valor y `minTime` 13:00, «p. m.» daba `12:00`).                                                                                                           | Si la misma hora en la otra mitad no tiene ningún minuto posible, pasa a la primera hora posible de esa mitad. Spec actualizada.                                                                                                                   | Prueba nueva: «expected '03:00' to be '09:00'» → 13 de 13.                                                                                |
| Accesibilidad H3 y revisor H6 (guía «Formularios») | Con Signal Forms, el `<form>` no llevaba `novalidate` (Reactive Forms lo pone solo): la burbuja del navegador frenaba el envío y no se veían los mensajes de Mimi. Al fallar el envío nada se anunciaba, y la región `role="status"` aparecía con su texto (no siempre se anuncia).          | `novalidate` en los cinco formularios de Signal Forms; la región de estado existe siempre y anuncia «Revisa los campos marcados.» al fallar (`onInvalid` de `submit()` en Signal Forms; la rama `invalid` en Reactive Forms) y el éxito al enviar. | Prueba nueva por ejemplo (10): «expected false to be true» (`novalidate`) y «expected undefined to be ''» → 77 de 77 (con `guide-pages`). |
| Revisor H5 (`/docs/states`)                        | La columna «hover» de Rating era igual a reposo (el hover sale del puntero) sin explicarlo.                                                                                                                                                                                                  | Nota de la fila, en español e inglés, como en OTP y Slider.                                                                                                                                                                                        | `states-page.spec.ts`: «expected 'Solo lectura es una imagen…' to contain 'hover'» → 5 de 5.                                              |
| Revisor H2, H3, H4 y H7 (documentos)               | Faltaba la fila de G5.10 en `decisiones-por-defecto.md`; las tareas no llevaban la nota de A3; el índice era desparejo y seguía la fila de «En curso»; «Time Picker» fuera de orden en el README de la CLI.                                                                                  | Fila agregada; la nota en las siete tareas de `grupo-5.md`; «(hecha el 14/12/2026 en …)» en todas y la fila de «En curso» quitada; el README en orden.                                                                                             | Solo documentos.                                                                                                                          |

**Elegido distinto de lo propuesto:** para la guía, la accesibilidad proponía además llevar el foco al primer campo con error. Signal Forms lo permite (`focusBoundControl()`), pero Reactive Forms no tiene un equivalente sin código extra en cada ejemplo; para que los dos ejemplos de cada caso sigan siendo iguales, el envío fallido se **anuncia** en la región de estado en los dos, sin mover el foco.

**Anotados, sin arreglar** (menores; para la próxima tanda de calidad, si los aceptas):

- Time Picker: el panel de escritorio queda abierto cuando el foco sale con Tab (Date Picker hace lo mismo: es el comportamiento de Popover); sin búsqueda por tecleo ni RePág/AvPág en las columnas; en solo lectura se anuncia «no disponible» (`aria-disabled`, como Date Picker).
- Rating: con `aria-labelledby` en solo lectura, el nombre pierde el valor; no hay forma de quitar la calificación con el teclado (la APG no lo pide).
- Radio Group: el borde de una tarjeta sin elegir mide 1,2:1 (la distingue el círculo, 3,09:1, justo en el límite).
- Scroll Area: si deja de desbordar con el foco dentro, el foco cae a `body`.
- Página de Empty (ejemplo de búsqueda): el foco se pierde al borrar, el estado se anuncia en cada tecla, y los `h3` de los ejemplos quedan al nivel de las secciones.
- Sitio: varios `<pre>` con el mismo nombre («Código del ejemplo») en una página (`landmark-unique` de axe, ya estaba en `main`).

**Lo que vieron bien** (resumen): axe sin violaciones en los seis componentes y la guía, en claro y oscuro; el patrón Radio Group de la APG en Radio Group y Rating; Button Group con su menú; Scroll Area enfocable solo si desborda; el diálogo y los `listbox` de Time Picker; sin rupturas, privacidad, A1/A5/A8/A10, conteos, presupuestos y la plantilla de páginas.
