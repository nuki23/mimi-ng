# Plan: Grupo 5

[← Índice del plan](../plan.md)

## Grupo 5 → cualquier 0.9.x (según lo que pidan los usuarios)

Prioridad según lo que pidan los usuarios. Sin orden fijo. Revisado en la G2.P: sigue sin versión (decidido por el usuario el 05/11/2026, opción (a)). Decidido por el usuario el 23/11/2026 (la G4.P lo dejaba a su decisión): después de la 1.0.0, en versiones menores de la 1.x. **Cambiado por el usuario el 07/12/2026 (D9, `docs/plan/version-1.0.md`):** cada componente puede entrar en **cualquier 0.9.x**, sin orden fijo y **sin rupturas** (D2: agregar un componente no rompe nada; si uno necesitara cambiar algo publicado, el agente para y pregunta). Dependencias de la spec 4 (tabla del Grupo 5).

**Diseño:** cada uno, con el sistema de diseño «Mimi» y aprobado por el usuario antes de programarlo (D8, 02/12/2026). Hasta el 02/12/2026 citaban los diseños viejos de Claude Design (`F5 Dashboard y Media` y, la G5.2, `F3 Combobox Fechas Hora`), que se quitaron del repo. **Cambiado por el usuario el 14/12/2026 (D14) para las tandas A y B:** sin diseño aprobado, cada componente parte del código existente (tokens, estados de `field-styles.ts` y componentes parecidos); colores, radios y sombras, solo de tokens; si falta uno, una variable del componente con respaldo a un token existente, como decisión por defecto (A3).

**Diseño de la tanda B (aprobado por el usuario el 14/12/2026):** [`docs/diseno/componentes-nuevos.md`](../diseno/componentes-nuevos.md). Desde ese día, las tareas G5.1, G5.4 y G5.5 siguen ese diseño (no la regla «sin diseño aprobado» de la tanda A); los arreglos de la tanda A que pidió el usuario al revisarla son las M.39 a M.42 (`mantenimiento.md`).

**Tandas (D14, decidido por el usuario el 14/12/2026):**

- **Tanda A, formularios** (rama `auto/componentes-a-2026-12-14`), en este orden: G5.9 Empty, G5.10 Button Group, G5.11 Radio Group, G5.12 Scroll Area, G5.2 Time Picker, G5.8 Rating, G5.13 la guía «Formularios» y la M.38 (CI).
- **Tanda B, después:** G5.1 Sidebar, G5.5 Timeline y G5.4 Image Preview.
- **Al terminar las dos tandas se publica la 0.9.4.**
- **Quitadas:** la G5.7 Hover Card (solo se abre con el puntero: no sirve en el teléfono ni con el teclado; Popover y Tooltip lo cubren) y la G5.3 Carousel (hay librerías; se reconsidera después de la 1.0). Sus IDs no se reutilizan.
- **La G5.6 Resizable pasa a después de la 1.0.**

**Reglas comunes de las tandas A y B (D14):** el protocolo de `/componente` (spec primero, registro de la CLI, página con la plantilla y su traducción `.page.en.ts`, ejemplos de 80 líneas como máximo, pruebas, axe en claro y oscuro); los controles, con `FormValueControl` y una prueba con Signal Forms, Reactive Forms y `ngModel`; accesibilidad según la APG, con pruebas de teclado y ARIA; los textos visibles, con `MIMI_<NOMBRE>_TEXT` y su `_ES`; sin dependencias nuevas y sin rupturas; los presupuestos no se suben (si el CSS global pasa el aviso de 180 kB pero no el error, se sigue y se informa cuánto suma cada componente).

- [x] G5.1 Sidebar de dashboard (tanda B, rama `auto/componentes-b-2026-12-15`; **hecha el 15/12/2026**, informe `docs/auto/componentes-b-2026-12-15.md`; decidido por defecto (15/12/2026), pendiente de revisión del usuario: su fila en `docs/auto/decisiones-por-defecto.md`).
  - Depende de: G4.2 (Sheet, en móvil), G1.2 (Tooltip, hecha)
  - Diseño: [`docs/diseno/componentes-nuevos.md`](../diseno/componentes-nuevos.md), «Sidebar de dashboard» (aprobado por el usuario el 14/12/2026).
  - Plegable (solo íconos al plegar, con tooltip), grupos con título, insignias, el elemento activo (`aria-current`) y el usuario al pie con menú; en el teléfono, como Sheet. Teclado y foco según la APG.
- [x] G5.2 Time Picker (tanda A; **hecha el 14/12/2026**, informe `docs/auto/componentes-a-2026-12-14.md`; decidido por defecto (14/12/2026), pendiente de revisión del usuario: su fila en `docs/auto/decisiones-por-defecto.md`).
  - Depende de: G1.1 (Popover, hecha)
  - Coherente con Date Picker: el mismo disparador y el mismo panel, el mismo `size`. `FormValueControl`.
- [x] G5.3 Carousel: **quitada el 14/12/2026** (D14), sin hacer. Hay librerías; se reconsidera después de la 1.0.
- [x] G5.4 Image Preview (lightbox con zoom) (tanda B, rama `auto/componentes-b-2026-12-15`; **hecha el 15/12/2026**, informe `docs/auto/componentes-b-2026-12-15.md`).
  - Depende de: G1.6 (Dialog, hecha)
  - Diseño: [`docs/diseno/componentes-nuevos.md`](../diseno/componentes-nuevos.md), «Image Preview» (aprobado por el usuario el 14/12/2026).
  - Galería de miniaturas y visor con anterior / siguiente, contador, Esc para cerrar, foco atrapado y devuelto, flechas del teclado y fondo con `--mimi-overlay-blur`; las animaciones de Dialog. Sin dependencias nuevas.
