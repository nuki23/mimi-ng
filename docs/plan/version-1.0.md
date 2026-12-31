# Plan: hasta la versión 1.0.0

[← Índice del plan](../plan.md)

Escrito el 23/11/2026 a partir del inventario de la puerta de la 0.8.0 (`docs/auto/0.8.0-puerta-2026-11-23.md`, sección 4) y de lo que **decidió el usuario ese día**:

- **El Grupo 5 y Mimi Effects pasan a después de la 1.0.0** (versiones menores de la 1.x: agregar un componente después de la 1.0 es compatible). La 1.0 son los 45 componentes y los 9 Blocks de la 0.8.0, estables, documentados y probados. (Cambiado el 07/12/2026, D9, abajo: el Grupo 5 puede entrar en cualquier 0.9.x; Mimi Effects sigue después de la 1.0.0.)
- **0.9.0:** CI en GitHub Actions (build, test, format:check y Playwright en Chromium, Firefox y WebKit en cada PR), pruebas automáticas de accesibilidad con axe (M.15), revisión completa de la API y de los nombres inconsistentes (**las últimas rupturas**), `density`/`size` de Data Table, las páginas Personalización, Iconos y Migrar desde PrimeNG / NG-ZORRO, y la declaración de accesibilidad.
- **0.9.x:** los arreglos de la M.20 manual del usuario.
- **0.9.9:** la revisión final del usuario. (Cambiado el 02/12/2026, D2, abajo: la 0.9.9 es una 0.9.x más y la revisión final va antes de la 1.0.)
- **1.0.0:** el lanzamiento (desde el 02/12/2026, D2: en la fecha que decida el usuario); entra en vigor la política de compatibilidad (spec 12: desde la 1.0.0, lo que se quite se marca obsoleto y vive al menos una versión menor).

**Decidido por el usuario el 02/12/2026** (después de publicar la 0.9.0):

- **D1, borde de los campos:** `--mimi-input` se oscurece (opción 1 de la limitación I3 de la puerta de la 0.9.0). Es la tarea 1.0-15 de la 0.9.x (abajo).
- **D2, versiones:** **la 1.0 se aplaza; la fecha la decide el usuario.** Después de la 0.9.9 siguen la 0.9.10, la 0.9.11, etc., con mejoras, arreglos y componentes nuevos; la 0.9.9 ya no es la candidata a 1.0. La 0.9.0 fue la última con rupturas libres, como dice su CHANGELOG. **Hasta la 1.0, ninguna versión trae rupturas sin la aprobación del usuario. Si un arreglo o una mejora necesita una, el agente se detiene y pregunta** (decidido por el usuario el 24/12/2026; hasta entonces decía «ninguna 0.9.x»). La que se apruebe se marca **RUPTURA** y va al CHANGELOG con cómo actualizar.
- **D3, landing:** rediseño de la página de inicio del sitio, proyecto nuevo de la 0.9.x, sin empezar (tarea 1.0-16, abajo). Primero el usuario aprueba un diseño hecho con el sistema de diseño «Mimi»; después se programa. No toca los componentes: sigue vigente que no hay rediseño de los componentes (decidido el 14/11/2026).

**Decidido por el usuario el 02/12/2026** (limpieza de los documentos, rama `auto/limpieza-docs-2026-12-02`):

- **D4, tareas quitadas:** M.7 (íconos de Lucide en un chunk del sitio), M.10 (script `check-plan`), 0.1.1-3 (`pnpm publish` da 404: se publica con npm), 5.3 (comando `mimi` propio: se usan `ng add` y `ng g mimi`) y 5.4 (`mimi update` con mezcla automática: pasa a la idea del plugin, `/mimi:update`, en [`ideas-ia.md`](ideas-ia.md)). Sus IDs no se reutilizan; el texto, en `docs/historial/mantenimiento.md` (M.7, M.10 y 0.1.1-3) y `docs/historial/plataforma.md` (5.3 y 5.4).
- **D5, M.22** (hash de `blocks.css`) se queda como tarea de la 0.9.x.
- **D6, M.5 dentro de la M.20:** la pasada con NVDA por los overlays es parte de la comprobación manual del usuario.
- **D7, Theme Studio fuera de mimi-ng:** el usuario lo hará como proyecto aparte; se quita `docs/futuro/theme-studio.md`. La página «Tema» sencilla del sitio (5.2) se queda.
- **D8, `docs/design/` fuera:** los diseños viejos de Claude Design (referencia histórica desde el 14/11/2026) se quitan del repo. Los diseños nuevos se harán con el sistema de diseño «Mimi», y solo entra al repo cada diseño aprobado, en una carpeta nueva, cuando toque (por ejemplo, el de la 1.0-16).

**Decidido por el usuario el 07/12/2026** (rama `auto/permisos-gh-2026-12-07`, tercera parte):

- **D9, componentes nuevos en la 0.9.x:** el Grupo 5 ([`grupo-5.md`](grupo-5.md)) puede entrar en cualquier 0.9.x, sin orden fijo y sin rupturas (coherente con D2: agregar un componente no rompe nada). Reemplaza, para el Grupo 5, lo decidido el 23/11/2026 («después de la 1.0.0»). Mimi Effects sigue después de la 1.0.0.
- **D10, tareas quitadas:** la **5.1** (schematic `theme`: la cubren los temas descargables del sitio, 1.0-21, la idea `/mimi:theme` y el proyecto aparte mimi-studio, D7) y la **E.3** (Theme Toggler y Terminal en el sitio: la página de inicio nueva, 1.0-16, tiene su propio diseño). Sus IDs no se reutilizan; el texto, en `docs/historial/plataforma.md` (5.1) y `docs/historial/mimi-effects.md` (E.3), como con D4.
- **D11, buscador y navegación del header en la 0.9.x:** el buscador Ctrl K (**5.8**) y la navegación del header (**5.10**) se adelantan a la 0.9.x y se hacen dentro de la **1.0-16**, con el diseño nuevo: header con Docs, Componentes y Blocks, buscador, menú de temas con el tamaño sm/md/lg dentro, y selector de idioma. La 5.10 ya no depende de una página «Temas».
- **D12, inglés en la 0.9.x:** la **5.6** (documentación en inglés) y la **5.9** (selector de idioma) se adelantan a la 0.9.x, en dos pasos: (1) la plantilla nueva de páginas (1.0-20) deja la estructura de dos idiomas lista (los textos fuera del código de las páginas, rutas con prefijo `/en`), todavía solo en español; (2) después de aplicar la plantilla a todas las páginas, una tanda propia (1.0-22) traduce al inglés, publica `/en/llms.txt` y `/en/llms-full.txt` y activa English en el selector. Motivo: que las IA lean Mimi en inglés (el ahorro de tokens **no está medido**: lo mide la 1.0-22) y llegar a más gente. El usuario puede pedir que `llms.txt` en inglés salga antes que el sitio visible.
- **D13, variables de movimiento para temas:** se agregan a los componentes variables nuevas y opcionales, con un valor neutro por defecto (Mimi se ve igual que hoy), para que un tema descargable pueda tener los efectos de Vuesax (el tema «Nube» de la 1.0-21). Detalle en la 1.0-23. Es una adición, no una ruptura.

**Decidido por el usuario el 14/12/2026** (rama `auto/componentes-a-2026-12-14`):

- **D14, componentes nuevos de la 0.9.4:** entran en la 0.9.x **Radio Group, Button Group, Scroll Area y Empty** (nuevas: G5.9 a G5.12), **Time Picker (G5.2) y Rating (G5.8)** y una guía **«Formularios»** (G5.13), en la **tanda A** (formularios). En la **tanda B**, después: Sidebar (G5.1), Timeline (G5.5) e Image Preview (G5.4). **Al terminar las dos tandas se publica la 0.9.4.** Se **quitan** la G5.7 Hover Card (solo se abre con el puntero: no sirve en el teléfono ni con el teclado; Popover y Tooltip lo cubren) y la G5.3 Carousel (hay librerías; se reconsidera después de la 1.0); la **G5.6 Resizable pasa a después de la 1.0**. Para estas dos tandas, sin diseño aprobado (cambia D8 para ellas): cada componente parte del código existente (tokens, estados y componentes parecidos). Detalle en [`grupo-5.md`](grupo-5.md).

## Versiones y tandas

| Versión         | Qué cierra                                                                                                                                                                                                              | Tandas del agente | Del usuario                                      |
| --------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------- | ------------------------------------------------ |
| 0.9.0           | CI, axe, la API congelada (últimas rupturas), páginas, declaración                                                                                                                                                      | 4 (**publicada**) | la M.20 por bloques, en paralelo; la publicación |
| 0.9.x           | Arreglos de la M.20, mejoras, componentes nuevos (el Grupo 5, D9), el sitio nuevo (1.0-16 con 5.8 y 5.10, D11; 1.0-17 a 1.0-21, 1.0-23), el inglés (5.6 y 5.9 en la 1.0-22, D12) y lo menor que quede, **sin rupturas** | 1 por publicación | la M.20; los diseños; qué entra en cada una      |
| 0.9.9, 0.9.10…  | Siguen como cualquier 0.9.x (D2): la 0.9.9 ya no es la candidata a 1.0                                                                                                                                                  | 1 por publicación | qué entra en cada una                            |
| Antes de la 1.0 | Revisión final del usuario (decisiones por defecto incluidas)                                                                                                                                                           | 1 (sus arreglos)  | la revisión y la fecha de la 1.0                 |
| 1.0.0           | Lanzamiento, en la fecha que decida el usuario                                                                                                                                                                          | 1                 | la fecha y la publicación                        |
| Tras 1.0.0      | Mimi Effects, plataforma (5.15 y 5.18) y las ideas con IA                                                                                                                                                               | —                 | qué pedir primero                                |

**Regla de la 0.9.0:** es la última versión con rupturas libres. Todo lo que cambie una API publicada va en la tanda 2 (1.0-6 a 1.0-8), con su «Cómo actualizar» en el CHANGELOG.

