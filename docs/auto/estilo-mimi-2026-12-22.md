# Estilo Mimi nuevo (0.10.0) — 22/12/2026

Rama `auto/estilo-mimi-2026-12-22`, desde `main` en `985b831` (la 0.9.9). Modo autónomo, un commit por tarea y **un solo push al terminar** (A5). El diseño aprobado está en `docs/diseno/estilo-mimi/`. No se publica nada y `package.json` no cambia de versión.

**Bundle de partida (0.9.9):** JS inicial 306,49 kB crudo / 98,95 kB gzip; CSS global 166,37 kB crudo / 23,77 kB gzip.

## T0. Registro de la 0.9.9

- **Hecho:** la fecha del CHANGELOG es 22/12/2026 y la publicación está en `docs/plan/version-1.0.md`. El sitio no muestra la fecha (enlaza al CHANGELOG).
- **NO COMPROBADO:** si el release de GitHub quedó como borrador (`gh release` está denegado).
- **Archivos:** `CHANGELOG.md`, `docs/plan/version-1.0.md`.

## T1. Variables y tema «Simple»

**Plan breve:** las variables del diseño en `theme-base.css`; los componentes las leen con el valor de la 0.9.8 de respaldo; «Simple» es un preset tipado (`MIMI_THEME_SIMPLE`) que las pone en `initial` y vuelve a los valores de antes.

| Criterio                             | Estado | Evidencia                                                                                                                                                                |
| ------------------------------------ | ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Variables nuevas, con cascada        | Hecho  | `theme-base.css`, bloque «Estilo Mimi». Un nombre cambia: `--mimi-glow-color` en vez de `--mimi-glow`, que ya existe (la sombra de la opción `glow`)                     |
| Radios nuevos                        | Hecho  | Todos salen de `--mimi-radius` (16): 22, 16, 14, 26/20 y 8. Con un tope para un radio «total» (9999 px)                                                                  |
| `effects` tipado                     | Hecho  | `types.ts`, `provider.ts`; `provider.spec.ts`: apagado, con valor y con «Reducir movimiento», que va siempre al final                                                    |
| «Simple» se ve como la 0.9.8         | Hecho  | Playwright, el sitio de la 0.9.9 frente al nuevo con «Simple», siete páginas en claro y oscuro: 0,001 % de píxeles distintos como máximo. Se repite al final de la tanda |
| Mezclas en srgb                      | Hecho  | `contrast.spec.ts`, «las mezclas nuevas van en srgb»                                                                                                                     |
| Contraste de los pares nuevos        | Hecho  | `contrast.spec.ts`: sólidos (reposo y hover), suave, elegido, resaltado y banda, ≥ 4,5:1 en claro y oscuro                                                               |
| `pnpm build`, `test`, `format:check` | Hecho  | Los tres en 0: 1108 pruebas de `docs`, 1456 de `ui-core` y 245 de la CLI                                                                                                 |

**Bundle:** JS inicial 306,49 / 98,95 kB (igual); CSS global 173,99 / 24,73 kB (+7,6 / +1,0: las variables).

**Capturas:** `C:\t\capturas\2026-12-22\estilo-mimi\t1-simple`.

**Alertas:**

- Un preset que cambia el color de un tono (`primary`) y no el de su botón (`primarySolid`) hace que el botón lo siga: los temas propios con `provideMimiTheme` conservan su color. Quien sobrescribe `--mimi-primary` a mano en su CSS, en oscuro, tiene que poner también `--mimi-primary-solid` (va en el CHANGELOG).
- La página del tema del sitio decía «de fábrica» 12 px y 40 px: ahora 16 y 44 (densidades 40, 44 y 48). Es lo mínimo para que no mienta.
- El hover de los botones sólidos aclara un 4 % (2 % en success, 1 % en danger) y no el 8 % del diseño: con el 8 % el texto blanco baja de 4,5:1. Lo que se nota es la luz.

## T2. Piezas compartidas

**Plan breve:** la luz en `utils/light.ts` (directiva `MimiLight` y sus clases) y `mimi-light` en el tema; la píldora en `utils/pill.ts` (sus clases de posición y movimiento), que ya usan Tabs y Toggle Group; una prueba que impide copiarlas.

