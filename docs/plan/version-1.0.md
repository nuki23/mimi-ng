# Plan: hasta la versión 1.0.0

[← Índice del plan](../plan.md)

Escrito el 23/11/2026 a partir del inventario de la puerta de la 0.8.0 (`docs/auto/0.8.0-puerta-2026-11-23.md`, sección 4) y de lo que **decidió el usuario ese día**:

- **El Grupo 5 y Mimi Effects pasan a después de la 1.0.0** (versiones menores de la 1.x: agregar un componente después de la 1.0 es compatible). La 1.0 son los 45 componentes y los 9 Blocks de la 0.8.0, estables, documentados y probados.
- **0.9.0:** CI en GitHub Actions (build, test, format:check y Playwright en Chromium, Firefox y WebKit en cada PR), pruebas automáticas de accesibilidad con axe (M.15), revisión completa de la API y de los nombres inconsistentes (**las últimas rupturas**), `density`/`size` de Data Table, las páginas Personalización, Iconos y Migrar desde PrimeNG / NG-ZORRO, y la declaración de accesibilidad.
- **0.9.x:** los arreglos de la M.20 manual del usuario.
- **0.9.9:** la revisión final del usuario. (Cambiado el 02/12/2026, D2, abajo: la 0.9.9 es una 0.9.x más y la revisión final va antes de la 1.0.)
- **1.0.0:** el lanzamiento (desde el 02/12/2026, D2: en la fecha que decida el usuario); entra en vigor la política de compatibilidad (spec 12: desde la 1.0.0, lo que se quite se marca obsoleto y vive al menos una versión menor).

**Decidido por el usuario el 02/12/2026** (después de publicar la 0.9.0):

- **D1, borde de los campos:** `--mimi-input` se oscurece (opción 1 de la limitación I3 de la puerta de la 0.9.0). Es la tarea 1.0-15 de la 0.9.x (abajo).
- **D2, versiones:** **la 1.0 se aplaza; la fecha la decide el usuario.** Después de la 0.9.9 siguen la 0.9.10, la 0.9.11, etc., con mejoras, arreglos y componentes nuevos; la 0.9.9 ya no es la candidata a 1.0. **Ninguna 0.9.x trae rupturas** (la 0.9.0 fue la última con rupturas libres, como dice su CHANGELOG). Si una mejora necesitara una ruptura, el agente para y le pregunta al usuario (la alternativa sería una 0.10.0).
- **D3, landing:** rediseño de la página de inicio del sitio, proyecto nuevo de la 0.9.x, sin empezar (tarea 1.0-16, abajo). Primero el usuario aprueba un diseño hecho con el sistema de diseño «Mimi»; después se programa. No toca los componentes: sigue vigente que no hay rediseño de los componentes (decidido el 14/11/2026).

**Decidido por el usuario el 02/12/2026** (limpieza de los documentos, rama `auto/limpieza-docs-2026-12-02`):

- **D4, tareas quitadas:** M.7 (íconos de Lucide en un chunk del sitio), M.10 (script `check-plan`), 0.1.1-3 (`pnpm publish` da 404: se publica con npm), 5.3 (comando `mimi` propio: se usan `ng add` y `ng g mimi`) y 5.4 (`mimi update` con mezcla automática: pasa a la idea del plugin, `/mimi:update`, en [`ideas-ia.md`](ideas-ia.md)). Sus IDs no se reutilizan; el texto, en `docs/historial/mantenimiento.md` (M.7, M.10 y 0.1.1-3) y `docs/historial/plataforma.md` (5.3 y 5.4).
- **D5, M.22** (hash de `blocks.css`) se queda como tarea de la 0.9.x.
- **D6, M.5 dentro de la M.20:** la pasada con NVDA por los overlays es parte de la comprobación manual del usuario.
- **D7, Theme Studio fuera de mimi-ng:** el usuario lo hará como proyecto aparte; se quita `docs/futuro/theme-studio.md`. La página «Tema» sencilla del sitio (5.2) se queda.
- **D8, `docs/design/` fuera:** los diseños viejos de Claude Design (referencia histórica desde el 14/11/2026) se quitan del repo. Los diseños nuevos se harán con el sistema de diseño «Mimi», y solo entra al repo cada diseño aprobado, en una carpeta nueva, cuando toque (por ejemplo, el de la 1.0-16).

