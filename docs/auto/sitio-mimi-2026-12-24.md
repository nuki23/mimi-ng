# Sitio en el estilo nuevo (24/12/2026)

Rama `auto/sitio-mimi-2026-12-24`, creada desde la punta de `auto/ajustes-0.10.1-2026-12-24`. **Su PR se abre después de fusionar el de los ajustes 0.10.1.** La CI de esa rama terminó en verde en su último commit (`40bc588d`): formato y compilación, pruebas y Playwright en Chrome, Firefox, WebKit, Android y iPhone.

Solo cambia el sitio (`apps/docs`): ni `packages/ui-core`, ni la versión de la CLI, ni el CHANGELOG. `docs/diseno/estilo-mimi/DISENO.md` ya está al día: el texto es el mismo que la parte «Estilo Mimi» del archivo del lienzo; solo cambia el formato de las tablas.

Punto de partida del bundle: JS inicial 307,67 kB (99,24 kB gzip) y CSS global 158,68 kB (24,74 kB gzip).

## 1. Cabecera, Ctrl K, menús y pie

**Plan breve.** Menú de idioma con la píldora del menú «Tema»; Ctrl K como panel de vidrio con el campo redondo; botones de la cabecera con el fondo suave; revisar el pie contra `Main.dc.html`.

**Criterios**

- Menú de idioma: una sola píldora que sigue al puntero y al teclado y vuelve al idioma de la página; sin punto ni check; lo elegido en violeta suave con borde. Prueba nueva en `site-header.spec.ts`.
- Menú de temas y tamaño: ya estaban como el diseño desde los ajustes 0.10.1.
- Ctrl K: panel de radio 22, campo de radio 16 con su borde y su foco, y opciones de radio 14 con un solo resaltado gris. En «Simple» no cambia. Prueba nueva, y las de axe del buscador, en claro y oscuro, en verde.
- Ni el panel ni el campo del buscador llevan la luz (lo comprueba la misma prueba).
- Botones y campo de la cabecera: forma de píldora y fondo suave. En «Simple», como antes.
- Los botones «ES» y «Tema» se pegaban al terminar de cargar los menús; ahora guardan la misma separación que mientras cargan (con prueba).
- Pie: ya coincidía con `Main.dc.html`; no se tocó.
- Playwright (`site-header`, `header-styles`, Chrome): 19 pasan y 5 se saltan por ser de teléfono.
- `pnpm format:check`, `pnpm build` y `pnpm test`: en 0 antes del commit.

**Bundle.** JS inicial 307,97 kB (99,22 kB gzip); CSS global 163,49 kB (25,27 kB gzip). El CSS sube 4,8 kB (0,5 kB gzip) por las clases del buscador y de los botones.

**Distinto del diseño, y por qué**

- El vidrio del Ctrl K va al 92 % y no al 84 %: en claro, con la página oscurecida detrás, los títulos de los grupos no llegaban al contraste de 4,5:1.
- El resaltado del Ctrl K cambia de fila sin deslizarse. La píldora que se desliza va dentro de Command, que esta noche no se tocaba; llega con su diseño nuevo.