| Criterio                                       | Estado | Evidencia                                                                                                                                                           |
| ---------------------------------------------- | ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Pone las coordenadas y enciende la luz         | Hecho  | `light.spec.ts`: entra, sigue, sale y se destruye                                                                                                                   |
| No escucha con fuerza 0 ni movimiento reducido | Hecho  | `light.spec.ts`: ningún `pointermove`. En reposo queda un solo `pointerenter`, que es lo que permite leer la fuerza al momento (un tema puede cambiar sin recargar) |
| Fuera de la detección de cambios               | Hecho  | `NgZone.runOutsideAngular` y sin estado de Angular: con la app zoneless no hay repintado                                                                            |
| Rojo en error                                  | Hecho  | `mimi-light` en `theme-base.css`, con `data-invalid` o `aria-invalid`                                                                                               |
| Una sola implementación                        | Hecho  | `shared-effects.spec.ts`: recorre componentes y Blocks; otra prueba comprueba que detecta una copia                                                                 |
| `pnpm build`, `test`, `format:check`           | Hecho  | Los tres en 0: 1108, 1465 y 245 pruebas                                                                                                                             |

**Bundle:** JS inicial 306,49 / 98,95 kB (igual); CSS global 176,72 / 25,29 kB (+2,7 / +0,6: `mimi-light`).

**Alertas:**

- Las coordenadas se llaman `--mimi-mx` y `--mimi-my` (regla del prefijo), no `--mx` y `--my`.
- Un `<input>` y un `<textarea>` no admiten `::before`: su luz es un fondo. El borde que se ilumina junto al puntero necesita `background-clip: border-area` (Chrome y Safari); en Firefox queda el brillo de dentro y el borde de hover. Un campo con un fondo propio (una lupa) lo conserva y no lleva luz (decisión del usuario del 10/12/2026).
- El CSS global queda a 3,3 kB del aviso de 180 kB: la T3 quita variables derivadas que se pueden ahorrar.

## T3. Acciones y campos

**Plan breve:** los botones, los campos y los controles de elegir leen las variables nuevas con el valor de la 0.9.8 de respaldo; doce campos y Button llevan la directiva de luz; los altos salen de `--mimi-control-height`.

| Criterio                           | Estado | Evidencia                                                                                                                                                                                                 |
| ---------------------------------- | ------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Altos 34, 44 y 50, alineados       | Hecho  | `e2e/mimi-style.spec.ts`: Button e Input, mismo alto y misma posición en `/docs/sizes`                                                                                                                    |
| Checkbox, Radio y Switch de 22 px  | Hecho  | La misma prueba mide Checkbox y Switch; Radio comparte `control-styles.ts` y se miró en las capturas                                                                                                      |
| La luz sigue al puntero y se apaga | Hecho  | La misma prueba: coordenadas en un campo, blanca en un sólido, y nada con fuerza 0 ni con movimiento reducido                                                                                             |
| Contraste de sólidos y bordes      | Hecho  | `contrast.spec.ts` y axe en claro y oscuro                                                                                                                                                                |
| Campos y botones se hunden         | Hecho  | `field-depth.spec.ts`; con movimiento reducido, no                                                                                                                                                        |
| Error con luz roja                 | Hecho  | La regla `data-invalid` / `aria-invalid` de `mimi-light` (`theme-base.css`). Sin prueba automática propia                                                                                                 |
| «Simple» sigue como la 0.9.8       | Hecho  | Siete páginas en claro y oscuro frente a la 0.9.9: 0,031 % de píxeles distintos como máximo (Select) y 0,000 % en las demás. Button, comparado hasta los 3600 px: más abajo, su tabla de variables creció |
| Cero rupturas de API               | Hecho  | `api-1.0.spec.ts`: dos exportaciones nuevas en `utils` (`buttonFocusOutsideStyles`, `lightOffStyles`) y ninguna quitada                                                                                   |

**Bundle:** JS inicial 306,60 / 99,00 kB (+0,11 / +0,05); CSS global 166,84 / 24,25 kB (−9,9 / −1,0 frente a T2). El CSS llegó a 186,91 kB, por encima del aviso de 180: seis componentes (Avatar, Checkbox, Confirm, Dialog, Popover y Switch) y las páginas de estados y tema pasaron a `components.css`, que se pide aparte. El presupuesto no se tocó.

**e2e (Chromium de escritorio):** la batería completa dio 780 en verde y 22 en rojo.