**Regla desde la 0.9.0 hasta la 1.0** (D2, decidido por el usuario el 24/12/2026; reemplaza la del 02/12/2026, que solo hablaba de las 0.9.x): **ninguna versión trae rupturas sin la aprobación del usuario.** Si un arreglo o una mejora necesita una, el agente se detiene y pregunta.

## 0.9.0 (publicada)

**Puerta 1.0-P9 cerrada el 02/12/2026** (rama `auto/release-0.9.0-2026-12-02`, informe `docs/auto/release-0.9.0-2026-12-02.md`). El texto completo de las tandas 1 a 4 está en [`docs/historial/plan-0.9.0.md`](../historial/plan-0.9.0.md). Hechas: M.17, M.12, M.18, 1.0-5, M.15 (tanda 1); 1.0-6, 1.0-7, 1.0-8, M.24, M.16, M.21, M.8, M.1, M.3, M.6, M.14 (tanda 2); 1.0-9, 1.0-10, 5.5, 5.13 y los README (tanda 3); 1.0-P9, con la actualización transaccional de la CLI (tanda 4). Lo que quedó sin terminar pasó a la 0.9.x (abajo): la 1.0-11 y DP.6 y DP.P. **Publicada por el usuario el 02/12/2026** (`2026-12-03T01:41Z` en npm, `latest`; etiqueta `v0.9.0` sobre `be7890d`); registro en [`docs/historial/plan-0.9.0.md`](../historial/plan-0.9.0.md), «Publicación de la 0.9.0 (registro)».

## 0.9.x: arreglos de la M.20, mejoras y componentes nuevos

**Lo siguiente** (al día el 07/12/2026): la M.20 del usuario con [`docs/plan/m20-lista.md`](m20-lista.md) (y sus arreglos, la 1.0-12); la **5.12** (en la próxima rama, decidido por el usuario el 07/12/2026); el diseño del lienzo «Mimi · Landing nueva», **aprobado por el usuario el 08/12/2026** ([`docs/diseno/sitio-nuevo.md`](../diseno/sitio-nuevo.md)), que desbloquea la 1.0-16 y la 1.0-20 (con DP.P como su puerta), y detrás la 1.0-17, la 1.0-18, la 1.0-21, la 1.0-22 y la 1.0-23; la M.33 y la M.34. La 5.14 se decide al llegar a la 1.0-18 (trae `@angular/ssr`, dependencia nueva). Sin rupturas (D2).

**Hechas en la 0.9.x (sin publicar):** la 1.0-15 (D1) y la M.22 (07/12/2026); de los menores de accesibilidad de la puerta de la 0.9.0 (`docs/auto/release-0.9.0-2026-12-02.md`), sin casilla propia: **M2** (las regiones con scroll se enfocan solo si desbordan), **M3** (cada «Copiar código» se describe con el encabezado de su sección) y **M5** (los títulos del menú dejan de ser encabezados), hechas el 07/12/2026; **M4** a medias (los h1, las cabeceras de tabla y las piezas comunes del código en `rem`; el texto de las páginas, `text-[13px]`, va en la 1.0-20, decidido por el usuario el 07/12/2026). Informe: `docs/auto/permisos-gh-2026-12-07.md`.

- [~] **1.0-11** (a falta de comprobación del usuario, 02/12/2026; publicada en la 0.9.0 como «parcial», decidido por el usuario: `/docs/accessibility`, enlazada desde Fundamentos e Introducción) Declaración de accesibilidad.
  - Depende de: M.15 (hecha) y la M.20 (la lista, por prioridad: `docs/plan/m20-lista.md`).
  - Objetivo WCAG 2.2 AA; qué se prueba solo (axe en la CI, las pruebas de teclado y ARIA de cada componente, Playwright en tres motores) y qué a mano (NVDA, VoiceOver, teléfonos reales: la M.20), componente por componente, con lo que falta dicho sin rodeos.
  - Se completa con los resultados de la M.20: deja de decir «parcial» y suma lo comprobado a «Cómo se comprueba».
- [x] **DP.6** (**absorbida el 07/12/2026** por la 1.0-20, decidido por el usuario: no se hace aparte; la vitrina de la portada la reemplaza la 1.0-16 y las páginas de los Blocks se hacen dentro de la 1.0-20) y [x] **DP.P** (**desde el 07/12/2026, la puerta de la 1.0-20**; **recorrida el 09/12/2026** con el subagente revisor en la rama `auto/diseno-3b-2026-12-08`: cumple, con 2 hallazgos menores de documentos y 3 sugerencias; informe en `docs/auto/diseno-3b-2026-12-08.md`, «Tercera pasada»). Datos al día el 07/12/2026 (el texto copiado de abajo es del 12/11/2026): hoy son **45 componentes y 9 Blocks** (registro de la CLI, `packages/cli/src/registry.json`), no 38 y 7.
- Texto anterior (plantilla de páginas: Blocks, portada y la puerta): pasaron de la 0.9.0 a la 0.9.x al cerrar su puerta (son del sitio, no del paquete). El plan de páginas (DP.0 a DP.5, hechas) pasó entero al historial el 02/12/2026 (`docs/historial/docs-paginas/`: `plan.md`, `auditoria.md`, `ejemplos.md` y `parte-c.md`); su detalle para estas dos, copiado aquí sin cambiar:
  - **DP.6** Tanda 6, Blocks (`block-doc.ts`) y vitrina de la portada · M · Depende de: DP.0. De la tabla de tandas: «`block-doc.ts` (7 Blocks), portada · Blocks: Instalación con el texto fijo de la CLI en el desplegable y el código en `app-more`. Portada: la vitrina (ver la auditoría).» De la Parte C: «**Los Blocks no se migran a `app-doc-page`:** ya tienen la suya (`block-doc.ts`), que se ajusta en DP.6 a los mismos nombres de sección y desplegables. La prueba de C.2 cubre solo las páginas de componentes.»
    - De la auditoría, «Blocks (7 páginas)»: todas usan `blocks/block-doc.ts`, el único sitio con estructura común: (1) etiqueta «Block», h1 y descripción; (2) Vista previa (iframe con estados); (3) Instalación; (4) Uso, con Accesibilidad como h3; (5) Componentes que usa; (6) Código, archivo por archivo; (7) API (Entrada / Salida). Problemas:
      - **Instalación** repite en las 7 unas 250 palabras de texto fijo de la CLI: `aliases.pages`, `--name`, «la CLI no toca tus rutas» y la nota «¿La instalaste con la 0.4.0?». Además lleva un párrafo de landmarks que solo afecta a settings-01. Va al desplegable «Qué instala».
      - **Código** vuelca los archivos enteros sin plegar (settings-01: 398 + 424 líneas). Va en `app-more`, con el `.ts` y el `.html` cerrados.
      - **Orden distinto del de los componentes:** la Vista previa va antes de Instalación, que coincide con la demo principal de la plantilla, y la Accesibilidad va dentro de Uso. La plantilla la saca a su h2.
    - De la auditoría, «Vitrina de la portada» (`apps/docs/src/app/pages/home-page.html` y `home/`):
      - **Qué muestra:** una tarjeta de preferencias: Reactive Forms con Card, FormField, Input, Button, Switch y Checkbox; «Equipo»: Avatar, Badge y Button; «Avisos», desde hoy: Toast en sm, md y lg.
      - **Qué falta:** Muestra 9 de los 38 componentes: no hay capas flotantes, ni Select, ni fechas, ni tablas. El botón «Componentes» lleva a Button porque no hay un índice de componentes.
      - **Inconsistencias:** Usa Reactive Forms, mientras que los Blocks usan Signal Forms. La tarjeta «Formularios listos» habla de `FormControl`. El enlace a Blocks enumera «inicio de sesión, registro, verificación, ajustes y precios» y omite table-01.
      - **Propuesta (DP.6):** una vitrina con un Select, un Date Picker y un Dialog abierto desde un botón; Signal Forms; el enlace a Blocks completo; una página índice de componentes, como destino de «Componentes».
    - Nota (02/12/2026): la portada se rediseña en la 1.0-16 (D3); la parte «vitrina de la portada» de DP.6 se revisa con ese diseño cuando esté aprobado.
  - **DP.P** Puerta · Depende de (desde el 07/12/2026): la 1.0-20, sus dos PR. Recorre lo mismo sobre la plantilla nueva: la prueba de estructura sin excepciones en las páginas de componentes, de Blocks y de guías, Playwright de los 45 componentes y los 9 Blocks en claro y oscuro, y los presupuestos de bundle sin subir. Texto anterior: «Depende de: DP.1 a DP.6». De la tabla de tandas: «todas · La prueba de estructura sin excepciones, Playwright de las 38 páginas y los 7 Blocks, y los presupuestos de bundle sin subir.» Al final de cada tanda (y en la puerta): «Playwright en claro y oscuro (que cada ejemplo corra, que el orden de las secciones sea el de la plantilla y que no haya errores de consola) y la prueba de estructura (DP.0).»
- [ ] **1.0-12** Arreglos de la M.20.
  - Depende de: M.20 (o el bloque que el usuario haya hecho), 1.0-P9.
  - Cada hallazgo del usuario es una subtarea (1.0-12a, 1.0-12b…) con una prueba que falla antes, si se puede automatizar. Sin rupturas (D2, 02/12/2026): si un arreglo necesitara una, el agente para y le pregunta al usuario.
  - Una 0.9.x por tanda de hallazgos (0.9.1, 0.9.2…), con su CHANGELOG.
