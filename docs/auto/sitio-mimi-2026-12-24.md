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

**Bundle.** JS inicial 307,97 kB (99,22 kB gzip); CSS global 163,49 kB (25,27 kB gzip). El CSS sube 4,8 kB (0,5 kB gzip) por las clases del buscador y de los botones.

**Distinto del diseño, y por qué**

- El vidrio del Ctrl K va al 92 % y no al 84 %: en claro, con la página oscurecida detrás, los títulos de los grupos no llegaban al contraste de 4,5:1.
- El resaltado del Ctrl K cambia de fila sin deslizarse. La píldora que se desliza va dentro de Command, que esta noche no se tocaba; llega con su diseño nuevo.

**Capturas:** `C:\t\capturas\2026-12-24\sitio\tarea-1\`.

**Archivos:** `apps/docs/src/app/layout/{icon-button,site-header-menus,site-search,site-search-trigger}.ts`, `apps/docs/e2e/site-header.spec.ts`.

## 2. Portada

**Plan breve.** Marco de 660 px que las cinco vistas llenan; el tablero, con Sortable List; la tabla de Equipo, con Data Table y la paginación flotando; las secciones, sin la luz; todo en español y en inglés.

**Criterios**

- Marco de 660 px: las cinco vistas miden 660 px a 1440 px de ancho (prueba nueva en `home.spec.ts`). En el teléfono (390 px) miden 960 px, y Panel 964. Sin desborde horizontal.
- Nada salta al llegar la app: el hueco mide como ella (prueba que ya existía, con el alto nuevo).
- Tablero: se arrastra con el puntero y con el teclado, y cambian las cuentas de las columnas y el resumen, en `/` y en `/en` (dos pruebas nuevas de Playwright y una unitaria). Al usarlo, la app deja de cambiar de vista sola. Las tarjetas que oculta «Solo urgentes» no se pierden al mover otra.
- Tabla de Equipo: Data Table con marco, selección y paginación flotante; ahora son 12 personas, 8 por página.
- Solo componentes de Mimi: el pie nombra también Data Table y Sortable List (la prueba comprueba que estén todos).
- Las tarjetas de las secciones no llevan la luz; las de la app de ejemplo, sí (prueba nueva).
- axe, en claro y en oscuro, con las cinco vistas, a 390 y a 1280 px: sin violaciones. Encontró el número de la pestaña elegida por debajo de 4,5:1, ya corregido.
- Playwright (`home`, Chrome): 23 pasan.

**Bundle.** JS inicial 307,97 kB (99,23 kB gzip); CSS global 163,60 kB (25,28 kB gzip). Sin cambio apreciable: la app de ejemplo se carga aparte.

**Distinto del diseño, y por qué**

- La barra que marca el cambio de vista no se ve en «Mimi», como en el diseño; sigue contando el tiempo.
- La tarjeta del tablero se arrastra por su asa, no por toda la tarjeta: así funciona Sortable List.
- El botón «Pruébalo sin instalar» y los enlaces de «Aprende» siguen como estaban («Pronto»): esas páginas no existen.
- Los temas de la sección «Temas» siguen siendo los que existen, no los seis del diseño.

**Capturas:** `C:\t\capturas\2026-12-24\sitio\tarea-2\`.

**Archivos:** `apps/docs/src/app/pages/home-page.html`, `apps/docs/src/app/pages/home/{home-sections.html,home-sections.ts,practices-cards.ts}`, `apps/docs/src/app/pages/home/live/{demo-panel.html,demo-panel.ts,demo-project.ts,demo-team.html,demo-team.ts,demo-text.ts,home-demo.html,home-demo.ts,home-demo.spec.ts}`, `apps/docs/src/components.css`, `apps/docs/e2e/home.spec.ts`, `docs/spec.md`.