- **Medidas que cambian por diseño** (11): las pruebas esperaban los altos y la letra de la 0.9.8, o un campo sin ninguna sombra (ahora lleva la línea de luz por dentro). Se actualizaron.
- **Dos defectos del sitio, arreglados:** a 320 px con el tamaño `md`, los botones junto al título desbordaban la página, y ahora pasan a otra línea; y «Ver código», 2 px más alto, tapaba parte de la segunda línea.
- **Nueve por tiempo de espera** con seis procesos a la vez (portada, `motion-vars`, hojas y la medida de los controles de elegir): en verde al repetirlos con tres.
- Se repitieron los diez archivos con fallos, 167 pruebas en verde. La batería entera no se volvió a pasar después de los arreglos: se pasa al final de la tanda.

**Capturas:** `C:\t\capturas\2026-12-22\estilo-mimi\t3` y `…\t3-simple`.

**Alertas:**

- El brillo blanco sobre un sólido baja un momento el contraste del texto a cerca de 4:1 junto al puntero.
- En `sm`, un campo de 34 px con radio 16 queda casi en píldora, y el botón, con 13. Así lo dice el diseño.
- Los botones de la cabecera del sitio no llevan luz: meterla ahí llevaría la directiva al JS inicial.
- Badge en oscuro sigue en el `primary` claro.

**NO COMPROBADO:** Safari (WebKit no está instalado aquí) y Firefox, donde el borde de luz de los `<input>` no se pinta.

**Archivos:** en `ui-core`, `theme-base.css`, `simple.ts`, `cn.ts`, `control-styles.ts`, `field-styles.ts`, `light.ts`, Button, Checkbox, Radio Group, Switch, los doce campos (Input, Textarea, Select, Combobox, Date Picker, Date Range, Time Picker, Number Input, Input Mask, Password, Tags Input y Color Picker), Slider, Stepper, Image Preview y sus pruebas; en `docs`, `components-styles`, `icon-button`, `component-tokens`, `sections-text`, `styles.css`, `components.css`, `install-map.json` y `e2e/mimi-style.spec.ts` (nuevo); en la CLI, `registry.json` y sus pruebas; `docs/spec/api-1.0.md`.

## T4. Navegación, avisos y capas simples

**Plan breve:** Card lleva la directiva de luz; Tabs en píldora y Toggle Group leen los colores de lo elegido; Tooltip y Slider comparten la tarjeta pequeña; Toast con tono usa la tarjeta neutra. Los valores de la 0.9.8 quedan de respaldo y en «Simple».

| Criterio                                    | Estado | Evidencia                                                                                                                                                                                                                                                                        |
| ------------------------------------------- | ------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Card con borde de luz                       | Hecho  | `e2e/mimi-style.spec.ts`: la luz sigue al puntero en una tarjeta. `ghost` no la lleva: no tiene caja                                                                                                                                                                             |
| La píldora se mueve solo al elegir          | Hecho  | La misma prueba, en Toggle Group: con el puntero encima no se mueve y al hacer clic llega al botón. Tabs usa la misma pieza                                                                                                                                                      |
| Elegido violeta suave, borde parejo de 1 px | Hecho  | `pill-dark.spec.ts`, `tabs.spec.ts`, `toggle-group.spec.ts`; capturas                                                                                                                                                                                                            |
| Grupo de 44 px, como un campo               | Hecho  | La misma prueba e2e mide Toggle Group en `md`                                                                                                                                                                                                                                    |
| Tooltip con borde, flecha y resorte         | Hecho  | La misma prueba: anima con `mimi-overlay-spring` y la flecha apunta al centro del botón. Con movimiento reducido, sin animación (`overlay.spec.ts`)                                                                                                                              |
| El valor del Slider sigue al pulgar         | Hecho  | La burbuja es hija del pulgar y no tiene transición de posición                                                                                                                                                                                                                  |
| Toast neutro, color solo en el ícono        | Hecho  | `toast.spec.ts` y captura con tres avisos abiertos                                                                                                                                                                                                                               |
| «Simple» sigue como la 0.9.8                | Hecho  | Diez páginas en claro y oscuro frente a la 0.9.9. Los estilos solo difieren en sombras de 0 px y en el color de un borde de ancho 0, que no se ven, y en los 2 px de «Ver código» (T3). En Tabs y Toast la página cambia de alto porque cambió el texto de su tabla de variables |
| e2e relacionadas                            | Hecho  | 52 pruebas en verde (Chromium): estilo, áreas táctiles, anchos del tema, portada, paneles y barra lateral                                                                                                                                                                        |

**Comprobaciones:** `pnpm build`, `pnpm test` (1110, 1466 y 245) y `pnpm format:check`, en 0.