**Capturas:** `C:\t\capturas\2026-12-24\sitio\tarea-1\`.

**Archivos:** `apps/docs/src/app/layout/{icon-button,site-header-menus,site-search,site-search-trigger}.ts`, `apps/docs/e2e/site-header.spec.ts`.

## 2. Portada

**Plan breve.** Marco de 660 px que las cinco vistas llenan; el tablero, con Sortable List; la tabla de Equipo, con Data Table y la paginación flotando; las secciones, sin la luz; todo en español y en inglés.

**Criterios**

- Marco de 660 px: las cinco vistas miden 660 px a 1440 px de ancho (prueba nueva en `home.spec.ts`). En el teléfono (390 px) miden 960 px, y Panel 964. Sin desborde horizontal. (La revisión final encontró saltos a 360 px y con otros tamaños del sitio: ver la sección 7.)
- Nada salta al llegar la app: el hueco mide como ella (prueba que ya existía, con el alto nuevo).
- Tablero: se arrastra con el puntero y con el teclado, y cambian las cuentas de las columnas y el resumen, en `/` y en `/en` (dos pruebas nuevas de Playwright y una unitaria). Al usarlo, la app deja de cambiar de vista sola. Las tarjetas que oculta «Solo urgentes» no se pierden al mover otra.
- Tabla de Equipo: Data Table con marco, selección y paginación flotante; ahora son 12 personas, 8 por página.
- Solo componentes de Mimi: el pie nombra también Data Table y Sortable List (la prueba comprueba que estén todos).
- Las tarjetas de las secciones no llevan la luz; las de la app de ejemplo, sí (prueba nueva).
- axe, en claro y en oscuro, con las cinco vistas, a 390 y a 1280 px: sin violaciones. Encontró el número de la pestaña elegida por debajo de 4,5:1, ya corregido.
- Playwright (`home`, Chrome): 23 pasan.
- `pnpm format:check`, `pnpm build` y `pnpm test`: en 0 antes del commit (1128, 1494 y 245 pruebas).

**Bundle.** JS inicial 307,97 kB (99,23 kB gzip); CSS global 163,60 kB (25,28 kB gzip). Sin cambio apreciable: la app de ejemplo se carga aparte.

**Distinto del diseño, y por qué**

- La barra que marca el cambio de vista no se ve en «Mimi», como en el diseño; sigue contando el tiempo.
- La tarjeta del tablero se arrastra por su asa, no por toda la tarjeta: así funciona Sortable List.
- El botón «Pruébalo sin instalar» y los enlaces de «Aprende» siguen como estaban («Pronto»): esas páginas no existen.
- Los temas de la sección «Temas» siguen siendo los que existen, no los seis del diseño.

**Capturas:** `C:\t\capturas\2026-12-24\sitio\tarea-2\`.

**Archivos:** `apps/docs/src/app/pages/home-page.html`, `apps/docs/src/app/pages/home/{home-sections.html,home-sections.ts,practices-cards.ts}`, `apps/docs/src/app/pages/home/live/{demo-panel.html,demo-panel.ts,demo-project.ts,demo-team.html,demo-team.ts,demo-text.ts,home-demo.html,home-demo.ts,home-demo.spec.ts}`, `apps/docs/src/components.css`, `apps/docs/e2e/home.spec.ts`, `docs/spec.md`.

## 3. Plantilla de las páginas de componentes

**Plan breve.** «Cuándo usarlo» y «Cuándo no» debajo de la descripción, con lo que ya tenía el manifiesto; el menú lateral con la píldora; las tablas y las pestañas de instalación y formularios como `Button.dc.html`.

**Criterios**

- «Cuándo usarlo / Cuándo no»: sale en todas las páginas de componentes, entre la descripción y «Uso», y cada «cuándo no» enlaza a la pieza que conviene. Lo comprueba `doc-pages.spec.ts` en cada página; los límites no cambiaron y ahora estas frases cuentan en las 400 palabras.
- Todas las páginas de componentes con Playwright, en Chrome: el orden de las secciones, sin textos cortados y sin desborde. `page-v2`, `pages` y `navigation`: 247 pasan y 2 se saltan.
- Menú lateral y menú del teléfono: lo elegido en violeta suave con borde y una sola píldora que sigue al puntero y al teclado y vuelve (prueba nueva). Con movimiento reducido y en «Simple», sin píldora.
- `site-phone`, `site-header`, `page-v2`, `english` y `forced-colors`, en Chrome y Android, con axe en claro y en oscuro: 623 pasan y 103 se saltan por ser del otro tamaño de pantalla.
- `pnpm format:check`, `pnpm build` y `pnpm test`: en 0 (1130, 1494 y 245 pruebas).

**Errores corregidos de paso**

- Tablas de «Personalización»: una variable que no es un color, como `--mimi-button-radius-ratio`, mostraba un color de ejemplo. Ahora muestra un valor del suyo (con prueba).

**Bundle.** JS inicial 307,97 kB (99,24 kB gzip); CSS global 165,59 kB (25,48 kB gzip): 2 kB más que en la tarea 2, por la píldora de los menús.

**Distinto del diseño, y por qué**

- Las tarjetas de ejemplo tienen el radio de tarjeta de DISENO.md (26 px) y no los 22 px de la vista.
- «Instalación» conserva la pestaña «Forma larga», y la tabla de «Personalización», sus cuatro columnas: la vista enseña menos, pero son datos que ya se daban.
- Las páginas de los Blocks no muestran «Cuándo usarlo»: su vista no lo tiene.

**NO COMPROBADO:** Safari y Firefox (los prueba la CI) y un lector de pantalla real (manual, usuario).

**Capturas:** `C:\t\capturas\2026-12-24\sitio\tarea-3\`.

**Archivos nuevos:** `apps/docs/src/app/doc-page/when-to-use.ts`, `apps/docs/src/app/layout/nav-pill.ts`.

**Archivos modificados:** `apps/docs/src/app/code/{css-variables.ts,css-variables.spec.ts,forms-tabs.ts,install-command.html,install-command.ts}`, `apps/docs/src/app/doc-page/{api-table.ts,doc-page-v2.html,doc-page-v2.ts,doc-page.rules.ts,doc-page.spec.ts,doc-pages.spec.ts,more.ts,piece-guide.ts}`, `apps/docs/src/app/i18n/{es,en}/site.ts`, `apps/docs/src/app/layout/{docs-sidebar.html,docs-sidebar.ts,mobile-nav.html,mobile-nav.ts,mobile-nav.spec.ts}`, `apps/docs/src/app/page-v2/markdown.ts`, `apps/docs/src/app/pages/docs/components/form-field/form-field-page.spec.ts`, `apps/docs/e2e/{page-v2,pages,site-phone}.spec.ts`, `docs/spec/plantilla-pagina.md`.

## 4. Plantilla de las guías

**Plan breve.** Acercar los bloques de `app-guide-page` a `Instalacion.dc.html`, que ya se parecían mucho; como la plantilla es una sola, el cambio llega a todas las guías. En la página de Tema, solo el aspecto de lo que ya hay.

**Criterios**

- Las 14 guías usan la misma plantilla y tienen su captura, sin desborde a 1440 px (tres de ellas, también a 390 px).
- Comandos más bajos (de 54 a 48 px), con «Copiar» redondo y centrado; «Más detalles» en violeta al abrir y en gris al pasar; las opciones de la CLI, en violeta y sin partirse; las pestañas de los formularios, en píldora. Prueba nueva en `page-v2.spec.ts`.
- Página de Tema: los controles van en una tarjeta, el color propio es redondo y la vista previa queda centrada.
- `page-v2`, `pages`, `for-ai`, `theme-primary-scroll` y `touch-targets`, en Chrome: 273 pasan y 23 se saltan. axe de las guías, en claro y en oscuro: 20 pasan.
- `pnpm format:check`, `pnpm build` y `pnpm test`: en 0 (1130, 1494 y 245 pruebas).

**Bundle.** JS inicial 307,97 kB (99,23 kB gzip); CSS global 166,18 kB (25,55 kB gzip): 0,6 kB más que en la tarea 3.

**Distinto del diseño, y por qué**

- «En esta página» no numera los pasos («1. Requisitos»): el número ya está junto al título.
- El enlace «Versión en Markdown (.md)» no se agregó: «Copiar como Markdown» ya da ese texto.
- El editor de temas del diseño (niveles, lienzo con zoom, tipografía) es una función nueva y no se tocó, como pedía el encargo.

**Capturas:** `C:\t\capturas\2026-12-24\sitio\tarea-4\`.

**Archivos:** `apps/docs/src/app/guide-page/guide-blocks.ts`, `apps/docs/src/app/code/{code-block.html,code-block.ts,copy-button.ts}`, `apps/docs/src/app/pages/docs/theme/theme-live.ts`, `apps/docs/e2e/page-v2.spec.ts`.

## 5. Blocks y listas

**Plan breve.** La lista de componentes y la de Blocks no existían: se hacen como dos guías que salen del menú, para no escribir HTML propio. En la página de cada Block, los controles y la vista previa pasan a una sola tarjeta.

**Criterios**

- `/docs/components`: 54 componentes en 6 grupos, con su número, y cada tarjeta con miniatura, nombre y una frase. `/docs/blocks`: los 9 Blocks en 3 grupos, con su id. En español y en inglés. Las tarjetas no llevan la luz.
- Ninguna pieza del menú se queda sin frase ni miniatura (`catalog.spec.ts`), y las miniaturas toman los colores del tema en «Mimi» y en «Simple» (prueba nueva en `page-v2.spec.ts`).
- «Componentes» y «Blocks», en la cabecera, la portada y el pie, llevan ahora a su lista. En el menú lateral, la lista tiene su entrada: «Todos los componentes» o «Todos los Blocks». También salen en el Ctrl K, y tienen su `.md` y su línea en `llms.txt`.
- Página de un Block: controles dentro de la tarjeta, componentes en píldora suave y tabla de API como la de los componentes. Siguen el modo claro u oscuro, los estados, «Abrir en una pestaña» y todas las secciones.
- Playwright (`page-v2`, `site-header`, `site-phone`, `layout`, `touch-targets`, `english`, `axe` y `pages`), en Chrome y Android: 1227 pasan, 205 se saltan por ser del otro tamaño y 2 fallaron porque esperaban el destino antiguo de «Componentes» (`site-phone.spec.ts`). Actualizada esa prueba, pasa.
- `pnpm format:check`, `pnpm build` y `pnpm test`: en 0 (1145, 1494 y 245 pruebas).

**Error corregido de paso:** en «Simple», las miniaturas salían en negro, porque ese tema no tiene `--mimi-primary-solid`. Se vio en la captura; ahora hay una prueba.

**Bundle.** JS inicial 308,07 kB (99,41 kB gzip); CSS global 166,92 kB (25,72 kB gzip): 0,1 kB y 0,7 kB más que en la tarea 4. Las miniaturas solo se cargan en las listas.

**Distinto del diseño, y por qué**

- Las miniaturas de los Blocks son dibujos sencillos, no la pantalla real en pequeño: no cargan nueve Blocks de golpe y siguen al tema.
- La lista de componentes tiene 5 columnas a 1440 px y no 4, y conserva el menú lateral, como las demás páginas.
- El comando de la lista de Blocks va debajo de la descripción, no a su derecha.
- «Vista previa / Código» no son pestañas en la página de un Block: el código tiene su propia sección, con cada archivo.
- El enlace del menú dice «Todos los Blocks», sin la flecha.

**NO COMPROBADO:** Safari, iPhone y Firefox (los prueba la CI) y un lector de pantalla real (manual, usuario).

**Capturas:** `C:\t\capturas\2026-12-24\sitio\tarea-5\`.

**Archivos nuevos:** `apps/docs/src/app/doc-page/{catalog-grid,catalog-thumbs}.ts`, `apps/docs/src/app/pages/docs/catalog/{blocks-page,catalog.en,catalog.es,catalog.pages,catalog.spec,components-page}.ts`.

**Archivos modificados:** `apps/docs/src/app/guide-page/{guide-blocks,guide-page,guide-page.rules,guide-page.types,guide-pages.spec}.ts`, `apps/docs/src/app/i18n/en/nav.ts`, `apps/docs/src/app/layout/{docs-layout.html,docs-layout.ts,docs-nav.ts,docs-sidebar.html,docs-sidebar.ts,docs-sidebar.spec.ts,mobile-nav.ts,shell-text.ts,site-header.spec.ts,site-sections.ts}`, `apps/docs/src/app/llms/content.ts`, `apps/docs/src/app/page-v2/{markdown,section-menu}.ts`, `apps/docs/src/app/pages/docs/blocks/{block-doc,block-frame}.ts`, `apps/docs/src/app/pages/docs/docs.routes.ts`, `apps/docs/src/app/pages/{home-page.html,home-page.spec.ts}`, `apps/docs/src/app/pages/home/{home-sections.html,sections-text.ts}`, `apps/docs/e2e/{page-v2,site-header,site-phone}.spec.ts`, `docs/spec.md`, `docs/spec/plantilla-pagina.md`.

## 6. Pasada en teléfono y computadora

**Plan breve.** Ocho vistas (portada, Button, Instalación, Inicio de sesión, lista de componentes, lista de Blocks, Tema y Ctrl K) a 1440 y 390 px, en claro y en oscuro, con «Mimi» y con «Simple»: 64 capturas.

**Criterios**

- Ninguna de las 64 se desborda a lo ancho ni deja errores en la consola (lo mide el mismo guion).
- Revisadas a ojo diez de ellas, repartidas entre los dos anchos, los dos modos y los dos temas: sin arreglos. Las demás solo pasaron la medida automática.

**Alerta (no es de esta tanda):** en la página de Tema, la opción de color «Neutro» sale elegida y con un punto negro, pero es el tema de fábrica, que hoy es violeta. No se cambió, porque el encargo pedía solo el aspecto. Está en «Decisiones para el usuario», al final.

**Bundle.** Igual que en la tarea 5: no cambió código.

**Capturas:** `C:\t\capturas\2026-12-24\sitio\tarea-6\` (`<vista>-<ancho>-<modo>-<tema>.png`).

## 7. Cierre

**Plan breve.** Dos revisiones independientes, de código y de accesibilidad; una prueba que falle antes de cada arreglo que se pueda medir; spec al día; un solo push y la CI.

**Resultado de las revisiones.** Ninguna encontró algo que impida fusionar. Confirmaron que no se tocó nada fuera del sitio, y axe no encontró violaciones de WCAG en las 8 páginas ni en las 5 vistas de la app de ejemplo.

### Arreglado

Con una prueba que falló antes del arreglo:

- **La portada saltaba al cambiar de vista:** 77 px en un teléfono de 360 px, y 124 px en la computadora con el tamaño `lg`. Ahora cada tamaño del sitio tiene su alto y las cinco vistas miden lo mismo a 360, 390, 768 y 1440 px. Para que quepan, en el teléfono cada tarjeta del tablero enseña solo su primera etiqueta, y en la computadora Panel enseña seis pedidos en `md` y cuatro en `lg`.
- **El foco quedaba detrás de la cabecera** al retroceder con Mayús+Tab, en todo el sitio (venía de antes).
- **Menú lateral, en claro:** con el foco del teclado, el texto daba 4,34:1 y el anillo 2,99:1. Ahora pasan de 4,5 y de 3.
- **«Mover» una reunión** perdía el foco; ahora va al título del día (venía de antes).
- **La app de ejemplo anuncia lo que cambia** al buscar, filtrar o agregar, y ya no anuncia dos veces la selección de Equipo. «Nueva tarea» quita el filtro «Solo urgentes», porque la tarea nueva quedaba oculta.
- **Al usarla con el teclado,** la app también deja de cambiar de vista sola.
- **Alto contraste:** vuelve la marca del idioma en el menú del teléfono, y la página actual y el tamaño elegido van subrayados.
- **Teléfonos estrechos:** la vista «Móvil» de un Block ya no se corta, y la matriz de Button se desplaza (los dos venían de antes).

Sin prueba propia:

- «Solo urgentes» no se veía pulsado en «Mimi» claro: ahora lleva los colores de lo elegido (`proyecto-1440-sm-light-mimi.png`).
- «Cuándo usarlo» ya no da su nombre a la caja «Cuándo no».
- «Todos los componentes» sube en el menú lateral, después de «Empezar», como en el diseño: antes quedaba fuera de la pantalla.
- La spec describe la cabecera y el Ctrl K nuevos, y las secciones 1 y 2 de este informe, las comprobaciones que les faltaban.

### Sin arreglar, y por qué

- **El tablero vuelve a empezar** al cambiar de vista y regresar: es una demo, y guardar su estado no lo pedía el encargo.
- **A 360 px, los nombres de las pestañas de la app se tocan** («Calendario» y «Equipo»). Ya pasaba en la 0.10.0: Tabs reparte columnas iguales, y es de `packages/ui-core`.
- **Con la letra del navegador al doble, en un teléfono de 360 px la cabecera se sale** y «Abrir menú» queda fuera de la pantalla. No consta que lo cause esta rama, y pide rehacer la cabecera estrecha.
- **Al abrir un componente desde la lista,** el foco vuelve al principio y nada se anuncia, aunque el título cambia.
- **Dropdown Menu** (`packages/ui-core`): el anillo de una opción deshabilitada se ve atenuado.

### Comprobaciones

- `pnpm format:check`, `pnpm build` y `pnpm test`: en 0 (1148, 1494 y 245 pruebas).
- Playwright sobre la compilación final, en Chrome y Android: la portada, las páginas, la cabecera, el teléfono, la navegación y el tamaño de los botones, 337 pasan y 109 se saltan por ser del otro tamaño de pantalla. axe en claro y en oscuro, el sitio en inglés, el alto contraste y todas las páginas: 1020 pasan y 198 se saltan.
- **La CI del primer push (51661571493):** formato, compilación, pruebas y Playwright en Safari, iPhone, Firefox y Android, en verde. Chrome no terminó: llegó al tope de 20 minutos con 844 pruebas en verde y ninguna en rojo. Las mismas pruebas tardaron un 25 % más que en la CI de los ajustes 0.10.1 (16 min 51 s), mientras que las de Android tardaron igual; parece una máquina más lenta. Se aligeró una prueba nueva y va en un segundo push.
- **La CI del segundo push (51665404314):** Chrome, en verde en 19 minutos. En Safari falló la prueba nueva de Mayús+Tab, que en el primer push había pasado: midió un botón tapado unos 28 ms después de la tecla. Lo más probable es que la página aún no se hubiera desplazado (sin confirmar: WebKit no está instalado aquí). La prueba espera ahora hasta medio segundo y sigue fallando si se quita el arreglo. Va en un tercer push.

**Bundle.** JS inicial 308,07 kB (99,41 kB gzip) y CSS global 167,90 kB (25,94 kB gzip): 1 kB más de CSS que en la tarea 5. **En toda la rama:** JS +0,4 kB (+0,17 gzip) y CSS +9,2 kB (+1,2 gzip). No se subió ningún presupuesto.

**Capturas:** `C:\t\capturas\2026-12-24\sitio\tarea-7\`; las de las revisiones, en `revision\` y `accesibilidad\`.

**Archivos:** en `apps/docs/src`, `styles.css`, `app/doc-page/{doc-page-v2.html,when-to-use.ts}`, `app/guide-page/guide-page.ts`, `app/layout/{docs-nav.ts,docs-sidebar.html,docs-sidebar.spec.ts,mobile-nav.html,mobile-nav.ts,nav-pill.ts,site-header-menus.ts}`, `app/pages/docs/blocks/{block-doc,block-frame}.ts`, `app/pages/docs/components/button/examples/button-matrix.example.ts`, `app/pages/home-page.html` y `app/pages/home/live/{demo-calendar.ts,demo-panel.html,demo-panel.ts,demo-project.ts,demo-team.html,demo-team.ts,demo-text.ts,home-demo.html,home-demo.spec.ts}`; en `apps/docs/e2e`, `{forced-colors,home,page-v2}.spec.ts`; y `docs/spec.md`, `docs/spec/plantilla-pagina.md` y `docs/auto/{sitio-mimi-2026-12-24,noche-2026-12-24,decisiones-por-defecto}.md`.

## 8. Antes de fusionar

Lo que el usuario pidió el 24/12/2026, después de leer este informe.

**Plan breve.** Traer la rama de la 0.11.0 con `git merge`; las miniaturas de la lista, en la portada; una prueba que compare las tablas de variables con el tema y, con lo que ella diga, corregir las tablas; «De fábrica» en Tema; registrar lo aceptado y anotar la próxima tanda.

**Portada, «Pantallas completas».** Cada Block lleva su miniatura, la misma de la lista de Blocks, y el hueco es de 16:10, como ella. Se descarga al llegar a la sección, sin que la página salte (268 × 168 px a 1440 y 171 × 107 a 390, antes y después). Para no cargar en la portada los dibujos de los componentes, los de los Blocks tienen su propio archivo, y el SVG lo pinta una sola pieza (`svg[appThumb]`) en los dos sitios.

**Tablas de variables.** Estaban viejas 40 filas, no solo los altos: también la letra y el relleno de Button e Input, las medidas y los colores de Checkbox y Switch, los colores de lo elegido y de lo resaltado, tres sombras y varios radios. `component-defaults.spec.ts` calcula lo que vale cada variable en `sm`, `md` y `lg` con las variables de `theme-base.css` y el código de cada componente. Con las tablas anteriores falla en 36 filas; las otras cuatro se corrigieron al escribirla (el radio del menú, las dos curvas de la píldora y el radio de Image Preview).

- **Encontrado así, sin arreglar (es de `packages/ui-core`):** `--mimi-radius-md` no existe, y las miniaturas de Image Preview salen con las esquinas rectas. La tabla dice lo que pasa hoy y el arreglo va en la 1.0-28.
- **Las tablas de la spec 13** conservan valores de la 0.9.8, como ya avisa su introducción: no se tocaron.

**Tema.** «Neutro» es «De fábrica» («Default» en inglés), con el punto en el violeta de la marca, aunque se elija otro color. **Alerta:** al lado está «Violeta», que es casi el mismo color: los dos puntos se ven iguales.

| Criterio                                        | Estado | Evidencia                                                                                                                          |
| ----------------------------------------------- | ------ | ---------------------------------------------------------------------------------------------------------------------------------- |
| La rama de la 0.11.0, con `git merge`           | Hecho  | Un commit con dos padres                                                                                                           |
| Cuatro miniaturas distintas en la portada       | Hecho  | `home-page.spec.ts`: son las de la lista y ninguna se repite; en Playwright, se ven a 390 y a 1280 px                              |
| La primera carga no crece más de 1 kB           | Hecho  | JS inicial, igual (abajo)                                                                                                          |
| Los valores por defecto, los del tema «Mimi»    | Hecho  | `component-defaults.spec.ts`, 53 pruebas; con las tablas viejas falla                                                              |
| «De fábrica» y «Default», con el punto violeta  | Hecho  | `theme-page.spec.ts` en los dos idiomas; en el navegador, `oklch(0.54 0.239 292)`                                                  |
| Las cuatro diferencias con el diseño, aceptadas | Hecho  | `decisiones-por-defecto.md`                                                                                                        |
| La próxima tanda, anotada                       | Hecho  | 1.0-28 (`ui-core`) y 1.0-29 (la cabecera a 360 px)                                                                                 |
| `pnpm format:check`, `pnpm build` y `pnpm test` | Hecho  | En 0: 1204, 1494 y 245 pruebas                                                                                                     |
| Playwright de lo cambiado, en Chrome y Android  | Hecho  | La portada (26), las listas, Tema, los menús y el alto contraste (222): en verde. Todas las páginas, y axe en inglés: 565 en verde |

**Sobre Playwright.** La primera corrida, de 1112 pruebas con seis procesos, llegó a su tope de 28 minutos con la máquina muy cargada: cinco pruebas de Chrome fallaron por tiempo y quedaron sin correr las páginas en Android. Repetidas con dos y tres procesos, las cinco pasan, y también todos los archivos cortados. Las páginas en Android las corre la CI.

**Bundle, antes y después de esta sección.** JS inicial: 308,07 kB y 99,41 kB gzip, sin cambios. CSS global: de 167,90 a 167,57 kB (de 25,94 a 25,90 gzip). `components.css`: 275,45 kB y 28,93 gzip, sin cambios. Los dibujos de los Blocks llegan aparte, al acercarse a la sección.

**Capturas:** `C:\t\capturas\2026-12-24\cierre\` (`portada-blocks-*` y `tema-*`, a 1440 y 390 px, en claro y oscuro, en español e inglés).

**Archivos nuevos:** en `apps/docs/src/app`, `code/{component-defaults.spec,component-tokens.testing}.ts`, `doc-page/{thumb,block-thumbs}.ts` y `pages/home/block-thumb.ts`. **Modificados:** `code/{component-tokens,component-tokens.en,component-tokens.spec}.ts`, `doc-page/{catalog-grid,catalog-thumbs}.ts`, `pages/home-page.spec.ts`, `pages/home/{home-sections.html,home-sections.ts}`, `pages/docs/catalog/{catalog.pages,catalog.spec}.ts` y `pages/docs/theme/{theme-live,theme-page,theme-page.spec}.ts`; `apps/docs/e2e/home.spec.ts`; y `docs/plan.md`, `docs/plan/version-1.0.md`, `docs/spec.md`, `docs/spec/plantilla-pagina.md` y `docs/auto/{sitio-mimi-2026-12-24,decisiones-por-defecto}.md`.

## Distinto del diseño

Está en cada tarea, con su motivo. Lo que más se nota:

- El vidrio del Ctrl K va al 92 % y su resaltado no se desliza.
- Las tarjetas del tablero se arrastran por su asa.
- Las tarjetas de ejemplo tienen 26 px de radio, no 22.
- La lista de componentes tiene 5 columnas y conserva el menú lateral.
- Las miniaturas son dibujos, no pantallas reales.
- El editor de temas nuevo no se hizo.

## Decisiones para el usuario

Las siete, resueltas por el usuario el 24/12/2026 (sección 8):

1. **«Neutro» en la página de Tema:** pasa a «De fábrica», con el punto violeta.
2. **Ctrl K:** el vidrio al 92 %, aceptado.
3. **Miniaturas de los Blocks:** los dibujos, aceptados.
4. **Lista de componentes:** 5 columnas y menú lateral, aceptadas.
5. **Página de un Block:** sin «Cuándo usarlo», aceptado.
6. **Pestañas a 360 px y anillo de las opciones deshabilitadas:** a la próxima tanda de `ui-core` (1.0-28).
7. **Tope de la CI en Chrome:** 30 minutos, en la rama de la 0.11.0.

## Pendiente del usuario (NO COMPROBADO)

- Un lector de pantalla real (NVDA, VoiceOver), un teléfono real y el alto contraste de Windows.