- [x] G5.5 Timeline (tanda B, rama `auto/componentes-b-2026-12-15`; **hecha el 15/12/2026**, informe `docs/auto/componentes-b-2026-12-15.md`; decidido por defecto (15/12/2026), pendiente de revisión del usuario: `border-strong` del diseño → `--mimi-input`, su fila en `docs/auto/decisiones-por-defecto.md`).
  - Diseño: [`docs/diseno/componentes-nuevos.md`](../diseno/componentes-nuevos.md), «Timeline» (aprobado por el usuario el 14/12/2026).
  - Los dos usos del diseño: seguimiento de un pedido (hecho, actual y por venir, con fecha) y actividad (avatar o ícono, texto y hora). Lista semántica (`ol` / `li`).
- [ ] G5.6 Resizable · **después de la 1.0** (D14).
- [x] G5.7 Hover Card: **quitada el 14/12/2026** (D14), sin hacer. Solo se abre con el puntero; Popover y Tooltip lo cubren.
- [x] G5.8 Rating (tanda A; **hecha el 14/12/2026**, informe `docs/auto/componentes-a-2026-12-14.md`; decidido por defecto (14/12/2026), pendiente de revisión del usuario: su fila en `docs/auto/decisiones-por-defecto.md`).
  - Depende de: — (spec 4: `FormValueControl`)
  - El patrón de la APG que corresponda (un grupo de radios); solo lectura y editable; `sm`, `md` y `lg`.
- [x] G5.9 Empty (tanda A; **hecha el 14/12/2026**, informe `docs/auto/componentes-a-2026-12-14.md`; decidido por defecto (14/12/2026), pendiente de revisión del usuario: su fila en `docs/auto/decisiones-por-defecto.md`). `mimi-empty`: estado vacío general.
  - Ícono o imagen (`[mimiEmptyIcon]` o contenido), título, descripción y acciones, como ranuras; variante normal y con borde punteado; `size` (`MimiSized`).
  - Ejemplos: tabla vacía, sin resultados de búsqueda, error al cargar y sin permisos.
  - Sin cambiar Data Table, Table ni Tree (usarlo dentro de ellos sería otra tarea, sin ruptura).
- [x] G5.10 Button Group (tanda A; **hecha el 14/12/2026**, informe `docs/auto/componentes-a-2026-12-14.md`; decidido por defecto (14/12/2026), pendiente de revisión del usuario: su fila en `docs/auto/decisiones-por-defecto.md`). `[mimiButtonGroup]`, directiva sobre el elemento del usuario.
  - Junta Buttons de Mimi en una fila o una columna (`orientation`), con los bordes y las esquinas pegados, `role="group"` y su nombre.
  - Funciona con el disparador de un Dropdown Menu al lado (el botón con flecha).
  - La página explica la diferencia con Toggle Group (acciones frente a elegir).
- [x] G5.11 Radio Group (tanda A; **hecha el 14/12/2026**, informe `docs/auto/componentes-a-2026-12-14.md`; decidido por defecto (14/12/2026), pendiente de revisión del usuario: su fila en `docs/auto/decisiones-por-defecto.md`). `mimi-radio-group` y sus ítems.
  - El patrón Radio Group de la APG: una sola parada de Tab; las flechas mueven y eligen.
  - Dos variantes: `list` (círculo, etiqueta y descripción opcional) y `card` (cada opción es una tarjeta seleccionable con ícono, título y texto; la elegida con borde primary y su marca).
  - Orientación vertical y horizontal; deshabilitado por grupo y por ítem; error con `data-invalid`. `FormValueControl`.
  - Ejemplos: plan de suscripción (`card`), método de envío (`list`) y en un formulario con validación.
- [x] G5.12 Scroll Area (tanda A; **hecha el 14/12/2026**, informe `docs/auto/componentes-a-2026-12-14.md`; decidido por defecto (14/12/2026), pendiente de revisión del usuario: su fila en `docs/auto/decisiones-por-defecto.md`). `[mimiScrollArea]`, directiva.
  - La barra de desplazamiento **nativa** con el estilo de Mimi, con variables nuevas del tema (`--mimi-scrollbar-thumb`, `--mimi-scrollbar-track`, `--mimi-scrollbar-size`, con respaldo a tokens existentes): `scrollbar-color` y `scrollbar-width`, y `::-webkit-scrollbar` donde haga falta (documentar qué soporta Safari).
  - Opcional: sombras en los bordes cuando hay más contenido (sin JavaScript si se puede; si no, lo mínimo).
  - Accesibilidad: se enfoca solo si desborda (como el arreglo M2) y lleva nombre si es una región. Sin barra falsa en JavaScript.
- [x] G5.13 Guía «Formularios» (tanda A; solo el sitio, `app-guide-page`, en español e inglés; **hecha el 14/12/2026**, informe `docs/auto/componentes-a-2026-12-14.md`; decidido por defecto (14/12/2026), pendiente de revisión del usuario: su fila en `docs/auto/decisiones-por-defecto.md`).
  - Ejemplos completos: inicio de sesión; registro con validación (la contraseña que coincide); dirección (campos que dependen de otros, con Select y Combobox); una lista de ítems que se agregan y se quitan; y uno con Radio Group en tarjetas.
  - Cada ejemplo en dos versiones, Signal Forms y Reactive Forms, con lo que ya ofrece la plantilla (por ejemplo, `files`). Si hace falta una pieza nueva en la plantilla (pestañas Signal/Reactive), pequeña, con su prueba y documentada en `docs/spec/plantilla-pagina.md`.
  - Enlazada desde «Formularios» de Fundamentos.