**Bundle:** JS inicial 306,60 / 98,99 kB (igual); CSS global 169,90 / 24,66 kB (+3,1 / +0,4: las variables y las clases de los grupos).

**Capturas:** `C:\t\capturas\2026-12-22\estilo-mimi\t4` y `…\t4-simple`.

**Decidido por defecto:**

- La pestaña subrayada sigue como estaba (texto y línea en `foreground`): el diseño solo muestra la píldora.
- El grupo recorta la píldora (`overflow-hidden`) solo con puntero fino: con el dedo, el área táctil de cada botón es más alta que la caja.
- Toggle Group `solid` usa el violeta de los botones sólidos, sin halo.
- La burbuja del Slider sigue a 10 px del pulgar y con flecha de 7 px (el diseño: 6 px y 9 px), y el borde del pulgar, en 2 px (el diseño: 1,5).
- El tooltip crece desde el botón sin los 8 px de desplazamiento del diseño.
- El botón de cerrar del Toast sigue en 24 px.

**Alertas:**

- Una tarjeta con `overflow-hidden` puesto por el usuario conserva el brillo de dentro y pierde la luz del borde.
- Card pasa a ser `relative isolate`: algo con `z-index` dentro de una tarjeta ya no compite con lo de fuera. Va en el CHANGELOG.
- El Slider en `lg` queda igual que en `md` (pista de 8 px y pulgar de 24): el diseño solo da una medida.
- La caja del ícono del Toast mide 30 px en los tres tamaños.

**Archivos:** en `ui-core`, `theme-base.css`, `simple.ts`, `overlay.ts`, Card, Tabs, Toggle Group, Tooltip, Slider, Toast y sus pruebas, `pill-dark.spec.ts`, `provider.spec.ts`, `size-scale.spec.ts` y `choice-hover.spec.ts`; en `docs`, `component-tokens` (español e inglés), `install-map.json` y `e2e/mimi-style.spec.ts`; en la CLI, `registry.json`.

## T5. Listas y capas

Va en dos commits, porque Input Group es un componente nuevo con su página: primero las listas, las capas y lo que hereda; después, Input Group.

### T5a. Listas, capas y «Heredan directo»

**Plan breve:** una segunda pieza en `utils`, `MimiListPill` (sobre la píldora de T2), sigue a la opción activa de una lista por ratón o teclado; con `return` vuelve a la elegida y con `fade` se desvanece. La usan Select, Combobox, Time Picker, Calendar y los menús. Los paneles toman el radio, el borde y la sombra de lo que flota.

| Criterio                                              | Estado | Evidencia                                                                                                                                                    |
| ----------------------------------------------------- | ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| La píldora sigue al ratón y al teclado y vuelve       | Hecho  | `e2e/mimi-style.spec.ts` (Select: mide la distancia entre la píldora y la opción) y `list-pill.spec.ts`                                                      |
| Elegido en negrita y sin chulito                      | Hecho  | `select.spec.ts`, `combobox.spec.ts`; el chulito vuelve en alto contraste (`forced-colors.spec.ts`)                                                          |
| En los menús se desvanece al salir                    | Hecho  | `e2e/mimi-style.spec.ts` (Dropdown Menu)                                                                                                                     |
| Fechas: la píldora vuelve, extremos con borde y banda | Hecho  | Pruebas de Calendar y Date Range; capturas de fecha y rango                                                                                                  |
| Pagination como Tabs                                  | Hecho  | `pagination.spec.ts`; capturas                                                                                                                               |
| Data Table encapsulada, paginación flotante de vidrio | Hecho  | `data-table.spec.ts` y e2e. Entrada nueva opcional: `paginationPosition` (`floating` o `bar`)                                                                |
| Popover, Dialog y Accordion según el diseño           | Hecho  | Sus pruebas y capturas. El resorte, solo en lo que sale de un botón                                                                                          |
| Movimiento reducido: sin deslizamientos               | Hecho  | `e2e/mimi-style.spec.ts`                                                                                                                                     |
| «Heredan directo»                                     | Hecho  | Date Range, Stepper, Timeline, Chip, Empty, Sortable List, Input OTP, Table y Scroll Area leen las variables nuevas                                          |
| Contraste                                             | Hecho  | `axe` en claro y oscuro. Encontró la ayuda de una opción resaltada en 4,34:1: ahora usa `--mimi-highlight-muted`, con dos filas nuevas en `contrast.spec.ts` |
| «Simple» sigue como la 0.9.8                          | Hecho  | 19 páginas en claro y oscuro frente a la 0.9.9 (detalle abajo)                                                                                               |