## Versiones y tandas

| Versión         | Qué cierra                                                                              | Tandas del agente | Del usuario                                      |
| --------------- | --------------------------------------------------------------------------------------- | ----------------- | ------------------------------------------------ |
| 0.9.0           | CI, axe, la API congelada (últimas rupturas), páginas, declaración                      | 4 (**publicada**) | la M.20 por bloques, en paralelo; la publicación |
| 0.9.x           | Arreglos de la M.20, mejoras, componentes nuevos y lo menor que quede, **sin rupturas** | 1 por publicación | la M.20; qué entra en cada una                   |
| 0.9.9, 0.9.10…  | Siguen como cualquier 0.9.x (D2): la 0.9.9 ya no es la candidata a 1.0                  | 1 por publicación | qué entra en cada una                            |
| Antes de la 1.0 | Revisión final del usuario (decisiones por defecto incluidas)                           | 1 (sus arreglos)  | la revisión y la fecha de la 1.0                 |
| 1.0.0           | Lanzamiento, en la fecha que decida el usuario                                          | 1                 | la fecha y la publicación                        |
| Tras 1.0.0      | Grupo 5, Mimi Effects, plataforma (5.1, 5.6, 5.8…, 5.18)                                | —                 | qué pedir primero                                |

**Regla de la 0.9.0:** es la última versión con rupturas libres. Todo lo que cambie una API publicada va en la tanda 2 (1.0-6 a 1.0-8), con su «Cómo actualizar» en el CHANGELOG.

**Regla de las 0.9.x** (D2, decidido por el usuario el 02/12/2026; reemplaza la anterior, que permitía una ruptura bloqueante aprobada por el usuario): **ninguna 0.9.x trae rupturas.** Si un arreglo o una mejora necesitara una, el agente para y le pregunta al usuario; la alternativa sería una 0.10.0.

## 0.9.0 (publicada)

**Puerta 1.0-P9 cerrada el 02/12/2026** (rama `auto/release-0.9.0-2026-12-02`, informe `docs/auto/release-0.9.0-2026-12-02.md`). El texto completo de las tandas 1 a 4 está en [`docs/historial/plan-0.9.0.md`](../historial/plan-0.9.0.md). Hechas: M.17, M.12, M.18, 1.0-5, M.15 (tanda 1); 1.0-6, 1.0-7, 1.0-8, M.24, M.16, M.21, M.8, M.1, M.3, M.6, M.14 (tanda 2); 1.0-9, 1.0-10, 5.5, 5.13 y los README (tanda 3); 1.0-P9, con la actualización transaccional de la CLI (tanda 4). Lo que quedó sin terminar pasó a la 0.9.x (abajo): la 1.0-11 y DP.6 y DP.P. **Publicada por el usuario el 02/12/2026** (`2026-12-03T01:41Z` en npm, `latest`; etiqueta `v0.9.0` sobre `be7890d`); registro en [`docs/historial/plan-0.9.0.md`](../historial/plan-0.9.0.md), «Publicación de la 0.9.0 (registro)».

## 0.9.x: arreglos de la M.20, mejoras y componentes nuevos

**Lo siguiente** (desde el 02/12/2026, con la 0.9.0 publicada): la M.20 del usuario con [`docs/plan/m20-lista.md`](m20-lista.md) (y sus arreglos, la 1.0-12); la 1.0-15 (D1, el borde de los campos); los menores M2 a M5 de accesibilidad de la puerta (`docs/auto/release-0.9.0-2026-12-02.md`); DP.6 y DP.P; y la 1.0-16 (D3, la página de inicio) cuando haya un diseño aprobado. Sin rupturas (D2).