- [x] **1.0-15** Borde de los campos: oscurecer `--mimi-input` (D1, decidido por el usuario el 02/12/2026: opción 1 de la limitación I3 de la puerta de la 0.9.0, `docs/auto/release-0.9.0-2026-12-02.md`). **Hecha el 07/12/2026** (rama `auto/permisos-gh-2026-12-07`; valores aprobados por el usuario ese día): `oklch(0.65 0.014 292)` en claro (3,10:1) y blanco al 35 % en oscuro (3,22:1); prueba en `theme/contrast.spec.ts`; capturas en `C:\t\capturas\2026-12-07\d1-aplicado\`. El preset `MIMI_THEME_NEUTRAL` también lo recibe (decidido por el usuario el 07/12/2026): `oklch(0.65 0 0)` en claro (3,23:1) y blanco al 35 % en oscuro (3,14:1), con su prueba.
  - Objetivo: que el borde de los campos cumpla WCAG 1.4.11 (hoy, unos 1,4:1).
  - Criterios de hecho:
    - El borde en reposo (`--mimi-input`), ≥ 3:1 frente a `--mimi-background`, en claro y en oscuro.
    - El hover (`--mimi-input-hover`), también ≥ 3:1 y distinguible del reposo.
    - El mismo tono 292 de los grises malva.
    - Una prueba que calcule los contrastes (que falle antes del cambio).
    - Capturas en claro y oscuro, fuera del repo (A10), para que el usuario apruebe el aspecto antes de cerrar la tarea.
    - Al terminar, se quita la limitación de la declaración de accesibilidad (`/docs/accessibility`), y la entrada va al CHANGELOG como cambio visual (no es una ruptura de API).
- [x] **1.0-16** Rediseño de la página de inicio del sitio (D3, decidido por el usuario el 02/12/2026).
  - Estado (08/12/2026): rama `auto/diseno-3a-2026-12-08`, modo autónomo. Hecha la **base del sitio nuevo**: la cabecera (D11: navegación, idioma, menú «Tema» con el tamaño, modo, GitHub; en el teléfono, Tema, modo y menú de 44 px), el **oscuro** y el **tamaño `sm`** por defecto, solo en el sitio. Falta la página de inicio (`Main.dc.html`) y los otros cuatro temas del menú (1.0-21). **D-1 (decidido por el usuario el 08/12/2026, opción a):** el sitio abre en **oscuro** aunque el sistema esté en claro (si no hay una elección guardada). Segunda pasada (08/12/2026): el menú «Tema» como el diseño (franjas, descripción, tamaño en control segmentado, «Crea el tuyo»). Informe: `docs/auto/diseno-3a-2026-12-08.md`. **Estado (08/12/2026): diseño aprobado por el usuario el 08/12/2026** (la puerta de diseño D3 de la 1.0-16, 1.0-17, 1.0-18, 1.0-20, 1.0-21 y 1.0-22): [`docs/diseno/sitio-nuevo.md`](../diseno/sitio-nuevo.md). Antes (07/12/2026): diseño hecho en el lienzo, pendiente de aprobación.
  - Estado (18/12/2026): rama `auto/grupo-4a-2026-12-18`, modo autónomo: la página de inicio, con el diseño ampliado y aprobado por el usuario el 14/12/2026 (secciones «Aprende» y «Con IA, o sin ella»). **Hecha el 18/12/2026.** Lo que sigue en «Pronto» llega con su tarea: los otros cuatro temas (1.0-21), la guía de buenas prácticas (1.0-17), Aprende y Prueba (tanda 4c) y lo de IA (grupo «Mimi para IA»). Pendiente de comprobación manual: lector de pantalla y teléfono real. Informe: `docs/auto/grupo-4a-2026-12-18.md`.
  - Criterios de hecho (pedidos por el usuario el 18/12/2026): todas las secciones del diseño en `/` y `/en`, con componentes reales de Mimi; lo que no se ve al cargar, en diferido; el título aparece antes que el 18/12/2026 con la red lenta (media de 5); el JS inicial no crece más de 1 kB y el CSS global queda lejos del aviso; un solo `h1` y los encabezados en orden, foco visible, movimiento reducido y contraste en claro y en oscuro; pruebas unitarias y e2e a 390 y 1280 px (secciones, enlaces, consola y axe) y capturas.
  - Primero, un diseño hecho con el sistema de diseño «Mimi», que aprueba el usuario; después se programa (no antes). Al aprobarlo, entra al repo en una carpeta nueva (D8).
  - Diseño: [`docs/diseno/sitio-nuevo.md`](../diseno/sitio-nuevo.md), aprobado por el usuario el 08/12/2026 (puerta de diseño D3; las vistas del lienzo «Mimi · Landing nueva» quedan fuera del repo).
  - Alcance del diseño:
    - **Hero** con una app de ejemplo hecha con componentes de Mimi que cambia entre 5 vistas (Panel, Proyecto, Calendario, Equipo y Ajustes), con pestañas y un botón de pausa (WCAG 2.2.2: lo que se mueve solo se puede parar).
    - **Secciones:** Así de simple, Cómo funciona, Temas, Accesibilidad, Buenas prácticas (la 1.0-17), Para desarrolladores, Blocks y el cierre.
    - **Pie** con Para IA (la 1.0-18) y Versiones.
    - **Header** (D11): Docs, Componentes y Blocks; el buscador Ctrl K (**5.8**); el menú «Tema» con el tamaño sm/md/lg dentro (los temas, 1.0-21); y el selector de idioma (**5.9**, con English desactivado hasta la 1.0-22). La navegación del header es la **5.10**.
    - **Modo oscuro por defecto**; **tamaño sm por defecto**, con un selector sm/md/lg que cambia todo el sitio; versión para el teléfono.
  - Solo el sitio: no toca los componentes (sigue vigente que no hay rediseño de los componentes, 14/11/2026). Las decisiones de sitio de arriba (oscuro y sm por defecto) no cambian los valores por defecto de los componentes.
  - Depende de: el diseño aprobado por el usuario. Absorbe la parte «vitrina de la portada» de DP.6 (07/12/2026).
- [ ] **1.0-17** Guía de buenas prácticas (anotada a pedido del usuario el 07/12/2026). Una guía del sitio (plantilla de guías, `app-guide-page`) con lo que conviene hacer al armar pantallas con Mimi, en escritorio y en el teléfono. Sin API nueva: solo documentación.
  - **Escritorio:** una sola ventana modal a la vez (nunca una modal sobre otra); un botón principal por vista; una escala de espacios consistente; la alineación del texto; los tamaños de texto; y los estados vacío, carga y error.
  - **Teléfono:** zonas táctiles de 44 px como mínimo; Sheet desde abajo en vez de Dialog; campos con texto de 16 px para que iOS no haga zoom; nada que dependa solo del hover; la acción principal al alcance del pulgar; y tablas que se convierten en tarjetas.
  - Cada punto con un ejemplo correcto y su motivo, y con lo que Mimi ya hace solo (por ejemplo, el Sheet de los paneles en el teléfono, las áreas táctiles de `md` o el `stack` de Table).
  - La usan los comandos de IA cuando lleguen (`ideas-ia.md`, «Después de la versión estable»).
  - **Diseño (aprobado por el usuario el 08/12/2026):** [`docs/diseno/sitio-nuevo.md`](../diseno/sitio-nuevo.md), «Buenas prácticas» (las vistas del lienzo quedan fuera del repo). **30 reglas en 7 grupos:** Jerarquía y orden, Texto, Formularios, Ventanas y avisos, Estados y respuesta, Color y accesibilidad, y En el teléfono (lo de escritorio y teléfono de arriba se reparte entre ellos). Cada regla con un ejemplo **«Haz»** y otro **«Evita»**, hechos con componentes de Mimi (ejemplos del sitio, con el límite de 80 líneas de `CLAUDE.md`, regla 11). Al final, una **lista para revisar antes de publicar** (la base del futuro `/mimi:review`). Una sección en la página de inicio (1.0-16) que lleva a la guía.
  - Con la plantilla de guías nueva (1.0-20) si ya está; si no, con `app-guide-page`.
  - Depende de: — (el diseño aprobado, para la forma de los «Haz» y «Evita»).
- [x] **1.0-18** `llms.txt` en el sitio (anotada a pedido del usuario el 07/12/2026; era el punto (b) de [`ideas-ia.md`](ideas-ia.md)).
  - Diseño: [`docs/diseno/sitio-nuevo.md`](../diseno/sitio-nuevo.md), «Para IA», aprobado por el usuario el 08/12/2026 (puerta de diseño D3).
  - `/llms.txt` (el índice) y `/llms-full.txt` (el texto de todas las páginas), generados al compilar desde las configuraciones de las páginas (`DocPage`) y las guías.
  - Un `.md` por página, enlazado desde su HTML con `<link rel="alternate" type="text/markdown">` y `<link rel="describedby">`.
  - Un botón «Copiar como Markdown» en cada página de componente (en el encabezado de la plantilla nueva, 1.0-20).
  - Sin dependencia nueva sin preguntar (spec 2). Los presupuestos del sitio no se suben sin el usuario (spec 10).
  - **Criterios de hecho** (sin hacer; antes decía por error «Completada el 07/12/2026», corregido el 08/12/2026):
    - `/llms.txt` (el índice, con un enlace y una línea por página), `/llms-full.txt` (todas las páginas) y un `.md` por página estarán **generados al compilar** desde las configuraciones de las páginas (`DocPage`, las guías y los Blocks), no escritos a mano;
    - cada página enlazará su `.md` con `<link rel="alternate" type="text/markdown" href="….md">` y `<link rel="describedby" href="….md">`;
    - «Copiar como Markdown» copiará ese mismo texto (hoy copia un resumen, desde la primera parte de la 1.0-20);
    - una prueba comprobará que cada página del menú tiene su `.md` y su línea en `/llms.txt`.
  - **D-6 (decidido por el usuario el 08/12/2026, opción a):** se generan con un **script de Node con un cargador propio** que usa `typescript` (ya instalado) para leer las configuraciones de las páginas; **sin dependencias nuevas** y sin `@angular/ssr`. Los Blocks pasan a configuración en la segunda parte de la 1.0-20 (3B), para que el script los lea igual que `DocPage`. No se hizo en la tanda `diseno-3a` (08/12/2026).
  - **Relación con la 5.14 (prerender):** la 1.0-18 **no depende** de la 5.14: los `.txt` y los `.md` son archivos estáticos que escribe el build. Lo único que cambia es dónde están los `<link>`: sin prerender, los pone Angular al abrir cada página (los ven los navegadores y los agentes que ejecutan JavaScript, no un lector que solo baja el HTML); con la 5.14, van en el HTML de cada página. La 5.14 se decide al llegar a esta tarea (decidido por el usuario el 07/12/2026: trae `@angular/ssr`, dependencia nueva).
  - El inglés (`/en/llms.txt`, `/en/llms-full.txt`) es de la 1.0-22 (D12).
  - **Hecha el 14/12/2026** (rama `auto/ingles-2026-12-14`, modo autónomo; informe `docs/auto/ingles-2026-12-14.md`, «2. `llms.txt`»): `apps/docs/scripts/llms.mjs` dentro de `pnpm build:docs`; el `.md` es la página entera y «Copiar como Markdown» copia el mismo texto; los dos `<link>` los pone `PageHead`. **Sin la 5.14** (pedido del usuario el 14/12/2026): los `<link>` los pone Angular al abrir cada página; **la 5.14 la decide el usuario después**. La página «Para IA» del menú (`/docs/ai/llms-txt`, «Pronto») no estaba en los criterios y sigue «Pronto».
  - Depende de: — (mejor después de la 1.0-20, para generar desde la estructura de textos nueva; los Blocks, de su segunda parte, por D-6).
- [ ] **1.0-19** Avisos en modo desarrollo (anotada a pedido del usuario el 07/12/2026; tarea posterior a la 1.0-17). Avisos en la consola, solo con `isDevMode()`, cuando el uso va contra la guía; por ejemplo, abrir una modal sobre otra. Sin cambiar el comportamiento ni la API, y sin código en producción (se comprueba con el bundle).
  - Depende de: 1.0-17.
- [x] **1.0-20** (hecha el 09/12/2026, con su puerta DP.P) Plantilla nueva de las páginas de componente, de Block y de guía (pedida por el usuario el 07/12/2026; referencia de forma: HeroUI). Absorbe DP.6; su puerta es **DP.P**.
  - v0.9.x · L · Depende de: el diseño aprobado · Bloquea: 1.0-22, DP.P
  - Estado (08/12/2026): **primera parte hecha** en la rama `auto/diseno-3a-2026-12-08` (modo autónomo): Button, login-01, Instalación e Introducción, con el menú lateral nuevo, el índice con niveles y «Recursos», «Copiar como Markdown» (un resumen), las flechas, los ejemplos con el código plegado, la estructura de dos idiomas y el texto en `rem`. Lo que falta y en qué se aparta del diseño: `docs/auto/diseno-3a-2026-12-08.md`.
  - Estado (08/12/2026, rama `auto/diseno-3b-2026-12-08`, modo autónomo): **segunda parte hecha**. Informe: `docs/auto/diseno-3b-2026-12-08.md`.
    - «Textos» en API.
    - La pieza de controles de «Uso» (D-3) en 35 páginas.
    - Los 9 Blocks como configuración (`BlockPage`), con su nombre en la pestaña y en el Markdown.
    - Las 44 páginas de componentes y las 9 guías que quedaban con la plantilla nueva. Las guías con partes en vivo (Tamaños, Estados, Tema) usan el bloque `live`.
    - El desplegable del teléfono con «Filtrar…».
    - Se quitó la plantilla anterior: ya no hay interruptor `layout`, la plantilla del sitio es la única.
    - La spec (`docs/spec/plantilla-pagina.md`, «Plantilla del sitio») y la regla 11 de `CLAUDE.md`, al día.
    - **Quedó fuera, por decisión del usuario (09/12/2026, decisión 2 (a)):** los controles de Toolbar y Context Menu, cuya demo de «Uso» pasaría de 60 líneas. **Pendiente del usuario:** la revisión de las capturas contra el lienzo.
  - Estado (09/12/2026, tercera pasada de `diseno-3b`): «Auto» en el tamaño, «Desactivado» en Number Input y Password, y la puerta **DP.P** recorrida con el revisor (cumple). **Hecha.**
  - Diseño: [`docs/diseno/sitio-nuevo.md`](../diseno/sitio-nuevo.md), aprobado por el usuario el 08/12/2026 (puerta de diseño D3; las vistas del lienzo «Mimi · Landing nueva» quedan fuera del repo).
  - **Página de componente:** título, una línea de descripción, «Copiar como Markdown» (1.0-18) y flechas anterior/siguiente; «Uso» con un playground y el código plegado («Ver código»); una sección por tipo de ejemplo, según el componente (Variantes, Colores, Tamaños, Con icono, Solo icono, Cargando, Deshabilitado, Ancho completo, Como enlace…); Personalización, API, Accesibilidad y Relacionados; el índice de la página con niveles.
  - **Menú izquierdo:** los grupos Empezar (Introducción, Instalación, Temas, CLI, Versiones y Buenas prácticas), Para IA y los componentes.
  - **Página de Block** (lo que era DP.6): vista previa real con selector de dispositivo, Instalación, Componentes que usa y API.
  - **Página de guía:** pasos numerados, avisos, tablas y desplegables «Más detalles».
  - **Dos idiomas, estructura lista (D12, paso 1):** los textos fuera del código de las páginas y las rutas con prefijo `/en`, todavía solo en español (sin traducir: eso es la 1.0-22).
  - **Texto en `rem`:** convierte a `rem` el texto de las páginas (`text-[13px]` y parecidos), lo que quedó de la M4 de la puerta de la 0.9.0 (decidido por el usuario el 07/12/2026).
  - **En dos PR:** primero la plantilla con 3 o 4 páginas (que el usuario revisa); después el resto.
  - **Decisiones del usuario (08/12/2026)**, sobre la primera parte:
    - **D-4 (a):** cada Block con un nombre en español en la configuración del sitio (no en el registro de la CLI), con el id en mono al lado; hecho el 08/12/2026 (segunda pasada de `diseno-3a`).
    - **D-5 (a):** se mantiene el grupo «Guías» del menú lateral (el diseño no lo tiene; sin él, esas páginas quedaban sin entrada).
    - **D-3 (a), hecha en la segunda parte (08/12/2026):** una pieza genérica de controles para «Uso», como en el diseño aprobado (`Button.dc.html`): el botón «Opciones del ejemplo» arriba a la derecha de la demo y el panel de controles debajo (`page-v2/playground.ts`, `DocPage.playground`).
    - **Hecha en la segunda parte (08/12/2026):** la sección «Textos» (el proveedor de textos), como último h3 de API.
    - **Hecha en la segunda parte (08/12/2026), por D-6:** los Blocks como configuración (`BlockPage`, `pages/docs/blocks/<id>.block.ts`), para que los lea el script de la 1.0-18.
  - **Decisiones del usuario (09/12/2026)**, sobre la segunda parte (las «Decisiones que te tocan» de `docs/auto/diseno-3b-2026-12-08.md`):
    - **1 (a):** los booleanos que valen `true` por defecto (la flecha de Popover, la X de Sheet) quedan fuera del panel de «Uso».
    - **2 (a):** Toolbar y Context Menu, sin controles en «Uso» (su demo pasaría de 60 líneas).
    - **3 (b):** «Desactivado» en los controles de Number Input y Password, con un objeto en `playground.inputs` como el `disabled` nativo de Input; hecho el 09/12/2026 (tercera pasada de `diseno-3b`). En Password, el atributo va en el `<input>`: `code` acepta un lugar propio por entrada, `{attrs:<nombre>}`.
    - **4 (a):** un control con muchas opciones largas (más de 4 y más de 28 caracteres) es un Select de Mimi.
    - **5 y 6 (b):** `aria-current` (un campo opcional `current`) y una salida `escape` con el campo vacío, como propuestas sin ruptura para Command, en la próxima tanda de calidad: la **M.36**. Hasta entonces, el desplegable del teléfono marca la página con el texto «Actual» y escucha Escape con `EmptyEscape`.
    - **7:** los datos de ejemplo de Select, reordenados, se dejan así.
    - **8:** la puerta **DP.P** se recorre en la tercera pasada de `diseno-3b` (09/12/2026), con el subagente revisor.
  - **También en la tercera pasada (09/12/2026):** el control «Tamaño» de «Uso» empieza en **«Auto»** (la demo hereda el tamaño del contenedor, `sm` en el sitio, y el código no lleva `size`), con una frase debajo; sm, md o lg escriben `size="…"`.
  - Criterios de hecho: la prueba de estructura (`doc-pages.spec.ts` y su par de guías y Blocks) al día y sin excepciones; las reglas de `CLAUDE.md` (regla 11 de Angular) y `docs/spec/plantilla-pagina.md` reescritas con la plantilla nueva; Playwright en claro y oscuro; los presupuestos sin subir (spec 10); DP.P recorrida.
  - Sin tocar los componentes ni su API (D2).
- [x] **1.0-21** (hecha el 26/12/2026 en `auto/temas-2026-12-26`; sin publicar; pendiente de comprobación manual, con lector de pantalla y teléfono reales) Los seis temas (pedida por el usuario el 07/12/2026; cambiada por el usuario el 26/12/2026). Evidencia en `docs/auto/temas-2026-12-26.md`.
  - v0.12.0 · L · Depende de: 1.0-16 (el menú «Tema» del header); los efectos de Nube, de la 1.0-23
  - Diseño: `docs/diseno/estilo-mimi/DISENO.md`, «Los seis temas y el brillo (0.12.0)», aprobado por el usuario el 26/12/2026.
  - **Seis temas:** Mimi, Mono, Simple, Nube, Tinta y Pop. Cada uno, **un solo archivo tipado** (`theme/<tema>.ts`), en claro y en oscuro: de él salen el preset, el `.css` para descargar y lo que copia la CLI (ningún color fijo en los componentes).
  - **Página «Temas»:** una tarjeta por tema, con «Usar» (cambia el sitio), «Descargar .css» y el comando.
  - **Menú «Tema» en el header:** los temas, el tamaño sm/md/lg y «Crea el tuyo · Próximamente», desactivado.
  - **Se instalan con `ng g mimi-theme <nombre>`**, o descargando el `.css`.
  - **Relación con la 5.2** (la página `/docs/theme`, hecha en la 0.3.0): la 5.2 arma un tema propio (color principal, radio y densidad) y copia su CSS o su preset; la 1.0-21 da temas completos ya hechos. Las dos se quedan: la galería es el punto de partida y `/docs/theme` ajusta. Dónde vive cada una en el menú nuevo (Empezar › Temas) se decide con el diseño.
  - Criterios de hecho: cada tema cumple el contraste de `theme/contrast.spec.ts` (texto 4,5:1; foco y borde de los campos 3:1) en claro y oscuro, con una prueba por tema; `/docs/states` se ve bien con cada uno (capturas fuera del repo, A10); los `.css` no entran en el CSS global del sitio (presupuestos, spec 10).
- [x] **1.0-22** Traducción al inglés (D12, paso 2; pedida por el usuario el 07/12/2026). Es la **5.6** y la **5.9**, adelantadas a la 0.9.x. **Hecha el 14/12/2026** (rama `auto/ingles-2026-12-14`; informe `docs/auto/ingles-2026-12-14.md`):
  - **El sitio en `/en`:** las 64 páginas (11 guías, 44 componentes y 9 Blocks), la portada, la cabecera, el menú, el buscador, la 404 y el editor del tema. English activo en el selector (5.9) y recordado como el tema; `<html lang>` y hreflang en cada página. Cómo se escribe una traducción: `docs/spec/plantilla-pagina.md`, «Dos idiomas».
  - **Lo que sigue en español:** los textos visibles de las demos (su código no los separa), los textos de los componentes de las demos (los proveedores `MIMI_*_TEXT_ES`) y los controles de la cuadrícula de `/docs/states`.
  - **`/en/llms.txt`, `/en/llms-full.txt` y 64 `.md` en inglés**, con el script de la 1.0-18.
  - **Tokens de `llms-full.txt`** (14/12/2026; `gpt-tokenizer` 2.9.0, codificación `o200k_base`, instalado en `C:\t\tokens`, fuera del repo; el tokenizador de Claude no es público): español **223 159**, inglés **217 112**, **−6 047 (−2,7 %)**. Caracteres 829 584 → 824 713; palabras 99 127 → 97 364. La diferencia es pequeña porque la mayor parte del archivo es código, que es igual en los dos idiomas. `llms.txt`: 3 230 → 3 006 tokens (−6,9 %).
  - **README** de la raíz y de `packages/cli`, bilingües.
  - v0.9.x · L · Depende de: 1.0-20 aplicada a **todas** las páginas (los textos fuera del código y las rutas `/en`)
  - Diseño: [`docs/diseno/sitio-nuevo.md`](../diseno/sitio-nuevo.md) («Cabecera», «Idioma»), aprobado por el usuario el 08/12/2026 (puerta de diseño D3).
  - Traduce todas las páginas al inglés; publica `/en/llms.txt` y `/en/llms-full.txt` (con la 1.0-18); activa English en el selector de idioma (5.9, en el header de la 1.0-16).
  - **Mide los tokens** de `llms-full.txt` en español y en inglés (el ahorro de D12 no está medido) y anota el resultado en la tarea.
  - Los README (raíz y `packages/cli`) pasan a ser bilingües (lo que decía la 5.6).
  - El usuario puede pedir que `/en/llms.txt` salga antes que el sitio visible en inglés (D12).
- [x] **1.0-23** Variables de movimiento para temas (D13; pedida por el usuario el 07/12/2026). **Hecha el 09/12/2026** (rama `auto/calidad-2026-12-09`, punto 8): las cinco variables en `utils/field-styles.ts` (todos los campos, al enfocar y con el panel abierto) y en Button, sin definir en el tema; `--mimi-transition` queda como en la 0.9.2 (la línea del foco es una sombra interior desde la revisión del usuario del 10/12/2026, y ya no anima `background-size`); el preset tipado (`components.input.focusLine`, `focusLineColor`, `focusLift`, `focusShadow`; `components.button.hoverLift`); pruebas `utils/motion-vars.spec.ts` y `apps/docs/e2e/motion-vars.spec.ts` (con y sin las clases nuevas, la misma imagen y los mismos estilos calculados; con un tema, el efecto; con movimiento reducido, nada sube); spec 6.6 y 13, y «Variables CSS» de Input y Button. Diferencia con lo escrito abajo: la sombra no se anula con movimiento reducido (no se mueve).
  - v0.9.x · M · Depende de: — · Bloquea: los efectos del tema Nube (1.0-21)
  - Variables **opcionales**, con un valor neutro por defecto, en los estilos de los campos (`utils/field-styles.ts`) y de Button:
    - `--mimi-input-focus-line`: el grosor de una línea inferior que crece desde el centro al enfocar (`0` por defecto), y su color (por defecto, el del anillo, `--mimi-ring`). **Técnica final** (10/12/2026, decisión del usuario en la revisión de la tanda de calidad): una sombra interior (la ranura `--tw-inset-shadow` de Tailwind 4), sin animación de crecer. La primera versión, un fondo con `background-size` animado, ponía clases de fondo en reposo en todos los campos y rompía un fondo propio (D2). Spec 6.6;
    - `--mimi-input-focus-lift`: cuánto sube el campo al enfocar (`0` por defecto);
    - `--mimi-input-focus-shadow`: la sombra al enfocar (ninguna por defecto);
    - `--mimi-button-hover-lift`: cuánto sube el botón con el ratón encima (`0` por defecto).
  - Todas se anulan con `prefers-reduced-motion`, como `--mimi-press-scale`.
  - Criterios de hecho: **Mimi se ve exactamente igual con los valores por defecto** (una prueba que lo compruebe: las clases y los estilos calculados sin las variables definidas no cambian); un tema que las define obtiene el efecto (una prueba); los tokens en la spec 13 y en «Variables CSS» de cada página; la entrada en el CHANGELOG como **adición**; el bundle contra los presupuestos (spec 10). Sin ruptura (D2).
  - **Ideas aparte, no en esta tarea:** la etiqueta flotante en Form Field (una opción nueva, con cuidado de accesibilidad: la etiqueta siempre visible y asociada) y la onda al hacer clic (ya es la E.13, Ripple).
- [ ] **1.0-24** Traducir al inglés las demos y `/docs/states` (anotada a pedido del usuario el 14/12/2026, como tarea aparte de la 1.0-22). Lo que la 1.0-22 dejó en español en `/en`, porque el código de los ejemplos no separa los textos:
  - v0.9.x · L · Depende de: 1.0-22 · Bloquea: —
  - **Los textos visibles de las demos** de las 44 páginas de componentes (etiquetas, opciones, datos de ejemplo). Hoy, en `/en`, la demo va en un contenedor con `lang="es"` (`page-v2/example-card.ts`).
  - **Los textos de los componentes de las demos:** las páginas dan `MIMI_*_TEXT_ES` también en inglés (16 páginas: Select, Color Picker, Command, Date Picker, Date Range, File Upload, Loading, Number Input, Pagination, Password, Slider, Sortable List, Stepper, Toast, Tree y el ejemplo de estado de Table). En `/en` deberían quedar los textos por defecto (inglés).
  - **Los controles de la cuadrícula de `/docs/states`** (sus encabezados y notas ya están en inglés).
  - **Decisión a tomar antes (del usuario):** cómo se separan los textos sin romper la regla de que el código mostrado es el que corre. Por ejemplo: un ejemplo por idioma; los textos en un objeto que el ejemplo importa (el código mostrado lo enseña); o el código mostrado siempre en inglés, con las demos en el idioma de la página. Cambia el tamaño de la tarea y el límite de 80 líneas por ejemplo.
  - Criterios de hecho: en `/en`, ninguna demo con `lang="es"` y ninguna palabra del español (la prueba de `e2e/english.spec.ts` deja de excluir las demos); el código de los ejemplos sigue siendo el que corre; los límites de la plantilla, en los dos idiomas; axe en claro y oscuro.
- [x] **1.0-25** (hecha el 18/12/2026 en `auto/grupo-4a-2026-12-18`: `/docs/ai`; pendiente de comprobación manual, con lector de pantalla y teléfono real) Página «Para IA» del sitio (pedida por el usuario el 18/12/2026; la 1.0-18 la dejó aparte). Diseño aprobado el 14/12/2026: [`docs/diseno/sitio-nuevo.md`](../diseno/sitio-nuevo.md), «Para IA».
  - v0.9.x · M · Depende de: 1.0-16, 1.0-18 · Bloquea: —
  - Lo que existe se explica como disponible, con sus direcciones reales (`llms.txt`, `llms-full.txt`, el `.md` de cada página y los de inglés). Lo que no existe (`ng g mimi-ai`, los comandos `/mimi:*`, `mimi:check` y el MCP) lleva «Pronto», sin instrucciones que no funcionen y sin fechas. Cuando una parte salga, se cambia aquí su etiqueta.
  - Criterios de hecho: en español y en inglés, enlazada desde el menú, el inicio y el pie; entra en `llms.txt` y tiene su `.md`; las mismas pruebas y medidas que la 1.0-16.
- [x] **1.0-26** (hecha el 23/12/2026 en `auto/estilo-mimi-2026-12-22`; sin publicar; pendiente de comprobación manual, con lector de pantalla y alto contraste reales) El estilo nuevo «Mimi» por defecto; el aspecto de la 0.9.8 pasa a ser el tema «Simple». Diseño aprobado por el usuario el 19/12/2026: [`docs/diseno/estilo-mimi/`](../diseno/estilo-mimi/DISENO.md).
  - v0.10.0 (número confirmado por el usuario el 23/12/2026) · L · Depende de: — · Bloquea: la tanda «Sitio en el estilo nuevo».
  - Sin rupturas de API (D2): mismas entradas, salidas, selectores y atributos `data-*`. Todo sale de variables `--mimi-`.
  - Partes: T1, variables y «Simple»; T2, la luz y la píldora compartidas; T3, acciones y campos; T4, navegación, avisos y capas simples; T5, listas y capas; T6, el selector de tema del sitio; T7, el cierre. Lo hecho y lo que queda, en `docs/auto/estilo-mimi-2026-12-22.md`.
  - Criterios de hecho: con «Simple», igual que la 0.9.8 (Playwright); contraste AA en claro y oscuro; «Reducir movimiento» quita la luz, los deslizamientos y los resortes; ningún presupuesto subido.
- [x] **1.0-27** (hecha el 24/12/2026 en `auto/ajustes-0.10.1-2026-12-24`; sin publicar; pendiente de comprobación manual, con lector de pantalla y teléfono reales) Ajustes de la 0.11.0, pedidos por el usuario tras ver la 0.10.0. Diseño: la sección «Ajustes 0.11.0» de [`docs/diseno/estilo-mimi/DISENO.md`](../diseno/estilo-mimi/DISENO.md).
  - v0.11.0 (número decidido por el usuario el 24/12/2026, por las dos rupturas; se preparó como 0.10.1) · L · Depende de: 1.0-26 · Bloquea: la tanda «Sitio en el estilo nuevo».
  - Botones, campos y opciones en píldora (elegido por el usuario), con las cajas en paralelo; 34 / 44 / 50 px para todo lo que va en una fila; las listas siguen el tamaño de su campo; la luz, un foco pequeño, y el brillo por dentro de los sólidos; y el menú de temas del sitio.
  - Criterios de hecho: sin más rupturas que las dos que aprobó el usuario el 24/12/2026 (D2; variables del tema, en el CHANGELOG); «Simple», igual que la 0.10.0; contraste AA; ningún presupuesto subido. Evidencia en `docs/auto/ajustes-0.10.1-2026-12-24.md`.
- [x] **1.0-28** (hecha el 26/12/2026 en `auto/los-ocho-2026-12-25`; sin publicar; pendiente de comprobación manual, con lector de pantalla y alto contraste reales) Próxima tanda de `packages/ui-core`: lo que dejaron las revisiones de la 0.11.0 y del sitio (anotada a pedido del usuario el 24/12/2026). Salió junto con el diseño «Los 8» (Command, Sheet, Sidebar, Tree, File Upload, Color Picker, Image Preview y Toolbar; `docs/diseno/estilo-mimi/DISENO.md`). Evidencia en `docs/auto/los-ocho-2026-12-25.md`.
  - v0.11.1 · M · Depende de: 1.0-27 · Sin rupturas (D2): si un arreglo necesita una, se pregunta.
  - **Tabs a 360 px:** las columnas son iguales y los nombres se tocan («Calendario» y «Equipo», en la app de la portada).
  - **Dropdown Menu:** el anillo del foco de una opción deshabilitada se ve atenuado.
  - **Alto contraste:** en Color Picker desaparecen el área, el tono y las muestras (WCAG 1.4.1 y 1.4.11; lo más serio de la lista); en Date Range, lo elegido solo se distingue por la negrita.
  - **El borde del día elegido:** 2,96:1 en claro y 2,87:1 en oscuro; tiene que llegar a 3:1.
  - **Pagination `sm` con el dedo:** el campo de la página mide 24 px de alto.
  - **Command:** que el resaltado se deslice de una fila a otra, como en las demás listas. El Ctrl K del sitio lo usa.
  - **Image Preview** (encontrado al comparar las tablas de variables): `--mimi-radius-md` no existe en el tema, así que las miniaturas de la galería y la imagen ampliada salen con las esquinas rectas (y también la cita del ejemplo `timeline-activity`, en el sitio). Al arreglarlo, cambia también su fila en `component-tokens.ts`; `component-defaults.spec.ts` avisa.
  - Criterios de hecho: cada punto, con una prueba que falle antes del arreglo; contraste AA en claro y oscuro; «Simple», igual que antes salvo en lo que se arregla; ningún presupuesto subido.
- [x] **1.0-29** (hecha el 26/12/2026 en `auto/los-ocho-2026-12-25`; evidencia en `docs/auto/los-ocho-2026-12-25.md`, T11) La cabecera del sitio a 360 px con la letra al doble: se sale de la pantalla y «Abrir menú» no se alcanza (WCAG 1.4.4; anotada a pedido del usuario el 24/12/2026).
  - Solo en el sitio (`apps/docs`), sin versión · S · Depende de: —.
  - Criterios de hecho: a 360 px y con la letra del navegador al 200 %, el logo, el buscador y «Abrir menú» quedan dentro de la pantalla y se pueden usar (Playwright); con la letra normal, la cabecera queda igual.
- [x] **1.0-30** (hecha el 27/12/2026 en `auto/editor-temas-2026-12-26`, pendiente de comprobación manual) El editor de temas nuevo: «Crea el tuyo», en el menú «Tema». Separada de la 1.0-21 por el usuario el 26/12/2026.
  - Solo en el sitio (`apps/docs`), sin versión · L · Depende de: 1.0-21. Diseño: `docs/diseno/estilo-mimi/DISENO.md`, «Editor de temas al día con la 0.12.0» (aprobado por el usuario el 26/12/2026).
  - Evidencia: `docs/auto/editor-temas-2026-12-26.md`.
- También pueden salir en una 0.9.x, sin prisa y sin API nueva: la **5.12** (en `plataforma.md`; en la próxima rama, decidido por el usuario el 07/12/2026), la **5.14** (se decide al llegar a la 1.0-18), la **M.32**, la **M.33** y la **M.34** (en `mantenimiento.md`), y el **Grupo 5** (D9, [`grupo-5.md`](grupo-5.md)). (Desde el 02/12/2026, D4 y D6: la M.5 va dentro de la M.20; M.7, M.10 y 0.1.1-3 se quitaron. La M.22 se hizo el 07/12/2026.)

## Publicación de la 0.9.1 (registro)

Faltaba; se anotó el 10/12/2026, a pedido del usuario, solo con lo que dan npm y git ese día (`npm view @mimi-ng/cli time --prefer-online`, `npm view @mimi-ng/cli@0.9.1 dist --prefer-online` y `git log -1 v0.9.1`). Lo que no sale de ahí queda como «sin dato».

- `@mimi-ng/cli@0.9.1` publicada en npm el `2026-12-08T05:03:25.373Z` (UTC; las 00:03 del 08/12/2026 en Colombia, UTC−5).
- `dist-tags` en ese momento: sin dato (hoy, `latest` es la 0.9.2).
- Paquete publicado: 195 archivos, 1 449 336 bytes sin empaquetar, shasum `183a9a71bf29da1ac5ba9e67de575022428dbcbd`.
- Etiqueta anotada `v0.9.1`, del 08/12/2026 a las 00:04:40 (UTC−5), sobre `51ef4c3`: `Merge pull request #35 from nuki23/auto/release-0.9.1-2026-12-07`, la fusión en `main`.
- Quién publicó: sin dato. El proceso (`docs/proceso/release.md`) dice que publica el usuario.
- Release de GitHub: sin dato.
- Despliegue del sitio: sin dato.
- Escenarios probados con el paquete real: sin dato. La preparación está en `docs/auto/release-0.9.1-2026-12-07.md`; el resultado después de publicar no está anotado.