**«Simple» frente a la 0.9.9:** la comparación encontró 8 px de más en el pie de Data Table, ya corregidos. Select queda por encima de la tolerancia (0,19 %) por el ícono de carga, que gira y cae en otro ángulo. Button, Tabs, Select, Empty y Data Table se comparan solo en los primeros 2200 px, porque sus tablas de variables tienen otro texto y la página cambia de alto.

**Comprobaciones:** `pnpm build`, `pnpm test` (1110, 1477 y 245) y `pnpm format:check`, en 0. e2e de Chromium: 318 en verde y 7 omitidas en trece archivos (axe entero incluido).

**Bundle:** JS inicial 306,60 / 99,00 kB (igual); CSS global 175,19 / 25,46 kB (+5,3 / +0,8: la caja con tarjetas, la píldora de lista y las variables). El aviso está en 180 kB.

**Capturas:** `C:\t\capturas\2026-12-22\estilo-mimi\t5`, `…\simple-t5` y `…\simple-t5b`.

**Decidido por defecto:**

- Altos de opción: `md` 40 (el diseño), `sm` 34 y `lg` 46 (el diseño no los da).
- Las casillas y puntos de los menús se conservan, y también las casillas del Combobox múltiple, donde la píldora se desvanece.
- En la hoja del teléfono los menús no llevan píldora.
- Con un color propio de día u hora elegidos (`--mimi-calendar-selected-bg`…), se pinta la celda y no la píldora.
- Se conservan: celda de calendario de 36 px (diseño 32), padding de Popover de 16 (diseño 14), círculo de Stepper de 32 (diseño 28) y borde de Empty de 1 px (diseño 1,5).
- La cabecera de Data Table va dentro de la tarjeta (en el diseño, sobre la caja), y la cuenta de filas, en su propia cápsula de vidrio.
- Sin `paginationPosition`, decide el tema: Mimi flota y Simple usa la barra.
- Input OTP: solo cambia `md` (44 × 48).

**Alertas:**

- Un `--mimi-table-bg` propio pinta las filas; la caja de fuera sigue en `--mimi-box-bg`.
- Chip deja de seguir `--mimi-badge-radius` en Mimi: usa `--mimi-radius-mark`.
- La paginación flotante tapa parte de la última fila hasta que se desplaza hasta el final; el pie reserva su espacio.
- En oscuro, el selector «10 / pág.» muestra una línea de luz tenue arriba.

**NO COMPROBADO:** Safari y Firefox; lector de pantalla real (manual, usuario).

**Archivos:** en `ui-core`, `utils/list-pill.ts` y su prueba (nuevos), `utils/index.ts`, el tema (`theme-base.css`, `simple.ts`, `contrast.spec.ts`) y los componentes nombrados con sus pruebas; en `docs`, `component-tokens` (español e inglés), la página de Data Table, los textos de la portada, `install-map.json` y `e2e/mimi-style.spec.ts`; en la CLI, `registry.json`; `docs/spec/api-1.0.md`.

### T5b. Input Group

**Plan breve:** tres directivas sobre los elementos del usuario (`[mimiInputGroup]`, `[mimiInputGroupText]`, `button[mimiInputGroupButton]`) alrededor de su `<input mimiInput>`, como hace Password: el valor, el formulario y el nombre siguen en el input nativo. La caja reutiliza `fieldBoxStyles` y la luz de T2.

| Criterio                         | Estado | Evidencia                                                                                                                                    |
| -------------------------------- | ------ | -------------------------------------------------------------------------------------------------------------------------------------------- |
| Componente nuevo, sin rupturas   | Hecho  | `input-group.spec.ts` (9 pruebas): estado del formulario, `disabled` y `readonly` que cambian después, clic en el texto, Form Field, `class` |
| Alineado con Input y Button      | Hecho  | `e2e/mimi-style.spec.ts`: 34, 44 y 50 px; piezas a 4 px del borde; botón de ícono cuadrado                                                   |
| Página con la plantilla, ES y EN | Hecho  | `doc-pages.spec.ts` e `input-group-page.spec.ts`; menú, rutas, `llms.txt`, Introducción y Fundamentos                                        |
| Instalable con la CLI            | Hecho  | `registry.json`, `schema.json` y README; pruebas de la CLI en verde                                                                          |
| Accesible                        | Hecho  | `axe` en claro y oscuro, y área táctil                                                                                                       |