- [~] **1.0-11** (a falta de comprobación del usuario, 02/12/2026; publicada en la 0.9.0 como «parcial», decidido por el usuario: `/docs/accessibility`, enlazada desde Fundamentos e Introducción) Declaración de accesibilidad.
  - Depende de: M.15 (hecha) y la M.20 (la lista, por prioridad: `docs/plan/m20-lista.md`).
  - Objetivo WCAG 2.2 AA; qué se prueba solo (axe en la CI, las pruebas de teclado y ARIA de cada componente, Playwright en tres motores) y qué a mano (NVDA, VoiceOver, teléfonos reales: la M.20), componente por componente, con lo que falta dicho sin rodeos.
  - Se completa con los resultados de la M.20: deja de decir «parcial» y suma lo comprobado a «Cómo se comprueba».
- [ ] **DP.6** y **DP.P** (plantilla de páginas: Blocks, portada y la puerta): pasaron de la 0.9.0 a la 0.9.x al cerrar su puerta (son del sitio, no del paquete). El plan de páginas (DP.0 a DP.5, hechas) pasó entero al historial el 02/12/2026 (`docs/historial/docs-paginas/`: `plan.md`, `auditoria.md`, `ejemplos.md` y `parte-c.md`); su detalle para estas dos, copiado aquí sin cambiar:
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
  - **DP.P** Puerta · Depende de: DP.1 a DP.6. De la tabla de tandas: «todas · La prueba de estructura sin excepciones, Playwright de las 38 páginas y los 7 Blocks, y los presupuestos de bundle sin subir.» Al final de cada tanda (y en la puerta): «Playwright en claro y oscuro (que cada ejemplo corra, que el orden de las secciones sea el de la plantilla y que no haya errores de consola) y la prueba de estructura (DP.0).»
- [ ] **1.0-12** Arreglos de la M.20.
  - Depende de: M.20 (o el bloque que el usuario haya hecho), 1.0-P9.
  - Cada hallazgo del usuario es una subtarea (1.0-12a, 1.0-12b…) con una prueba que falla antes, si se puede automatizar. Sin rupturas (D2, 02/12/2026): si un arreglo necesitara una, el agente para y le pregunta al usuario.
  - Una 0.9.x por tanda de hallazgos (0.9.1, 0.9.2…), con su CHANGELOG.