## Publicación de la 0.9.2 (registro)

La hizo el usuario (`docs/proceso/release.md`). Datos del usuario, anotados el 09/12/2026; los de npm y de git, comprobados también por Claude ese día:

- `@mimi-ng/cli@0.9.2` publicada en npm el `2026-12-10T00:05:40.485Z` (UTC; las 19:05 del 09/12/2026 en Colombia, UTC−5), según `npm view @mimi-ng/cli time --json`.
- `dist-tags`: `{ latest: '0.9.2' }`.
- Paquete publicado: 195 archivos, 1 452 477 bytes sin empaquetar, shasum `3482161f9ad6a8616f81a3c50aa0f89a1339d945` (`npm view @mimi-ng/cli@0.9.2 dist`). Los mismos 195 archivos que el `pnpm pack` de la preparación; el shasum no se compara, porque `npm publish` vuelve a empaquetar (el `.tgz` de la preparación da otro).
- Etiqueta anotada `v0.9.2` sobre `3096218` (`Merge pull request #38 from nuki23/auto/release-0.9.2-2026-12-09`, la fusión en `main`), según `git log -1 --oneline v0.9.2`.
- Release de GitHub «v0.9.2», creada desde la etiqueta (dato del usuario).
- Despliegue: Cloudflare Workers Builds al fusionar el PR #38 en `main`, sin `wrangler` a mano (dato del usuario).
- Escenarios: los de `docs/auto/release-0.9.2-2026-12-09.md` con el `.tgz` real y npm (proyecto nuevo; actualización desde la 0.9.1 sin modificar; con `menu.ts` modificado, que bloquea sin cambiar nada; las hojas a 390 px). **Sin comprobar:** pnpm, yarn, y `--overwrite` y `--partial` con `menu.ts` modificado.