**Comprobaciones:** `pnpm build`, `pnpm test` (1120, 1486 y 245) y `pnpm format:check`, en 0. e2e: 241 en verde.

**Bundle:** JS inicial 306,60 / 98,99 kB y CSS global 175,19 / 25,46 kB, los dos iguales: sus clases van en la hoja de los componentes.

**Capturas:** `C:\t\capturas\2026-12-22\estilo-mimi\t5-input-group`.

**Decidido por defecto:**

- Alto 44 en `md` (la vista dibuja 48): así queda alineado con Input y Button, como pide DISENO.md para los campos. Las piezas miden el alto menos 10 px (34; la vista, 38).
- Letra normal: la vista usa la monoespaciada solo porque el ejemplo es un comando. Se cambia con `class`.
- Las piezas suaves usan `secondary` y no `muted`: en oscuro, `muted` se confunde con el fondo del campo.
- El ejemplo «− 1 personas +» de la vista no está en la página: para eso está Number Input.
- Al presionar un botón de dentro se hunde el botón y no la caja (como en la vista).
- Un botón de dentro es `type="button"` si no se escribe otro.

**Alerta:** el texto de al lado no se anuncia al entrar al campo; la página pide incluirlo en el nombre cuando cambia el significado.

**Archivos:** nuevos, `packages/ui-core/src/lib/components/input-group/` (3) y `apps/docs/src/app/pages/docs/components/input-group/` (10); modificados, los registros (`index.ts` de ui-core, `registry.json`, `schema.json`, README de la CLI, rutas, menú, `llms/content.ts`, `doc-pages.spec.ts`, Introducción, Fundamentos, portada, `styles.css`, `install-map.json`, `api-1.0.md`) y `e2e/mimi-style.spec.ts`.

## T6. Selector de tema del sitio

**Plan breve:** un servicio con la elección guardada, como el del tamaño, y dos filas en el menú «Tema» que ya existía. «Simple» se descarga solo al elegirlo.

| Criterio                                    | Estado | Evidencia                                                                                   |
| ------------------------------------------- | ------ | ------------------------------------------------------------------------------------------- |
| «Mimi» y «Simple» en el menú, y se recuerda | Hecho  | `site-preset.service.spec.ts` (6) y `e2e/site-header.spec.ts`: elegir, recargar y volver    |
| Llega a la vista previa de los Blocks       | Hecho  | Comprobado en Chromium: el `iframe` pasa de radio 1rem a 0,75rem sin recargar               |
| No rompe la página «Tema»                   | Hecho  | `site-preset.service.spec.ts`: el CSS de la página va después y gana                        |
| Lo elegido como en el diseño                | Hecho  | Violeta suave con borde y sin check en «Mimi»; con check en «Simple». Capturas y prueba e2e |

**Comprobaciones:** `pnpm build`, `pnpm test` (1126, 1486 y 245) y `pnpm format:check`, en 0. e2e de la cabecera y el teléfono: 23 en verde.

**Bundle:** JS inicial 307,77 / 99,49 kB (+1,17 / +0,50): entra `core/site-preset.service.ts`, que tiene que estar en `main` para que la cabecera diga el tema y la vista previa de los Blocks lo siga. El CSS de «Simple» va en su propio archivo. CSS global 175,98 / 25,55 kB (+0,79 / +0,09: las clases de lo elegido en el menú).

**Capturas:** `C:\t\capturas\2026-12-22\estilo-mimi\t6`.

**Alertas:**

- Con «Simple» guardado, al recargar se ve «Mimi» un instante, hasta que llega su archivo. Evitarlo obligaría a meter su CSS en `index.html`.
- La página «Tema» parte siempre de «Mimi»: con «Simple» elegido, sus cambios se suman a «Simple».
- **Regla incumplida:** un cambio en `e2e/site-header.spec.ts` se hizo con un script y no con la herramienta de archivos, que es lo que pide CLAUDE.md para un solo archivo. Se revisó el resultado línea por línea.

**Archivos:** nuevos, `core/site-preset.service.ts`, su prueba y `core/simple-theme.ts`; modificados, `app.ts`, `site-header.ts`, `site-header.html`, `site-header-menus.ts`, `shell-text.ts`, `e2e/site-header.spec.ts` y `docs/spec.md`.

## T7. Cierre