- [x] **1.0-15** Borde de los campos: oscurecer `--mimi-input` (D1, decidido por el usuario el 02/12/2026: opción 1 de la limitación I3 de la puerta de la 0.9.0, `docs/auto/release-0.9.0-2026-12-02.md`). **Hecha el 07/12/2026** (rama `auto/permisos-gh-2026-12-07`; valores aprobados por el usuario ese día): `oklch(0.65 0.014 292)` en claro (3,10:1) y blanco al 35 % en oscuro (3,22:1); prueba en `theme/contrast.spec.ts`; capturas en `C:\t\capturas\2026-12-07\d1-aplicado\`. El preset `MIMI_THEME_NEUTRAL` no cambió (pendiente de decisión del usuario).
  - Objetivo: que el borde de los campos cumpla WCAG 1.4.11 (hoy, unos 1,4:1).
  - Criterios de hecho:
    - El borde en reposo (`--mimi-input`), ≥ 3:1 frente a `--mimi-background`, en claro y en oscuro.
    - El hover (`--mimi-input-hover`), también ≥ 3:1 y distinguible del reposo.
    - El mismo tono 292 de los grises malva.
    - Una prueba que calcule los contrastes (que falle antes del cambio).
    - Capturas en claro y oscuro, fuera del repo (A10), para que el usuario apruebe el aspecto antes de cerrar la tarea.
    - Al terminar, se quita la limitación de la declaración de accesibilidad (`/docs/accessibility`), y la entrada va al CHANGELOG como cambio visual (no es una ruptura de API).
- [ ] **1.0-16** Rediseño de la página de inicio del sitio (D3, decidido por el usuario el 02/12/2026). Proyecto nuevo de la 0.9.x, sin empezar.
  - Primero, un diseño hecho con el sistema de diseño «Mimi», que aprueba el usuario; después se programa (no antes).
  - Solo la página de inicio del sitio: no toca los componentes (sigue vigente que no hay rediseño de los componentes, 14/11/2026).
  - Depende de: el diseño aprobado por el usuario.
- [ ] **1.0-17** Guía de buenas prácticas (anotada a pedido del usuario el 07/12/2026). Una guía del sitio (plantilla de guías, `app-guide-page`) con lo que conviene hacer al armar pantallas con Mimi, en escritorio y en el teléfono. Sin API nueva: solo documentación.
  - **Escritorio:** una sola ventana modal a la vez (nunca una modal sobre otra); un botón principal por vista; una escala de espacios consistente; la alineación del texto; los tamaños de texto; y los estados vacío, carga y error.
  - **Teléfono:** zonas táctiles de 44 px como mínimo; Sheet desde abajo en vez de Dialog; campos con texto de 16 px para que iOS no haga zoom; nada que dependa solo del hover; la acción principal al alcance del pulgar; y tablas que se convierten en tarjetas.
  - Cada punto con un ejemplo correcto y su motivo, y con lo que Mimi ya hace solo (por ejemplo, el Sheet de los paneles en el teléfono, las áreas táctiles de `md` o el `stack` de Table).
  - La usan los comandos de IA cuando lleguen (`ideas-ia.md`, «Después de la versión estable»).
  - Depende de: —.
- [ ] **1.0-18** `llms.txt` en el sitio (anotada a pedido del usuario el 07/12/2026; era el punto (b) de [`ideas-ia.md`](ideas-ia.md)).
  - `/llms.txt` (el índice) y `/llms-full.txt` (el texto de todas las páginas), generados al compilar desde las configuraciones de las páginas (`DocPage`) y las guías.
  - Un `.md` por página, enlazado desde su HTML con `<link rel="alternate" type="text/markdown">` y `<link rel="describedby">`.
  - Un botón «Copiar como Markdown» en cada página de componente.
  - Sin dependencia nueva sin preguntar (spec 2). Los presupuestos del sitio no se suben sin el usuario (spec 10).
  - Depende de: —.
- [ ] **1.0-19** Avisos en modo desarrollo (anotada a pedido del usuario el 07/12/2026; tarea posterior a la 1.0-17). Avisos en la consola, solo con `isDevMode()`, cuando el uso va contra la guía; por ejemplo, abrir una modal sobre otra. Sin cambiar el comportamiento ni la API, y sin código en producción (se comprueba con el bundle).
  - Depende de: 1.0-17.
- También pueden salir en una 0.9.x, sin prisa y sin API nueva: **M.22** (en `mantenimiento.md`), **5.12** y **5.14** (en `plataforma.md`). (Desde el 02/12/2026, D4 y D6: la M.5 va dentro de la M.20; M.7, M.10 y 0.1.1-3 se quitaron.)

## Antes de la 1.0: revisión final del usuario

(Hasta el 02/12/2026, «0.9.9: revisión final del usuario». Con D2, la 0.9.9 es una 0.9.x más, y esta revisión va en la última 0.9.x antes de la 1.0, cuando el usuario fije la fecha.)

- [ ] **1.0-13** Revisión final del usuario, antes de la 1.0.
  - Depende de: 1.0-12, M.20, y la fecha de la 1.0 que decida el usuario.
  - El usuario revisa todas las decisiones por defecto que siguen «pendientes de revisión» (`docs/auto/decisiones-por-defecto.md`; lo pide la M.20, «antes de la 1.0»; hasta D2 decía «antes de la 0.9.9»), la API congelada (`docs/spec/api-1.0.md`), el sitio y la declaración de accesibilidad.
  - El agente hace los arreglos que pida (sin rupturas, D2) y esa 0.9.x sale como candidata a 1.0: si después no aparece nada, la 1.0.0 es esa versión con otro número.

## 1.0.0: lanzamiento

- [ ] **1.0-14** Lanzamiento de la 1.0.0, en la fecha que decida el usuario (D2, 02/12/2026).
  - Depende de: 1.0-13.
  - Versión 1.0.0; el CHANGELOG con «Compatibilidad desde la 1.0.0» (spec 12); la política visible en el sitio (instalación o una página «Versiones»); `/cerrar-grupo` comprueba desde aquí que no hay rupturas sin obsoleto.
  - El usuario publica (npm, etiqueta, release, despliegue) y decide el anuncio (y si la 5.6, el inglés, va antes).

## Hechas (antes del plan hasta la 1.0)

**Pasan a la M.28 (v0.8.0)** (16/11/2026): con la política de rupturas y obsoletos del usuario (spec 12, «Rupturas y obsoletos»), antes de la 1.0.0 no se mantienen obsoletos, así que las cuatro se hicieron en la M.28 (`docs/historial/mantenimiento.md` desde el 02/12/2026) y no esperaron a la 1.0. Los IDs no se reutilizan.

- [x] 1.0-1 (→ M.28, hecha el 16/11/2026) Quitar alias destructive-soft → destructive-ring y renombrar destructive-soft-bg → destructive-soft. Antes, la nota de versión pide buscar `destructive-soft` en el proyecto y cambiarlo a `destructive-ring` (el código copiado con `ring-destructive-soft` seguiría compilando con otro color, sin error); `mimi update` (5.4) avisa si encuentra esa clase.
- [x] 1.0-2 (→ M.28, hecha el 16/11/2026) Quitar los atajos de variante de Button y Badge (`variant="default|secondary|destructive"`): en la nota de versión, `variant="destructive"` → `tone="danger"`, `variant="secondary"` → `tone="secondary"` y `variant="default"` se borra; y los selectores CSS propios sobre `[data-variant="destructive"]` → `[data-tone="danger"]` (spec 12).
- [x] 1.0-3 (→ M.28, hecha el 16/11/2026) Dejar de aceptar `"style": "vivid"` en `mimi.json` como sinónimo de `"mimi"` (la 0.1.0 lo escribe; spec 12). Decidir entonces si la CLI lo corrige al leerlo o si avisa.
- [x] 1.0-4 (→ M.28, hecha el 16/11/2026) Quitar los nombres de tokens de la 0.1.0 (spec 12): `--mimi-btn-padding-x` y `components.button.paddingX`, `--mimi-input-padding-x` y `components.input.paddingX`, `--mimi-input-placeholder-color` y `components.input.placeholderColor`, y `radii.badge` (queda `components.badge.radius`), con sus avisos de `provideMimiTheme`.

## Después de la 1.0.0

- **Grupo 5** (`docs/plan/grupo-5.md`) y **Mimi Effects** (`docs/plan/mimi-effects.md`): decidido por el usuario el 23/11/2026. Sin orden fijo; primero lo que pidan los usuarios.
- **Plataforma** (`docs/plan/plataforma.md`): 5.1 schematic `theme`, 5.6 inglés y 5.9 su selector, 5.8 buscador ⌘K, 5.10 navegación del header, 5.15 Badge interactivo y 5.18 migraciones con `ng update` (5.3 y 5.4 se quitaron el 02/12/2026, D4).
- **Ideas con IA** ([`ideas-ia.md`](ideas-ia.md), sin versión ni tareas): el bloque de `AGENTS.md` que escribe la CLI, `llms.txt`, el plugin de Claude Code «mimi» y, más adelante, un servidor MCP.
- Lo que el inventario de la puerta anotó para después y no está en ninguna tarea: rendimiento en ejecución (Data Table y Tree con miles de filas, listas largas en Select y Combobox, Lighthouse) y el menú de desbordamiento de Toolbar. Se crean como tareas cuando se trabajen.