## Publicación de la 0.9.3 (registro)

La hizo el usuario (`docs/proceso/release.md`). Datos del usuario, anotados el 14/12/2026; los de npm y de git, comprobados también por Claude ese día:

- `@mimi-ng/cli@0.9.3` publicada en npm el `2026-12-14T05:08:10.735Z` (UTC; las 00:08 del 14/12/2026 en Colombia, UTC−5), según `npm view @mimi-ng/cli time --prefer-online`.
- `dist-tags`: `{ latest: '0.9.3' }` (`npm view @mimi-ng/cli dist-tags --prefer-online`).
- Paquete publicado: 195 archivos, 1 461 583 bytes sin empaquetar, shasum `0ef9893de2166dec46679b9c6b1449f09b51586f` (`npm view @mimi-ng/cli@0.9.3 dist`). Los mismos 195 archivos que el `pnpm pack` de la preparación; el shasum no se compara (`npm publish` vuelve a empaquetar).
- Etiqueta anotada `v0.9.3` sobre `c18c3ee` (`Merge pull request #40 from nuki23/auto/release-0.9.3-2026-12-13`, la fusión en `main`), según `git log -1 --oneline v0.9.3`.
- Release de GitHub «v0.9.3», creada desde la etiqueta (dato del usuario).
- Despliegue: Cloudflare Workers Builds al fusionar el PR #40 en `main` (dato del usuario).
- Escenarios: los de `docs/auto/release-0.9.3-2026-12-13.md` con el `.tgz` real y npm (proyecto nuevo con select, dropdown-menu, command, input y badge; actualización desde la 0.9.2 de npm sin modificar, con el tema; con `select.ts` modificado, que bloquea sin cambiar nada; un campo con fondo propio, igual que en la 0.9.2). **Sin comprobar:** pnpm, yarn, y `--overwrite` y `--partial` con `select.ts` modificado.

