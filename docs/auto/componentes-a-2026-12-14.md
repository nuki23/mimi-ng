# Tanda A de componentes nuevos: formularios (D14) — 14/12/2026

Rama `auto/componentes-a-2026-12-14`, desde `main` en `b861da3` (la fusión del PR #41, el inglés). Modo autónomo. Un commit por tarea y **un solo push al terminar** (A5, desde el 14/12/2026). **No se abrió ningún PR, no se publicó nada y no se etiquetó nada.**

## Resumen

_(Se completa al terminar la tanda.)_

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
