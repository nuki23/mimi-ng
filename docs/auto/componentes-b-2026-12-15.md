# Arreglos de la tanda A, tanda B de componentes y preparación de la 0.9.4 — 15/12/2026

Rama `auto/componentes-b-2026-12-15`, desde `main` en `1799be1` (la fusión del PR #42, la tanda A). Modo autónomo. Un commit por tarea y **un solo push al terminar** (A5). **No se abrió ningún PR, no se publicó nada y no se etiquetó nada.**

## Resumen

**Quedaron `[x]`** (un commit cada una, con `pnpm format:check`, `pnpm test` y `pnpm build` en 0 antes de cada uno):

- **Arreglos de la tanda A:**
  - **M.39:** Button Group y Radio Group animan como los demás.
  - **M.40:** Scroll Area sin las flechas; pendiente de comprobar en Chrome de Windows.
  - **M.41:** columnas anchas en Time Picker; pendiente de comprobar en un teléfono real.
  - **M.42:** el ejemplo «Fechas» en la guía «Formularios».
- **Tanda B:** G5.5 Timeline, G5.4 Image Preview y G5.1 Sidebar.
- **La 0.9.4, preparada:** versión, CHANGELOG, `release.md` y la prueba con el paquete real.

**Ninguna en `[~]`.** Sin rupturas: los seis componentes de la tanda A no estaban publicados, y lo demás solo agrega. Sin dependencias nuevas. **No se publicó, no se etiquetó y no se abrió el PR.**

**Decisiones por defecto** (en `docs/auto/decisiones-por-defecto.md`):

- **G5.5:** el gris del paso «por venir» y de la línea usa `--mimi-input`, porque el diseño pide `border-strong` y ese token no existe.
- **G5.1:** el texto de las insignias de Sidebar usa `--mimi-primary`, porque el diseño pide `primary-text` y ese token no existe.

**Bundle de la tanda** (`main` en `1799be1` → final):

|            | Crudo              | gzip               |
| ---------- | ------------------ | ------------------ |
| JS inicial | 312.57 → 312.57 kB | 100.02 → 100.02 kB |
| CSS global | 179.44 → 179.47 kB | 25.57 → 25.57 kB   |

- El CSS global sigue debajo del aviso de 180 kB. Los componentes nuevos no suman CSS global: sus clases van a `components.css`, y el CSS global solo creció 0.03 kB (con Sidebar, en la corrida g51).
- Sidebar llegó a sumar 1.27 kB al JS inicial, por `NgTemplateOutlet`. Se arregló con una prueba (sección 7).
- No se subió ningún presupuesto.

**Paquete:** `mimi-ng-cli-0.9.4.tgz`, **219 archivos** (195 en la 0.9.3, más los 24 de los nueve componentes), 425 545 bytes. Sin `.spec.`, `testing/`, `.modificado` ni datos personales (sección 9).

**Pendiente del usuario:**

1. **NVDA:**
   - Sidebar: el nombre al plegar y la hoja;
   - Image Preview: el contador y el nombre de la imagen al cambiar;
   - Timeline: «paso actual»;
   - Radio Group: el punto que entra.
2. **Un teléfono real:**
   - las columnas de Time Picker (M.41);
   - Sidebar como hoja;
   - el visor de Image Preview, con gestos y el tamaño de los botones.
3. **Chrome de Windows:** que Scroll Area ya no muestre las flechas (M.40). Chromium en Playwright no tiene botones, pero allí ya no los tenía antes.
4. **El texto de las insignias** (decisión por defecto de G5.1) y **el subtítulo** de la 0.9.4: «nueve componentes nuevos y la guía «Formularios»».
5. **Abrir y fusionar el PR, y publicar:** `npm publish`, la etiqueta `v0.9.4` y la release, siguiendo `docs/proceso/release.md`. Si se publica otro día que el 15/12/2026, hay que cambiar la fecha del CHANGELOG. El sitio se despliega solo con la fusión.

**Alerta:** `dist/ui/index.js` y `dist/utils/write-files.js`, el código de la CLI que va en el paquete, citan «M.28» y «M.11» en comentarios.

- Ya estaba así en la 0.9.3, y no son archivos que la CLI copie al proyecto.
- `internal-refs.spec.ts` solo mira lo que se copia, no esos archivos.
- Si quieres el paquete sin referencias internas, sería una tarea pequeña de mantenimiento.

## 0. Diseño y plan (solo documentos)

- **Diseño aprobado** por el usuario el 14/12/2026 (`ComponentesNuevos.dc.html` y la sección «Componentes nuevos» de su `DISENO.md`, fuera del repo): entra como [`docs/diseno/componentes-nuevos.md`](../diseno/componentes-nuevos.md), como dice CLAUDE.md («Diseños nuevos») y como se hizo con `sitio-nuevo.md` (D8: las vistas no entran al repo; entra el documento con lo que hace falta para programar). El correo de ejemplo del pie del Sidebar no se copió (regla de privacidad: ningún correo en el repo).
- **Plan:** las M.39 a M.42 (los arreglos de la tanda A que pidió el usuario) en `docs/plan/mantenimiento.md` y en el índice; G5.1, G5.5 y G5.4 en `[~]` con su diseño en `docs/plan/grupo-5.md` y en el índice; la fila de «En curso».
- **Bundle de partida** (`main` en `1799be1`): ver «Resumen».

## 1. M.39 Button Group y Radio Group animan como los demás

**Plan breve.** Mirar qué hacen Button, Checkbox, Switch y Toggle Group (`mimi-transition`, `active:scale-(--mimi-press-scale)` en los botones, `choicePressStyles` con `--mimi-press-scale-sm` y el halo `ring-soft` en Checkbox y Switch; con movimiento reducido, los tokens pasan a 1 y la transición pierde `scale`) y aplicarlo con los mismos tokens, sin curvas ni duraciones nuevas.

**Lo que encontré.** Button Group apagaba a propósito la escala de sus botones (`[--mimi-button-press-scale:1] [--mimi-button-hover-lift:0px]`, decisión de la tanda A: «los botones pegados se moverían por separado»). Radio Group ya tenía `mimi-transition` en el círculo y la tarjeta, pero no se hundía al presionar, y el punto aparecía de golpe (`@if`). Checkbox tampoco tiene una animación propia del check: lo que se anima es el relleno de la caja (color, 0,2 s) y la escala al presionar.

**Cambios.**

- **Button Group** (`button-group.ts`): fuera las dos variables; cada botón se hunde como Button (0,975) y sube si el tema define `--mimi-button-hover-lift`. El presionado va por encima (`[&>:active]:z-10`), para que su halo no quede tapado por el vecino.
- **Radio Group, lista:** el punto está siempre y entra con escala (`scale-0` → `scale-100`, con `mimi-transition`, 0,15 s con la curva de `--mimi-transition`); presionar la opción hunde el círculo con `--mimi-press-scale-sm` (0,9) y le crece el halo `ring-soft`, como Checkbox (`group-active/radio:`). El borde y el fondo ya tenían transición.
- **Radio Group, tarjetas:** se hunden con `--mimi-press-scale` (0,975), como Button; el hover y el paso a elegida (borde y anillo) ya iban con `mimi-transition`. La marca de la tarjeta usa el mismo punto con escala.
- Ni deshabilitadas ni en solo lectura. Con movimiento reducido, nada se escala (los tokens).
- **Spec:** los párrafos de Button Group y Radio Group, y la fila de dependencias de Button Group (ya no usa las variables de Button).

**Pruebas (rojo → verde).**

- Rojo: `button-group.spec.ts` («movimiento (M.39)…»: `expected '…' not to contain '--mimi-button-press-scale'`) y dos de `radio-group.spec.ts` (el punto con escala y el círculo que se hunde; la tarjeta con `active:scale-(--mimi-press-scale)`): **3 fallan**, 21 pasan.
- Verde: las mismas y `press-scale.spec.ts`, 26 de 26.
- La primera corrida completa falló en `internal-refs.spec.ts`: los comentarios citaban «M.39» y lo que copia la CLI no puede citar números de tarea. Quitado de los comentarios.

**Capturas** (`C:\t\capturas\2026-12-15\componentes-b\`, `antes-*` y `despues-*`, claro y oscuro: con el ratón encima, presionado y la tarjeta elegida). La escala calculada en Chromium al presionar: Button Group 1 → **0,975**; círculo de la lista `none` → **0,9**; tarjeta `none` → **0,975**.

**Bundle:** sin cambios en el CSS global (179.44 kB, 25.57 kB gzip) ni en el JS inicial (312.57 kB, 100.02 kB gzip): las clases van a `components.css`.

**Para el CHANGELOG** (componentes de la 0.9.4, sin publicar: no es una ruptura): Button Group y Radio Group se hunden al presionar como Button y Checkbox.

**Archivos:** `button-group.ts` y su prueba, `radio-group.ts` y su prueba, `docs/spec.md`, el plan y este informe.

## 2. M.40 Scroll Area sin las flechas de la barra

**Causa.** Desde Chrome 121, si un elemento tiene `scrollbar-width` o `scrollbar-color`, Chrome ignora `::-webkit-scrollbar` y dibuja la barra estándar, que en Windows trae flechas. La tanda A ponía las dos propiedades estándar en todos los navegadores y `::-webkit-scrollbar` solo bajo `@supports not (scrollbar-color: auto)` (un Safari anterior a la 26.2), así que Chrome nunca lo usaba.

**Cambio** (`scroll-area.ts`, como las barras del lienzo aprobado):

- `::-webkit-scrollbar` **primero**, sin condición: 10 px (`--mimi-scrollbar-size`), `::-webkit-scrollbar-button` con `display: none` (sin flechas), pista y esquina transparentes, y el pulgar redondeado, del color del texto al 18 % (32 % con el ratón encima, variable nueva `--mimi-scrollbar-thumb-hover`), con un borde transparente de 3 px y `background-clip: padding-box`.
- `scrollbar-width` y `scrollbar-color` (el pulgar al 22 %), **solo** bajo `@supports not selector(::-webkit-scrollbar)`: en la práctica, Firefox. Tailwind lo compila tal cual (`@supports not selector(::-webkit-scrollbar){scrollbar-width:…}`, comprobado en `components.css`).
- **Safari (comprobado el 15/12/2026 en las fuentes de la spec):** Safari 26.2 tiene `scrollbar-color`, pero también `::-webkit-scrollbar`, así que usa este último, como Chrome y Edge.
- El color por defecto pasa de `muted-foreground` al 45 % a `foreground` al 18 %, el del lienzo. Componente sin publicar: no es una ruptura.
- Spec (párrafo de Scroll Area y su tabla de variables), la tabla de tokens del sitio (es y en), el comentario de `MimiScrollAreaTokens` y la frase de cabecera de la página («fina, sin flechas»).

**Pruebas (rojo → verde).**

- `scroll-area.spec.ts` («la barra nativa (M.40)…»): rojo con el código de la tanda A (`expected [ …(15) ] to include '[&::-webkit-scrollbar]:size-[var(--mi…'`); verde, 44 de 44 con `provider.spec.ts`.
- e2e nuevo `apps/docs/e2e/scrollbars.spec.ts` (Chromium y Firefox, claro y oscuro). Las flechas no se pueden medir sin pantalla (Playwright oculta las barras), así que comprueba lo que las decide. En Chromium: `scrollbar-width` y `scrollbar-color` calculados en `auto` (Chrome usa `::-webkit-scrollbar`) y la regla `::-webkit-scrollbar-button { display: none }` aplicada al elemento. En Firefox: sin `::-webkit-scrollbar` y `scrollbar-color` con el pulgar al 22 %. Rojo con el build anterior (Chromium: `Expected: "auto"`, `Received: "thin"`); verde, 4 de 4.
- **Hallazgo:** el Firefox sin pantalla de Playwright calcula `scrollbar-width: none` en todos los elementos, también en uno con `thin` en línea; por eso esa propiedad no se comprueba en Firefox.
- La primera corrida completa falló en `doc-pages.spec.ts` y `scroll-area-page.spec.ts`: la frase de cabecera tenía 26 palabras (máximo 25). Se acortó el texto («…con los colores del tema.»), no la prueba.

**Bundle:** sin cambios en el CSS global ni en el JS inicial (las clases van a `components.css`).

**Pendiente del usuario:** ver la barra en Chrome de Windows (sin flechas). Time Picker tenía también `[scrollbar-width:thin]` en sus columnas: se arregla en la M.41.

**Para el CHANGELOG:** Scroll Area usa `::-webkit-scrollbar` en Chrome, Edge y Safari (sin flechas) y la barra estándar solo en Firefox; variable nueva `--mimi-scrollbar-thumb-hover`.

**Archivos:** `scroll-area.ts` y su prueba, `theme/types.ts`, `apps/docs/e2e/scrollbars.spec.ts`, `component-tokens.ts` y `.en.ts`, la página de Scroll Area (es y en), `docs/spec.md`, el plan y este informe.

## 3. M.41 Time Picker: columnas anchas en la hoja del teléfono

**Causa** (captura del usuario, hoja «Alarma (lg)»): las columnas medían 3.5rem (56 px) y se apretaban en el centro de la hoja; la de minutos mostraba la barra estándar (`scrollbar-width: thin`), que además le quitaba ancho.

**Cambio** (`time-picker.ts`):

- La fila de columnas (`data-slot="columns"`) ocupa el ancho del panel y las centra juntas; cada columna crece (`flex-1`) de 4.5rem a 7rem (`--mimi-time-picker-column-width` y la nueva `--mimi-time-picker-column-max-width`), separadas por `--mimi-time-picker-gap` (nueva, 0.5rem). También la de a. m. / p. m.
- La opción elegida (y todas) ocupa el ancho de su columna (`w-full`).
- Sin barra visible (`scrollbar-width: none` y `::-webkit-scrollbar` oculto): se desplazan con la rueda, el dedo o las flechas, como antes. No se usó la barra de Scroll Area: en una columna de 7rem, 10 px de barra le quitaban sitio a la opción, que es justo lo que se quería arreglar.
- `hourCycle` no cambia (ni su API ni su valor por defecto).
- **Página:** el ejemplo «12 o 24 horas» pasa de «Avanzado» a su propia categoría, «Variantes», antes de los estados (es y en). La plantilla tiene categorías fijas y no admite una nueva con ese nombre, así que va en «Variantes» con su título de siempre.
- En el preset, `MimiTimePickerTokens` gana `columnMaxWidth` y `gap`; spec y tabla de tokens del sitio (es y en) al día.

**Medidas** (mismo script, antes → después, claro y oscuro iguales):

| Dónde                                     | Columna     | Opción elegida | Barra   |
| ----------------------------------------- | ----------- | -------------- | ------- |
| Hoja del teléfono (390 px), 24 y 12 horas | 56 → 112 px | 52 → 108 px    | ninguna |
| Panel de escritorio, 24 y 12 horas        | 56 → 72 px  | 52 → 68 px     | ninguna |

**Pruebas (rojo → verde).**

- `time-picker.spec.ts`, «columnas (M.41)…»: rojo (`TypeError: Cannot read properties of null (reading 'classList')`, no había `data-slot="columns"`); verde, 51 de 51 con `provider.spec.ts`.
- `time-picker-page.spec.ts`, «el ejemplo de 12 o 24 horas va en su propia categoría…»: rojo con la página anterior (1 fallida de 3); verde, 406 de 406 con `doc-pages.spec.ts`.
- e2e en `scrollbars.spec.ts` (Chromium, 390 px, hoja «Alarma (lg)»): rojo con el build anterior (`Expected: >= 100`, `Received: 56`); verde con el nuevo (3 de 3 en Chromium).

**Capturas:** `C:\t\capturas\2026-12-15\componentes-b\antes-time-*.png` y `despues-time-*.png` (teléfono 24 h lg y 12 h, escritorio 24 h y 12 h, claro y oscuro).

**Para el CHANGELOG:** Time Picker reparte el ancho entre sus columnas (de 4.5rem a 7rem) y no muestra barra en ellas; variables nuevas `--mimi-time-picker-column-max-width` y `--mimi-time-picker-gap` (`columnMaxWidth` y `gap` en el preset). El mínimo de `--mimi-time-picker-column-width` pasa de 3.5rem a 4.5rem (componente sin publicar).

**Archivos:** `time-picker.ts` y su prueba, `theme/types.ts`, la página de Time Picker (es, en y su prueba), `apps/docs/e2e/scrollbars.spec.ts`, `component-tokens.ts` y `.en.ts`, `docs/spec.md`, el plan y este informe.

## 4. M.42 Guía «Formularios»: el ejemplo «Fechas»

**Qué hay** (sección «Fechas», entre «Campos que dependen de otros» y «Una lista que crece», es y en):

- **Una fecha entre el 10/12/2025 y hoy:** Date Picker con `[minDate]="'2025-12-10'"` y `[maxDate]="today"`, donde `today` sale de `inject(MIMI_TODAY)()` (el día del navegador; nunca `toISOString()`). La misma regla va en el formulario, con su mensaje («Tiene que ser del 10/12/2025 a hoy.»): `validate()` en Signal Forms y un `ValidatorFn` en Reactive Forms. El texto explica en una frase que `minDate` y `maxDate` solo bloquean el calendario.
- **Un periodo con dos Date Picker:** la inicial con `[maxDate]` = la final, la final con `[minDate]` = la inicial (en Reactive Forms, con `toSignal(valueChanges)`, regla 7), y un validador en «Fecha final» («No puede ser antes de la fecha inicial.»), que se vuelve a evaluar al cambiar la inicial (`valueOf()` en Signal Forms; `updateValueAndValidity()` en Reactive Forms).
- **Una frase** que recomienda [Date Range](/docs/components/date-range) para un solo periodo (ya garantiza inicio ≤ fin).
- Archivos: `forms-dates-signal.example.ts` (73 líneas) y `forms-dates-reactive.example.ts` (80), en las dos pestañas.

**Pruebas** (`forms-examples.spec.ts`, con `MIMI_TODAY` fijo en el 15/12/2026; cada una con Signal y Reactive Forms):

- novalidate, región de estado desde el principio y el error anunciado (las dos versiones, a la lista de siempre);
- los límites del calendario: `minDate`/`maxDate` de la compra, y cada fecha del periodo limitando la otra;
- los límites incluidos (10/12/2025 y hoy se guardan) y, fuera de ellos, puestos por código (9/12/2025 y 16/12/2026), el formulario los marca;
- el error entre campos en «Fecha final» (no en la inicial) y que desaparece al mover solo la inicial.
- **Rojo:** las pruebas pasaron a la primera, así que se comprobó que detectan fallos con dos mutaciones: sin la regla de la compra en Signal Forms, y sin volver a validar la final en Reactive Forms. La primera la detectó la prueba de límites; la segunda **no** (la prueba cambiaba todo el grupo a la vez): se corrigió la prueba para mover solo la inicial y entonces falló (2 de 28). Sin las mutaciones, verde: 28 de 28.
- `guide-pages.spec.ts` contaba 5 ejemplos en la guía: pasa a 6 (y 12 archivos, y el Markdown con las dos pestañas de «Fechas»). Es el conteo del contenido, no una regla de la plantilla. Verde, 93 de 93 con las de `llms`.

**Para el CHANGELOG:** solo el sitio (la guía «Formularios» gana el ejemplo «Fechas»).

**Archivos:** los dos ejemplos nuevos, `forms.es.ts`, `forms.en.ts`, `forms-examples.spec.ts`, `guide-pages.spec.ts`, el plan y este informe.

## 5. G5.5 Timeline

**Plan breve:** las piezas como directivas sobre la lista del usuario (`ol`/`ul` y `li`, como Card y Empty), el ítem como componente con selector de atributo para pintar la marca y la línea; los dos usos del diseño (seguimiento con `status` y actividad con `mimiTimelineMarker`); textos solo para lectores de pantalla; sin tamaños ni foco propios.

**Qué hay:**

- `components/timeline/`: `timeline.ts` (`MimiTimeline`, `MimiTimelineItem`, `MimiTimelineMarker`, `MimiTimelineHeader`, `MimiTimelineTitle`, `MimiTimelineTime`, `MimiTimelineDescription`, `MimiTimelineImports`, tipo `MimiTimelineStatus`), `timeline-texts.ts` (`MIMI_TIMELINE_TEXT`, `_EN`, `_ES`, `provideMimiTimelineText`) e `index.ts`.
- **Aspecto (del diseño):** punto de 28 px; hecho, relleno `primary` con el check de Lucide; actual, borde `primary`, fondo `card`, punto interior y halo de 4 px `ring-soft`; por venir, borde `input` y título apagado. Línea de 2 px, `primary` tras un paso hecho. Actividad: avatar o ícono de 28 px, o un punto de 12 px. Título 14 px semibold, hora monoespaciada 12 px, texto 13 px.
- **Accesibilidad:** lista de verdad con su `aria-label`; el actual con `aria-current="step"`; cada paso dice su estado en texto oculto antes del contenido; la marca y la línea son `aria-hidden`; sin foco ni teclado propios.
- **Movimiento:** al cambiar de estado, el punto y la línea pasan con `mimi-transition` (el ejemplo «Un paso que avanza» lo muestra).
- **Tokens:** diez `--mimi-timeline-*`, todos con respaldo a tokens existentes; **nada nuevo en `theme-base.css`**. En el preset, `components.timeline` (`marker`, `dot`, `line`, `gap`, `halo`).
- **Página** (es y en): demo (seguimiento de un pedido), «Actividad» (variantes), «Un paso que avanza» (estados) y «Otro color» (a medida), con textos en español en las demos (`provideMimiTimelineText(MIMI_TIMELINE_TEXT_ES)`, como Rating). Menú (Estructura), rutas, Introducción, Fundamentos (paquetes y textos), `llms` y `.md`, `install-map.json`, tabla de tokens (es y en).
- **CLI:** ítem `timeline` en `registry.json` (`utils/cn`), en `ui/schema.json` y en `packages/cli/README.md`.
- **Spec:** fila de componentes, párrafo de aspecto, fila de archivos y tabla de tokens; `docs/spec/api-1.0.md`, sección `timeline`.

**Decidido por defecto (15/12/2026), pendiente de revisión del usuario:** el diseño pide `border-strong` para el paso por venir y la línea, y ese token no existe: se usa `--mimi-input` (sin token nuevo, para no sumar al CSS global). Fila en `docs/auto/decisiones-por-defecto.md`.

**Pruebas:**

- `timeline.spec.ts`: rojo antes del componente (`Could not resolve "./timeline"`); verde, 9 de 9 (lista y nombre, `aria-current`, textos y su cambio, marcas decorativas, puntos y línea por estado, avance de un paso, actividad con marca y sin ella, `class`, título apagado). La primera corrida falló en mi prueba (`listStyleType` sin Tailwind en las unitarias): se comprueba la clase.
- `timeline-page.spec.ts`: plantilla, cada ejemplo con su lista nombrada y su código, y los botones de «Un paso que avanza».
- `provider.spec.ts`: el preset genera `--mimi-timeline-*`.
- Primera corrida completa: `introduction-page.spec.ts` falló porque puse Timeline fuera del orden alfabético; corregido (3 de 3).
- Segunda corrida: dos reglas del repo en rojo, las dos mías: `api-1.0.spec.ts` (faltaba `MimiTimelineTokens` en `docs/spec/api-1.0.md`) y `theme-widths.spec.ts` (un `border-2` fijo; ahora `border-[length:calc(var(--mimi-border-width,1px)*2)]`, como Stepper). Corregidas: 21 de 21.
- e2e (Chromium): `axe.spec.ts`, `english.spec.ts` y `pages.spec.ts` filtrados a Timeline, 7 de 7 (axe en claro y oscuro, en español e inglés).
- Capturas: `C:\t\capturas\2026-12-15\componentes-b\timeline-*.png` (los cuatro ejemplos, claro y oscuro).

**Bundle:** JS inicial 312.57 kB crudo / 100.03 kB gzip (antes 312.57 / 100.02); CSS global 179.44 / 25.57 kB, sin cambios (Timeline está fuera del CSS global, en `components.css`, como los demás componentes de las páginas).

**Para el CHANGELOG:** componente nuevo **Timeline** (`ng g mimi timeline`), con los textos `MIMI_TIMELINE_TEXT` y el preset `components.timeline`.

## 6. G5.4 Image Preview

**Plan breve:** un componente (`mimi-image-preview`) con la galería y el visor en una plantilla que abre `MimiDialogService` sin marco (`chrome: 'none'`): así el fondo con desenfoque, Escape, el foco atrapado y las animaciones son los de Dialog, sin código nuevo para eso. Lo propio: la galería, la barra de herramientas, anterior/siguiente con ← y →, la tira de miniaturas, el anuncio y el foco devuelto a la miniatura actual.

**Qué hay:**

- `components/image-preview/`: `image-preview.ts` (`MimiImagePreview`, tipo `MimiImage`, `MimiImagePreviewImports`), `image-preview-texts.ts` (`MIMI_IMAGE_PREVIEW_TEXT`, `_EN`, `_ES`, `provideMimiImagePreviewText`) e `index.ts`.
- **Aspecto (del diseño):** cuadrícula de 3 columnas, miniaturas 4:3 con el radio del tema y cursor `zoom-in`; visor con la píldora del nombre y el contador, cinco herramientas redondas de 36 px en `popover`, anterior y siguiente a los lados, y la tira de 40 × 28 px con la actual marcada.
- **Movimiento:** la miniatura se hunde al presionar (`--mimi-press-scale`) y su imagen crece un 5 % al pasar el ratón (no con `motion-reduce`); las herramientas se hunden con `--mimi-press-scale-sm`; el zoom y el giro, con `mimi-transition`; la entrada y la salida, las de Dialog.
- **Accesibilidad:** cada miniatura es un botón «Ver <nombre>» con la imagen decorativa; el visor es un diálogo modal con nombre («Visor de imágenes»); el foco empieza en «Cerrar»; ← y → (al revés en RTL, no con Alt, Ctrl o Meta); en los extremos `aria-disabled` en vez de `disabled`, para no perder el foco; `aria-current` en la tira; `role="status"` anuncia «2 de 6, Montañas»; al cerrar, el foco vuelve a la miniatura de la imagen que se veía.
- **Tokens:** `--mimi-image-preview-radius` (hereda `--mimi-radius-md`) y `--mimi-image-preview-tool` (36px). **Nada nuevo en `theme-base.css`.** En el preset, `components.imagePreview` (`radius`, `tool`).
- **Página** (es y en): demo (seis imágenes), «Abrir desde el código» (avanzado) y «Otra cuadrícula» (a medida). Seis ilustraciones SVG propias en `apps/docs/public/gallery/` (MIT, como los avatares; ~0,4 kB cada una), sin fotos de terceros. Menú (Datos), rutas, Introducción, Fundamentos (paquetes, textos y la fila de `@angular/cdk`), `llms` y `.md`, `install-map.json`, tabla de tokens (es y en).
- **CLI:** ítem `image-preview` en `registry.json` (`dialog`, `utils/cn`, `utils/control-styles`), `ui/schema.json` y `packages/cli/README.md`.
- **Spec:** fila de componentes, párrafo de aspecto, fila de archivos y tabla de tokens; `api-1.0.md`, sección `image-preview` y `MimiImagePreviewTokens` en `theme`.

**Pruebas:**

- `image-preview.spec.ts`: rojo antes del componente (`Could not resolve "./image-preview"`); verde, 10 de 10 (galería y nombres, `class` y `galleryClass`, el visor como diálogo con su nombre y el foco en «Cerrar», extremos con `aria-disabled`, ← y → y los modificadores, zoom y giro que vuelven a cero, la tira con `aria-current`, Escape y el foco devuelto a la miniatura actual, textos en inglés por defecto, `open(i)` y sin imágenes).
- Dos cosas que corregí del borrador antes de la primera corrida: `aria-current:` no es una variante de Tailwind (ahora `aria-[current=true]:`) y «Siguiente» en el último reiniciaba el zoom (ahora no hace nada).
- Captura a 390 px: el contador se partía en dos líneas («2 /» y «6»). Prueba nueva en rojo (`expected "font-mono …" to contain "whitespace-nowrap"`), arreglo (`shrink-0 whitespace-nowrap`; se acorta el nombre), verde 10 de 10.
- `image-preview-page.spec.ts`: plantilla, los tres ejemplos con nombres e imágenes del sitio, y «Abrir desde el código» abre el visor en español.
- `provider.spec.ts`: el preset genera `--mimi-image-preview-*`.
- Primera corrida completa: dos fallos míos, corregidos: Image Preview fuera del orden alfabético en Introducción, y `peerDependencies` de más en `registry.json` (`registry.spec.ts`: Image Preview no importa `@angular/cdk`; lo trae Dialog). CLI, 232 de 232.
- e2e nuevo `apps/docs/e2e/image-preview.spec.ts` (Chromium), 4 de 4: el fondo con `backdrop-filter: blur(…)`, la imagen a la vista, el foco en «Cerrar», el contador y los botones de 36 px; ← y →, Tab que no sale del visor y Escape con el foco en la miniatura actual; axe con el visor abierto en claro y oscuro. La primera corrida falló por mi prueba (buscaba la demo por un `h3#demo` que no existe). Además, `axe.spec.ts`, `english.spec.ts` y `pages.spec.ts` filtrados a Image Preview: 7 de 7.
- Capturas: `C:\t\capturas\2026-12-15\componentes-b\image-preview-*.png` (galería y visor, 1280 y 390 px, claro y oscuro).

**Bundle:** JS inicial 312.57 kB crudo / 100.02 kB gzip; CSS global 179.44 / 25.57 kB, sin cambios (Image Preview va en `components.css`).

**Para el CHANGELOG:** componente nuevo **Image Preview** (`ng g mimi image-preview`, instala también Dialog), con los textos `MIMI_IMAGE_PREVIEW_TEXT` y el preset `components.imagePreview`.

## 7. G5.1 Sidebar

**Plan breve:** `mimi-sidebar` como componente y las demás piezas como directivas sobre los elementos del usuario; los ítems son sus enlaces o botones (patrón de navegación de la APG: lista de enlaces en el orden de Tab, sin flechas). Pantalla ancha: columna plegable con tooltip en cada ítem al plegar. Debajo de `breakpoint` (768 px): el mismo contenido dentro de Sheet, abierto por `mimiSidebarTrigger`. Reutiliza Button (el botón de ícono), Sheet y Tooltip; sin dependencias nuevas.

**Qué hay:**

- `components/sidebar/`: `sidebar.ts` (11 piezas y `MimiSidebarImports`), `sidebar-texts.ts` (`MIMI_SIDEBAR_TEXT`, `_EN`, `_ES`, `provideMimiSidebarText`) e `index.ts`.
- **Aspecto (del diseño):** 232 px abierta y 60 px plegada, fondo `card`, borde a la derecha; botón de plegar de 30 px con `panel-left`; títulos de grupo de 11 px en mayúsculas; ítems de 34 px, 13 px, ícono de 16 px, el actual con `accent` y semibold; insignias de 10,5 px en `primary-subtle`; pie con una línea arriba.
- **Movimiento:** el ancho pasa en 0,2 s (la duración de `--mimi-transition`), sin animación con `prefers-reduced-motion`; los ítems, `mimi-transition` y se hunden al presionar; la hoja, las animaciones de Sheet.
- **Accesibilidad:** `role="navigation"` con el `aria-label` del usuario (aviso en desarrollo si falta); grupos `role="group"` nombrados por su título; `aria-current="page"`; plegar con `aria-expanded`, `aria-controls` y nombre que cambia; plegada, los textos quedan `sr-only` y el nombre sale en un tooltip con el ratón o con el foco del teclado; en el teléfono, el diálogo modal de Sheet (foco atrapado, Escape, foco devuelto al disparador) y un enlace la cierra.
- **Tokens:** trece `--mimi-sidebar-*` (siete medidas en el preset `components.sidebar`, seis colores con respaldo). **Nada nuevo en `theme-base.css`.**
- **Página** (es y en): demo (dos grupos con insignias, el actual cambia al pulsar, y el disparador del teléfono), «Plegada» (estados), «Usuario al pie» con Dropdown Menu (avanzado) y «Como hoja» (alternativas), con el menú compartido `app-menu.ts` como segundo archivo de los tres ejemplos. Sin correos en los ejemplos (el usuario lleva su rol). Menú (Estructura), rutas, Introducción, Fundamentos, `llms` y `.md`, `install-map.json`, tabla de tokens.
- **CLI:** ítem `sidebar` (`button`, `sheet`, `tooltip`, `utils/cn`, `utils/sheet`), `ui/schema.json` y `packages/cli/README.md`.
- **Spec:** fila, párrafo de aspecto, fila de archivos y tabla de tokens; `api-1.0.md`, sección `sidebar` y `MimiSidebarTokens`.

**Decidido por defecto (15/12/2026), pendiente de revisión del usuario:** el diseño pide `primary-text` para el texto de las insignias y no existe: `--mimi-primary` sobre `primary-subtle` (axe sin fallos de contraste). Fila en `docs/auto/decisiones-por-defecto.md`.

**Pruebas:**

- `sidebar.spec.ts`: rojo antes del componente (`Could not resolve "./sidebar"`); verde, 7 de 7 (navegación y grupos nombrados, ítem actual y orden de Tab; plegar con `aria-expanded`, `aria-controls`, nombre y textos `sr-only`; anchos y `motion-reduce`; tooltip con el foco del teclado; se hunden al presionar; teléfono: sin columna, la hoja con la navegación y un enlace que la cierra; textos en español). Dos correcciones de mis pruebas: el retraso de Tooltip (300 ms) y que en el teléfono el contenido vive en la hoja. Mutación: sin abrir el tooltip en `onFocus`, la prueba falla (1 de 7).
- `sidebar-page.spec.ts`: plantilla, cuatro ejemplos con navegación y sin correos, la demo (ítem actual y plegar en español) y «Como hoja» con `matchMedia` simulado. La primera corrida falló en la plantilla: la demo con `app-menu.ts` sumaba 91 líneas (máximo 60); la demo pasó a tener su propio menú (59 líneas).
- `api-1.0.spec.ts`: faltaba la sección `sidebar`; agregada.
- **JS inicial:** la primera corrida completa dio 313.84 kB (+1.27 kB). Lo busqué compilando la versión anterior: `NgTemplateOutlet` (de `@angular/common`) pasó al trozo compartido que carga el inicio, porque Sidebar era el segundo componente diferido en usarlo (con Data Table). Prueba nueva en `imports.spec.ts` (solo Data Table importa `@angular/common`): rojo con `components/sidebar/sidebar.ts`; arreglo: `mimiSheetOutlet` (la salida de plantillas de Mimi, sin `@angular/common`), verde.
- e2e nuevo `apps/docs/e2e/sidebar.spec.ts` (Chromium): medidas (232, 60, 34 y 30 px), tooltip con Tab al plegar, y a 390 px la hoja con la navegación, axe abierta, Escape y el foco devuelto al disparador.
- `provider.spec.ts`: el preset genera `--mimi-sidebar-*`.

**Para el CHANGELOG:** componente nuevo **Sidebar** (`ng g mimi sidebar`, instala también Button, Sheet y Tooltip), con los textos `MIMI_SIDEBAR_TEXT` y el preset `components.sidebar`.

## 8. Preparación de la 0.9.4: versión y CHANGELOG

**Plan breve:** como la 0.9.3 (`docs/auto/release-0.9.3-2026-12-13.md`): la versión en `packages/cli/package.json`, los textos escritos a mano (Instalación, en español e inglés, y los ejemplos `X.Y.Z`/`X.Y.W` de `docs/proceso/release.md`) y la sección del CHANGELOG, armada con los «Para el CHANGELOG» de las tandas A (`docs/auto/componentes-a-2026-12-14.md`), 3C (`docs/auto/ingles-2026-12-14.md`, posterior a la 0.9.3) y B (este informe).

**Subtítulo propuesto:** «nueve componentes nuevos y la guía «Formularios»». Fecha: 15/12/2026; si se publica otro día, se cambia en el título.

**Qué cambió:**

- `packages/cli/package.json`: `0.9.4`.
- `installation.es.ts` y `installation.en.ts`: «de 0.9.3 a 0.9.4» y `"version": "0.9.4"` en el ejemplo de `mimi.json`.
- `docs/proceso/release.md`: ejemplos `0.9.4` y `0.9.3`, y «Desplegar el sitio» sin `npx wrangler` (pedido del usuario): el despliegue es automático con Workers Builds; si un build falla, su registro en el panel y el arreglo en una rama, o «Retry build». La spec (secciones 2 y 10) dice lo mismo.
- `CHANGELOG.md`: «## 0.9.4 (15/12/2026): nueve componentes nuevos y la guía «Formularios»», con «Cómo actualizar desde la 0.9.3» (las líneas nuevas de `theme-base.css` para quien lo modificó, comprobadas contra `git diff v0.9.3 -- theme-base.css`: las escalas de Empty y Rating en los tres bloques de tamaño, con su respaldo en cada componente), los nueve componentes, el arreglo de la CLI y el README bilingüe (de la 3C), el comentario de dashboard-01 y la documentación.
- Lo que cambió desde la 0.9.3 en lo que copia la CLI, fuera de los componentes nuevos (`git diff --stat v0.9.3 HEAD -- packages/ui-core/src/lib packages/cli/src`): `theme-base.css`, `theme/types.ts`, `theme/provider.ts`, `blocks/dashboard-01/dashboard-01.ts` (un comentario), `cli/src/ui/index.ts` (el arreglo de las versiones de prueba), `registry.json` y `ui/schema.json`. Nada en `utils/`.

**Comprobaciones** (antes del commit `6d84e98`): `format:check` 0, `build` 0, `test` 0 (1038, 1402 y 232); JS inicial 312.57 / 100.02 kB; CSS global 179.47 / 25.57 kB.

## 9. Preparación de la 0.9.4: prueba con el paquete real

Todo en `C:\t\prueba-0.9.4\`, fuera del repo, con `timeout` en cada comando y `NG_CLI_ANALYTICS=false`: Angular CLI 22 (`npx -y @angular/cli@22`) y npm.

**El paquete:**

- `pnpm build:cli` (0) y `pnpm pack --pack-destination C:/t/prueba-0.9.4` en `packages/cli` (0) dan `mimi-ng-cli-0.9.4.tgz`.
- **219 archivos** (195 en la 0.9.3; los 24 nuevos son los de los nueve componentes: timeline 3, image-preview 3, sidebar 3, empty 2, button-group 2, radio-group 2, scroll-area 2, time-picker 4 y rating 3), 425 545 bytes.
- `tar -tzf`: **0** `.spec.`, `testing/` o `.modificado`.
- Descomprimido: 0 rutas personales, el nombre de usuario o correos personales; el único texto con forma de correo es el ejemplo `name@example.com` (3, como en la 0.9.3); `author` sin correo.
- Referencias internas: solo en comentarios del código de la propia CLI (`dist/ui/index.js`, «M.28»; `dist/utils/write-files.js`, «M.11»), ya presentes en la 0.9.3 (alerta del resumen). Ninguna en lo que se copia.

### 9.1 Proyecto nuevo (`nuevo`) con los nueve componentes

```sh
npx -y @angular/cli@22 new nuevo --style=tailwind --skip-git --defaults --ssr=false --ai-config=none --package-manager=npm --skip-install
npm install --no-audit --no-fund
npx ng add "C:/t/prueba-0.9.4/mimi-ng-cli-0.9.4.tgz" --skip-confirmation
npx ng g mimi empty button-group radio-group scroll-area time-picker rating timeline image-preview sidebar button
npx ng build
```

- Todos con salida 0. En `mimi.json`, los nueve y lo que traen (popover, dialog, sheet, tooltip, button).
- **La página** (`src/app/app.ts`, una sola): Sidebar con su disparador y una insignia; Radio Group en tarjetas y en lista; dos Time Picker (`hourCycle` 24 y 12); Rating; Button Group; Scroll Area; Timeline con los tres estados; Image Preview con tres imágenes; Empty `dashed`.
- `ng build` **en verde**; solo el aviso del presupuesto por defecto de un proyecto nuevo de Angular (500 kB; 651,87 kB, con los nueve en la misma página), que es del proyecto de prueba.
- **CSS con las utilidades de Tailwind** (`styles-*.css`, 135 926 bytes): `--mimi-sidebar-width`, `::-webkit-scrollbar-button` (Scroll Area), `--mimi-empty-p` y `--mimi-rating-s` (las escalas nuevas), las clases de `mimi-time-picker`, `mimi-image-preview`, `mimi-timeline` y `mimi-radio-group`, `border-dashed` y los selectores `aria-current=page` y `aria-current=true`.

### 9.2 Actualización desde la 0.9.3 de npm, con el tema sin modificar (`actualiza`)

```sh
npx ng add @mimi-ng/cli@0.9.3 --skip-confirmation          # de npm
npx ng g mimi select input badge button
npx ng build                                               # verde
# copia de src/, .mimi/ y mimi.json en ..\base-093
npm i -D "C:/t/prueba-0.9.4/mimi-ng-cli-0.9.4.tgz" --no-audit --no-fund
npx ng g mimi select input badge button --dry-run
npx ng g mimi select input badge button rating empty
npx ng build
```

- **`--dry-run`** (0): «theme actualizado de 0.9.3 a 0.9.4» y «no changes were made»; `diff -rq` de `src/` y `.mimi/`, y `diff` de `mimi.json`, contra la base: **ningún cambio**. Select, Input, Badge y Button no cambian en la 0.9.4, así que solo se actualiza el tema.
- **En serio** (0): la misma línea; `UPDATE` de `theme-base.css`, `types.ts` y `provider.ts`; `CREATE` de Rating y Empty; los seis en `0.9.4` en `mimi.json`; `theme-base.css` con las seis líneas nuevas de la escala.
- `ng build` **en verde** con una página con Input, Button, Rating `sm` y Empty `lg`. Medido en Chromium: la estrella de `sm`, **16 px**, y el relleno de Empty `lg`, **48 px** (las escalas nuevas).

### 9.3 Actualización con el tema modificado

Desde la misma base de la 0.9.3, ya con la 0.9.4 instalada, con dos líneas añadidas al final de `theme-base.css` (copia en `..\base-mod`):

- `ng g mimi select input badge button rating` **sale con 1 y no cambia nada** (`diff -rq` de `src/` y `.mimi/`, y `diff` de `mimi.json`, contra la copia: ningún cambio). El mensaje es el aviso de siempre:

  ```
  No se cambió nada: actualizar ahora dejaría tu proyecto con piezas de versiones que no encajan, y podría no compilar.
    - el tema se quedaría en la 0.9.3 (lo modificaste), pero rating pasaría a la 0.9.4.
  Si sigues, se actualizarían: nada más.
  Salidas:
    1. ng g mimi select input badge button rating --overwrite: …
    2. Adapta tu copia a mano a la 0.9.4 …
    3. ng g mimi select input badge button rating --partial: …
  ```

- Sin componentes nuevos (`ng g mimi select input badge button --dry-run`), sale con 0 y avisa «El tema no se actualizó a 0.9.4 porque modificaste …theme-base.css. No se cambió ninguno de sus archivos…», con la ruta de la copia en `.mimi/base/theme/`.
- **Lo que dice el CHANGELOG de `--partial`, comprobado:** `ng g mimi rating empty --partial` (0) crea los dos y deja el tema como estaba (sin las líneas nuevas, con «mi cambio»). `ng build` en verde, y en Chromium la estrella de `sm` mide **20 px** y el relleno de Empty `lg` **32 px**: los respaldos de `md`, como dice el CHANGELOG.

### 9.4 Capturas a 390 px

En `C:\t\capturas\2026-12-15\release-0.9.4\`, claro y oscuro, del proyecto `nuevo` (Chromium, 390 × 844, táctil):

- `radio-group-tarjetas-*`: «Equipo» elegida, con el borde `primary` y su marca;
- `time-picker-24h-*` y `time-picker-12h-*`: la hoja abierta, con las columnas anchas y, en 12 horas, la de AM/PM;
- `sidebar-hoja-*`: la hoja con el grupo, el ítem actual y la insignia;
- `image-preview-*`: el visor abierto en la segunda imagen, con el contador «2 / 3», las herramientas, anterior, siguiente y la tira, sobre el fondo con desenfoque.

**0 errores de consola.** El servidor de cada medición (`apps/docs/e2e/serve.mjs`, puerto 4394, con `timeout`) se cerró al terminar; `netstat` dejó el puerto libre.