## Publicación de la 0.9.4 (registro)

La hizo el usuario (`docs/proceso/release.md`). Datos del usuario, anotados el 16/12/2026; los de npm y de git, comprobados también por Claude ese día:

- `@mimi-ng/cli@0.9.4` publicada en npm el `2026-12-16T00:11:25.027Z` (UTC; las 19:11 del 15/12/2026 en Colombia, UTC−5), según `npm view @mimi-ng/cli time --prefer-online`.
- `dist-tags`: `{ latest: '0.9.4' }` (`npm view @mimi-ng/cli dist-tags --prefer-online`).
- Paquete publicado: 219 archivos, 1 599 034 bytes sin empaquetar, shasum `a683ea47bff1a6a2e66d0adbce17457fab3a5f4a` (`npm view @mimi-ng/cli@0.9.4 dist`). Los mismos 219 archivos que el `pnpm pack` de la preparación; el shasum no se compara (`npm publish` vuelve a empaquetar).
- Etiqueta `v0.9.4` sobre `4c8924b` (`Merge pull request #43 from nuki23/auto/componentes-b-2026-12-15`, la fusión de la tanda B en `main`), según `git rev-list -n 1 v0.9.4`. Es una etiqueta ligera (`git cat-file -t v0.9.4` da `commit`), no anotada como dice `release.md`; apunta al commit correcto y no hace falta cambiarla.
- Release de GitHub «v0.9.4», creada desde la etiqueta (dato del usuario).
- Despliegue: Cloudflare Workers Builds al fusionar el PR #43 en `main` (automático; su resultado, sin dato).
- Escenarios: los de `docs/auto/componentes-b-2026-12-15.md`, sección 9, con el `.tgz` real y npm (proyecto nuevo con los nueve componentes; actualización desde la 0.9.3 de npm con el tema sin modificar y modificado, que avisa sin cambiar nada, y `--partial`). **Sin comprobar:** pnpm y yarn con el `.tgz`, y `--overwrite` con el tema modificado.