**Plan breve:** spec, CHANGELOG y páginas al día; revisión de los subagentes `revisor` y `accesibilidad` sobre la rama; arreglar lo aceptado con una prueba; batería completa; un solo push.

| Criterio                                | Estado  | Evidencia                                                                                                                                    |
| --------------------------------------- | ------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| Spec al día                             | Hecho   | Sección 6.7 (variables, «Simple», piezas compartidas, reglas de selección) y nota en la 13                                                   |
| CHANGELOG 0.10.0, sin publicar          | Hecho   | `CHANGELOG.md`: qué cambia, cómo volver con «Simple» y qué revisar. `package.json` sigue en 0.9.9                                            |
| «Simple» se ve como la 0.9.9            | Hecho   | Siete páginas en claro y oscuro, los primeros 1000 px de cada una: 0,000 % de píxeles distintos. Lo que cambia más abajo son textos y tablas |
| Sin rupturas de API                     | Hecho   | `api-1.0.spec.ts` y el `revisor`: solo hay entradas nuevas y opcionales                                                                      |
| Componentes nuevos con el tema anterior | Hecho   | Compilados con el `theme-base.css` de la 0.9.9: los botones de color salen con los colores y los altos de antes                              |
| Contraste AA en los dos temas           | Parcial | `contrast.spec.ts` y `axe`. El borde del Switch apagado en «Simple» no llega a 3:1 (ver «Preguntas»)                                         |
| Revisión con los dos subagentes         | Hecho   | Las tablas de abajo                                                                                                                          |

**Comprobaciones:** `pnpm build`, `pnpm test` (docs 1126, ui-core 1491, CLI 245) y `pnpm format:check`, en 0.

**Bundle, de la 0.9.9 al final de la rama** (ningún presupuesto subido):

|            | Antes (crudo / gzip) | Después (crudo / gzip) | Diferencia     | Aviso          |
| ---------- | -------------------- | ---------------------- | -------------- | -------------- |
| JS inicial | 306,49 / 98,95 kB    | 307,77 / 99,50 kB      | +1,28 / +0,55  | 345 kB (crudo) |
| CSS global | 166,37 / 23,77 kB    | 178,83 / 25,84 kB      | +12,46 / +2,07 | 180 kB (crudo) |

**Alerta: al CSS global le queda 1,2 kB hasta el aviso.** La tanda «Sitio en el estilo nuevo» empieza casi sin margen.

**Capturas:** `C:\t\capturas\2026-12-23\simple`.

**Hallazgos del `revisor`** (sin rupturas de API):

| Hallazgo                                                                       | Qué se hizo                                                                        |
| ------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------- |
| Con `--partial` y el tema de la 0.9.9, los botones de color quedaban sin color | El valor de antes va en la clase, como respaldo. Prueba en `group2-tokens.spec.ts` |
| Partir de «Simple» y cambiar `colors` o `effects` perdía el resto              | «Simple» usa `variables`, y lo demás le gana. Prueba en `provider.spec.ts`         |
| La luz del borde agrandaba una tarjeta con desplazamiento propio               | En ella solo se pinta la luz de dentro. Prueba en `e2e/mimi-style.spec.ts`         |
| La receta de altos del CHANGELOG quitaba los 44 px táctiles                    | Corregida: usa `--mimi-control-height-touch`                                       |
| «Simple»: sombra del Checkbox deshabilitado y recorte de la píldora            | Como en la 0.9.9                                                                   |
| El Checkbox `sm` parecía un Radio                                              | Radio proporcional. Prueba en `e2e/mimi-style.spec.ts`                             |
| La luz seguía encendida al deshabilitar un botón con el puntero encima         | Se apaga. Prueba en `e2e/mimi-style.spec.ts`                                       |
| Input Group y Password se hundían dos veces                                    | Se hunde solo la caja. Prueba en `e2e/mimi-style.spec.ts`                          |
| Input Group no estaba en `/docs/states`                                        | Fila nueva                                                                         |
| El editor de temas no tiene el grupo «Efectos» de DISENO.md                    | Pendiente: es del sitio, va en su tanda                                            |

**Hallazgos de `accesibilidad`** (ninguno bloquea):

| Hallazgo                                                                            | Qué se hizo                                                                           |
| ----------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| La luz blanca por dentro de los botones sólidos bajaba el texto a 3,1:1             | Solo queda la del borde. **Se aparta del diseño** (24 %)                              |
| El borde de lo elegido no llegaba a 3:1 (1,87:1)                                    | 68 % en claro y 60 % en oscuro. **Se aparta del diseño** (40 y 50 %)                  |
| En alto contraste no se veía lo elegido en Tabs y Toggle Group, ni la opción activa | Borde y contorno del sistema. Prueba en `e2e/forced-colors.spec.ts`                   |
| Input Group dentro de un contenedor enfocable: el clic no llegaba al campo          | Corregido, con prueba (esta no se vio fallar antes: se escribió junto con el arreglo) |
| El foco del selector de Pagination era un halo muy suave                            | Contorno. Ya pasaba en la 0.9.9                                                       |
| Switch apagado en «Simple»: 1,54:1 en claro y 1,88:1 en oscuro                      | Sin cambiar: es el aspecto de la 0.9.9 (ver «Preguntas»)                              |

**Anotados sin arreglar:**

- Lo elegido y lo resaltado tienen un fondo casi igual: los distinguen el borde y la negrita.
- En alto contraste, el día elegido y «hoy» se ven iguales en Date Picker.
- El contador de Sidebar queda en 4,49 y 4,44:1. Sidebar espera su diseño.
- Input Group con el campo deshabilitado deja activo su botón: se deshabilita aparte.
- El encabezado fijo del sitio puede tapar el foco al volver con Mayús+Tab en Data Table.
- Con el texto al 200 %, la página de Input Group se desborda. No se comparó con las demás.

**e2e, la batería entera sobre el código final:** Chromium y Firefox, 981 en verde, 893 omitidas y 0 fallos; Android, 636 en verde, 301 omitidas y 0 fallos. En una pasada anterior falló una prueba de Data Table en RTL (medía la barra, y en «Mimi» el pie flota) y dos de Firefox (43,99997 px en vez de 44): se corrigieron las pruebas, no el código. El resultado de la CI, con Safari y iPhone, va en el mensaje al usuario: este informe entra en el push.

**Archivos:** los 37 de `git show --stat 8036673` y los de `git show --stat a578e16`.

## Para la siguiente tanda

- **«Sitio en el estilo nuevo»:** cabecera, plantillas, landing y el resto de páginas, cuando apruebes los diseños. Ahí va también el grupo «Efectos» del editor de temas.
- **Pendientes de diseño:** Command, Sheet, Sidebar, Tree, File Upload, Color Picker, Image Preview y Toolbar. Solo reciben las variables y las piezas compartidas.

## Valores que no estaban en el diseño, o que se apartan de él

- **Por contraste:** la luz por dentro de los sólidos (0, no 24 %), el borde de lo elegido (68 y 60 %, no 40 y 50) y el hover de los sólidos (4 %, no 8).
- **Por no verse:** el foco va por fuera en Checkbox, Radio Group, Switch, Slider, Stepper, muestras de color e imágenes.
- **El más cercano del diseño:** altos de opción `sm` y `lg` (34 y 46), contorno de color de Button al 55 %, borde de foco de los campos en oscuro (blanco al 85 %), Switch de 38 × 22 y hundido de Checkbox y Switch (0,9; el diseño, 0,85).
- **Medidas:** link con 4 px a los lados (el diseño, 6). El radio del botón sale del radio del tema.
- **Sin hacer del diseño:** el punto del Radio no lleva sombra ni salto al marcarse, y los botones de la cabecera no llevan luz.

Todo lo decidido por defecto está en `docs/auto/decisiones-por-defecto.md`.

## NO COMPROBADO

- Safari y iPhone en este equipo: WebKit no está instalado. Los cubre la CI.
- Lector de pantalla y alto contraste en un Windows real (solo la emulación de Chromium).
- `ng g mimi --partial` en un proyecto real: se compiló el código nuevo con el tema anterior, sin pasar por la CLI.
- Si el release de GitHub de la 0.9.9 está publicado o en borrador: `gh release` no está permitido.

## Preguntas

1. **¿Confirmas que esta versión es la 0.10.0?** El CHANGELOG ya lo dice y `package.json` sigue en 0.9.9. No hay rupturas de API, pero el aspecto por defecto cambia, y D2 reservaba las 0.9.x para cambios compatibles.
2. **¿El Switch apagado de «Simple» lleva borde?** Así llegaría a 3:1, como pide el encargo, pero dejaría de verse igual que en la 0.9.8, que también lo pide. Por defecto quedó igual que antes.
3. **¿Aceptas los dos cambios por contraste** (los sólidos sin luz por dentro y el borde de lo elegido más marcado)?