## Publicación de la 0.9.5 (registro)

La hizo el usuario (`docs/proceso/release.md`). Datos del usuario; los de npm y de git, comprobados también por Claude:

- `@mimi-ng/cli@0.9.5` publicada en npm el `2026-12-16T02:59:01.279Z` (UTC; las 21:59 del 15/12/2026 en Colombia, UTC−5), según `npm view @mimi-ng/cli time`.
- `dist-tags`: `{ latest: '0.9.5' }`.
- Paquete publicado: 219 archivos, 1 609 969 bytes sin empaquetar, shasum `cdca4ffeb17c62c8b4b7fc47a4d1bc6f87768d63` (`npm view @mimi-ng/cli@0.9.5 dist`). Los mismos 219 archivos que el paquete de la preparación; el shasum no se compara (`npm publish` vuelve a empaquetar).
- Etiqueta `v0.9.5` sobre `2e448ac` (`Merge pull request #44 from nuki23/auto/calidad-2026-12-16`, la fusión en `main`), según `git rev-list -n 1 v0.9.5`. **Se creó primero por error sobre `4c8924b`** (la fusión de la 0.9.4) y el usuario la movió el mismo día; `git ls-remote --tags origin` ya da `2e448ac`. De ahí la comprobación nueva en `docs/proceso/release.md`. Es una etiqueta ligera, como la `v0.9.4`.
- Release de GitHub «v0.9.5», publicada por el usuario (dato del usuario).
- Despliegue: Cloudflare Workers Builds al fusionar el PR #44 en `main` (automático; su resultado, sin dato).
- Escenarios: los de `docs/auto/calidad-2026-12-16.md`, sección 6, con el `.tgz` real y npm (proyecto nuevo; actualización desde la 0.9.4 de npm sin modificar, con Rating modificado y con el tema modificado, que se detiene sin cambiar nada, y `--partial`). **Sin comprobar:** pnpm y yarn con el `.tgz`, y `--overwrite` con el tema modificado.

## Publicación de la 0.9.6 (registro)

La hizo el usuario (`docs/proceso/release.md`). Los datos de npm y de git, comprobados por Claude el 18/12/2026:

- `@mimi-ng/cli@0.9.6` publicada en npm el `2026-12-18T00:45:51.880Z` (UTC; las 19:45 del 17/12/2026 en Colombia, UTC−5), según `npm view @mimi-ng/cli time --json`. Coincide con la fecha del CHANGELOG (17/12/2026).
- `dist-tags`: `{ latest: '0.9.6' }` (`npm view @mimi-ng/cli dist-tags --prefer-online`).
- Paquete publicado: 219 archivos, 1 614 301 bytes sin empaquetar, shasum `4718f112cae93c738ef533f41b3258af5d6c6081` (`npm view @mimi-ng/cli@0.9.6 dist`). Los mismos 219 archivos que el paquete de la preparación; el shasum no se compara (`npm publish` vuelve a empaquetar).
- Etiqueta `v0.9.6` sobre `5e2bf98` (`Merge pull request #45 from nuki23/auto/calidad-2-2026-12-16`, la fusión en `main`), según `git rev-list -n 1 v0.9.6`; `git ls-remote --tags origin` da el mismo SHA, distinto del de `v0.9.5` (`2e448ac`). Es una etiqueta ligera, como las anteriores.
- Release de GitHub «v0.9.6»: **NO COMPROBADO** que no esté como borrador (`gh release view` está denegado para Claude; lo comprueba el usuario).
- Despliegue: Cloudflare Workers Builds al fusionar el PR #45 en `main` (automático; su resultado, sin dato).
- Regla de `main`: el 17/12/2026, antes de fusionar el PR #45, el usuario cambió en el ruleset `proteger-main` el check obligatorio «Pruebas (docs, ui-core y CLI)» por «Pruebas» (el nombre nuevo de la M.51).
- Escenarios: los de `docs/auto/calidad-2-2026-12-16.md`, sección 6, con el `.tgz` real y npm (proyecto nuevo; actualización desde la 0.9.5 de npm sin modificar, con el tema modificado e igual, que sigue, y modificado y distinto, que se detiene; desde la 0.9.3). **Sin comprobar:** pnpm y yarn con el `.tgz`.

## Publicación de la 0.9.7 (registro)

La hizo el usuario (`docs/proceso/release.md`). Los datos de npm y de git, comprobados por Claude el 18/12/2026:

- `@mimi-ng/cli@0.9.7` publicada en npm el `2026-12-19T03:04:35.749Z` (UTC; las 22:04 del 18/12/2026 en Colombia, UTC−5), según `npm view @mimi-ng/cli time --json`. Coincide con la fecha del CHANGELOG (18/12/2026).
- `dist-tags`: `{ latest: '0.9.7' }` (`npm view @mimi-ng/cli dist-tags --prefer-online`).
- Paquete publicado: 219 archivos, 1 615 172 bytes sin empaquetar, shasum `c947d2da45195ce4c5a5660d6415a8f1c4c226b0` (`npm view @mimi-ng/cli@0.9.7 dist`). Los mismos 219 archivos que el paquete de la preparación; el shasum no se compara (`npm publish` vuelve a empaquetar).
- Etiqueta `v0.9.7` sobre `a104c48` (`Merge pull request #46 from nuki23/auto/calidad-3-2026-12-18`, la fusión en `main`), según `git rev-list -n 1 v0.9.7`; `git ls-remote --tags origin` da el mismo SHA, distinto del de `v0.9.6` (`5e2bf98`). Es una etiqueta ligera, como las anteriores.
- Release de GitHub «v0.9.7»: **NO COMPROBADO** que no esté como borrador (`gh release view` está denegado para Claude; lo comprueba el usuario).
- Despliegue: Cloudflare Workers Builds al fusionar el PR #46 en `main` (automático; su resultado, sin dato).
- Escenarios: los de `docs/auto/calidad-3-2026-12-18.md`, sección 5, con el `.tgz` real y npm. **Sin comprobar:** pnpm y yarn con el `.tgz`.

## Publicación de la 0.9.8 (registro)

La hizo el usuario (`docs/proceso/release.md`). Los datos de npm y de git, comprobados por Claude el 20/12/2026:

- `@mimi-ng/cli@0.9.8` publicada en npm el `2026-12-20T01:55:49.241Z` (UTC; las 20:55 del 19/12/2026 en Colombia, UTC−5), según `npm view @mimi-ng/cli time --json`. Coincide con la fecha del CHANGELOG (19/12/2026).
- `dist-tags`: `{ latest: '0.9.8' }` (`npm view @mimi-ng/cli dist-tags --prefer-online`).
- Paquete publicado: 219 archivos, 1 615 484 bytes sin empaquetar, shasum `0e90190759ccb20a1a12b095f01ba8f146d4e476` (`npm view @mimi-ng/cli@0.9.8 dist`).
- Etiqueta `v0.9.8` sobre `1248675` (`Merge pull request #47 from nuki23/auto/grupo-4a-2026-12-18`, la fusión en `main`), según `git ls-remote --tags origin`; distinta de la de `v0.9.7` (`a104c48`). Es una etiqueta ligera (sin `^{}`), como las anteriores.
- Release de GitHub «v0.9.8»: **NO COMPROBADO** que no esté como borrador (`gh release view` está denegado para Claude; lo comprueba el usuario).
- Despliegue: Cloudflare Workers Builds al fusionar el PR #47 en `main` (automático; su resultado, sin dato).
- Escenarios: los de `docs/auto/grupo-4a-2026-12-18.md`, con el `.tgz` real y npm. **Sin comprobar:** pnpm y yarn con el `.tgz`.

## Publicación de la 0.9.9 (registro)

Preparada el 20/12/2026 en `auto/ia1-2026-12-20` (la IA.1; informe `docs/auto/ia1-2026-12-20.md`, sección «0.9.9»). Lo que trae: el manifiesto en el sitio (`/mimi.json` y `/en/mimi.json`) y en el paquete (`dist/catalog.es.json` y `dist/catalog.en.json`). Los componentes, el tema y las utilidades no cambian. La publicó el usuario el 22/12/2026 (`docs/proceso/release.md`); la fecha del CHANGELOG, que decía 20/12/2026 (el día en que se preparó), se corrigió a 22/12/2026. Los datos de npm y de git, comprobados por Claude el 22/12/2026:

- `@mimi-ng/cli@0.9.9` publicada en npm el `2026-12-23T00:15:13.090Z` (UTC; las 19:15 del 22/12/2026 en Colombia, UTC−5), según `npm view @mimi-ng/cli time --json`. Coincide con la fecha del CHANGELOG (22/12/2026).
- `dist-tags`: `{ latest: '0.9.9' }` (`npm view @mimi-ng/cli dist-tags --json`).
- Paquete publicado: 221 archivos (dos más que la 0.9.8: los dos catálogos), 2 048 289 bytes sin empaquetar, shasum `426a54eca542e6d808581b8d5ba46efb93ef6f7d` (`npm view @mimi-ng/cli@0.9.9 dist --json`).
- Etiqueta `v0.9.9` sobre `985b831` (`Merge pull request #48 from nuki23/auto/ia1-2026-12-20`, la fusión en `main`, del 22/12/2026), según `git ls-remote --tags origin`; distinta de la de `v0.9.8` (`1248675`). **A diferencia de las anteriores (ligeras desde la 0.9.4), es una etiqueta anotada** (objeto `5464756`, con `^{}`; autor `nuki23` con la dirección noreply, mensaje «0.9.9»). No cambia nada para npm ni para GitHub.
- Release de GitHub «v0.9.9»: publicado y marcado como «Latest» (lo confirmó el usuario el 23/12/2026).
- Despliegue: Cloudflare Workers Builds al fusionar el PR #48 en `main` (automático; su resultado, sin dato).

## Publicación de la 0.10.0 (registro)

Preparada el 24/12/2026 en `auto/estilo-mimi-2026-12-22` (la 1.0-26; informe `docs/auto/estilo-mimi-2026-12-22.md`, sección «Cierre 0.10.0»). La publicó el usuario. Los datos, comprobados por Claude el 26/12/2026 con `npm view` y `git ls-remote`:

- Paquete en npm: 227 archivos, 2 132 436 bytes sin empaquetar, shasum `49d4e15834bec55c49b6db5073867445a4c137bc`.
- Etiqueta anotada `v0.10.0` sobre `322bd766` (la fusión del PR #49 en `main`).

## Publicación de la 0.11.0 (registro)

Preparada el 24/12/2026 en `auto/ajustes-0.10.1-2026-12-24` (la 1.0-27; informe `docs/auto/ajustes-0.10.1-2026-12-24.md`, sección «T7. Cierre»). La publicó el usuario. Los datos, comprobados por Claude el 26/12/2026 con `npm view` y `git ls-remote`:

- Paquete en npm, `latest`: 227 archivos, 2 146 014 bytes sin empaquetar, shasum `c498e95ac1cf4e5fca34cd1cd5856de8ba23b24d`.
- Etiqueta anotada `v0.11.0` sobre `8f00941d` (la fusión del PR #50 en `main`).

## Publicación de la 0.11.1 (registro)

Preparada el 26/12/2026 en `auto/los-ocho-2026-12-25` (la 1.0-28, la 1.0-29 y «Los 8»; informe `docs/auto/los-ocho-2026-12-25.md`, sección «T12. Cierre»). La publicó el usuario. Los datos, comprobados por Claude el 26/12/2026 con `npm view` y `git ls-remote`:

- Paquete en npm, `latest`: 228 archivos, 2 189 733 bytes sin empaquetar, shasum `924f4b9fdcc7c32108bc9b84f029cb9b032c82e2`.
- Etiqueta anotada `v0.11.1` sobre `424aaa25` (la fusión del PR #53 en `main`).

## Publicación de la 0.12.0 (registro)

Preparada el 26/12/2026 en `auto/temas-2026-12-26` (la 1.0-21; informe `docs/auto/temas-2026-12-26.md`, sección «T10. Cierre»). La publicó el usuario el 26/12/2026 a las 23:21 (27/12, 04:21 UTC). Los datos, comprobados por Claude el 30/12/2026 con `npm view` y `git ls-remote`:

- Paquete en npm, `latest`: 234 archivos, 2 253 605 bytes sin empaquetar, shasum `a1cc826b518edfafa7495327dc50b9f04a342bc5`.
- Etiqueta anotada `v0.12.0` sobre `949e8d49` (la fusión del PR #54 en `main`).

## Antes de la 1.0: revisión final del usuario

(Hasta el 02/12/2026, «0.9.9: revisión final del usuario». Con D2, la 0.9.9 es una 0.9.x más, y esta revisión va en la última 0.9.x antes de la 1.0, cuando el usuario fije la fecha.)

- [ ] **1.0-13** Revisión final del usuario, antes de la 1.0.
  - Depende de: 1.0-12, M.20, y la fecha de la 1.0 que decida el usuario.
  - El usuario revisa todas las decisiones por defecto que siguen «pendientes de revisión» (`docs/auto/decisiones-por-defecto.md`; lo pide la M.20, «antes de la 1.0»; hasta D2 decía «antes de la 0.9.9»), la API congelada (`docs/spec/api-1.0.md`), el sitio y la declaración de accesibilidad.
  - El agente hace los arreglos que pida (sin rupturas, D2) y esa 0.9.x sale como candidata a 1.0: si después no aparece nada, la 1.0.0 es esa versión con otro número.

**Mejora anotada para la 1.0, sin hacer** (0.13.0-T3, hallazgo N 77): poner la librería en otro idioma exige registrar hasta 26 funciones `provideMimi…Text` de archivos distintos. Un proveedor por idioma (`provideMimiLocaleEs()`, por ejemplo), sin que traiga los textos de lo que no se instaló. Va con la API congelada, así que lo decide el usuario en la 1.0-13.

## 1.0.0: lanzamiento

- [ ] **1.0-14** Lanzamiento de la 1.0.0, en la fecha que decida el usuario (D2, 02/12/2026).
  - Depende de: 1.0-13.
  - Versión 1.0.0; el CHANGELOG con «Compatibilidad desde la 1.0.0» (spec 12); la política visible en el sitio (instalación o una página «Versiones»); `/cerrar-grupo` comprueba desde aquí que no hay rupturas sin obsoleto.
  - El usuario publica (npm, etiqueta, release, despliegue) y decide el anuncio. (Hasta el 07/12/2026: «y si la 5.6, el inglés, va antes»; con D12, el inglés va en la 0.9.x, 1.0-22.)

## Hechas (antes del plan hasta la 1.0)

**Pasan a la M.28 (v0.8.0)** (16/11/2026): con la política de rupturas y obsoletos del usuario (spec 12, «Rupturas y obsoletos»), antes de la 1.0.0 no se mantienen obsoletos, así que las cuatro se hicieron en la M.28 (`docs/historial/mantenimiento.md` desde el 02/12/2026) y no esperaron a la 1.0. Los IDs no se reutilizan.

- [x] 1.0-1 (→ M.28, hecha el 16/11/2026) Quitar alias destructive-soft → destructive-ring y renombrar destructive-soft-bg → destructive-soft. Antes, la nota de versión pide buscar `destructive-soft` en el proyecto y cambiarlo a `destructive-ring` (el código copiado con `ring-destructive-soft` seguiría compilando con otro color, sin error); `mimi update` (5.4) avisa si encuentra esa clase.
- [x] 1.0-2 (→ M.28, hecha el 16/11/2026) Quitar los atajos de variante de Button y Badge (`variant="default|secondary|destructive"`): en la nota de versión, `variant="destructive"` → `tone="danger"`, `variant="secondary"` → `tone="secondary"` y `variant="default"` se borra; y los selectores CSS propios sobre `[data-variant="destructive"]` → `[data-tone="danger"]` (spec 12).
- [x] 1.0-3 (→ M.28, hecha el 16/11/2026) Dejar de aceptar `"style": "vivid"` en `mimi.json` como sinónimo de `"mimi"` (la 0.1.0 lo escribe; spec 12). Decidir entonces si la CLI lo corrige al leerlo o si avisa.
- [x] 1.0-4 (→ M.28, hecha el 16/11/2026) Quitar los nombres de tokens de la 0.1.0 (spec 12): `--mimi-btn-padding-x` y `components.button.paddingX`, `--mimi-input-padding-x` y `components.input.paddingX`, `--mimi-input-placeholder-color` y `components.input.placeholderColor`, y `radii.badge` (queda `components.badge.radius`), con sus avisos de `provideMimiTheme`.

## Después de la 1.0.0

- **Mimi Effects** (`docs/plan/mimi-effects.md`): decidido por el usuario el 23/11/2026. Sin orden fijo; primero lo que pidan los usuarios. (El **Grupo 5** estaba aquí hasta el 07/12/2026; con D9 puede entrar en cualquier 0.9.x. La E.3 se quitó el 07/12/2026, D10.)
- **Plataforma** (`docs/plan/plataforma.md`): 5.15 Badge interactivo y 5.18 migraciones con `ng update`. (5.3 y 5.4 se quitaron el 02/12/2026, D4; la 5.1, el 07/12/2026, D10. La 5.6 y la 5.9 pasaron a la 0.9.x, en la 1.0-22, D12; la 5.8 y la 5.10, a la 0.9.x, dentro de la 1.0-16, D11.)
- **El benchmark de Mimi para IA** (IA.6, [`mimi-ia.md`](mimi-ia.md)). Las «Ideas con IA» estaban aquí hasta el 18/12/2026; con D15 (decidido por el usuario el 14/12/2026), la IA.1 a la IA.5 van en la 0.9.x. Siguen siendo ideas el generador de temas a partir de una semilla y mimi-studio ([`ideas-ia.md`](ideas-ia.md)).
- Lo que el inventario de la puerta anotó para después y no está en ninguna tarea: rendimiento en ejecución (Data Table y Tree con miles de filas, listas largas en Select y Combobox, Lighthouse) y el menú de desbordamiento de Toolbar. Se crean como tareas cuando se trabajen.
