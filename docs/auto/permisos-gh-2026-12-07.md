# Permisos de `gh` (rama `auto/permisos-gh-2026-12-07`)

Modo autónomo, 07/12/2026. Desde `main` en `a40991f` (la fusión del PR #33), con Node 24.18.0. Decisión del usuario del 07/12/2026: `gh` está instalado y Claude Code lo usa; se prohíbe lo peligroso.

## Plan breve (A2)

1. Reglas `deny` de `gh` en `.claude/settings.json`, en las dos formas.
2. Prueba que lo comprueba, que falle antes del paso 1.
3. Una regla en el modo autónomo de `CLAUDE.md`.

## 1. `.claude/settings.json` (`42196fb`)

**Desviación del protocolo (explícita):** el archivo está protegido por `Edit(/.claude/settings.json)` en `deny` y CLAUDE.md (A8) dice que lo cambia el usuario. No se esquivó: Claude preparó el texto exacto y **el usuario lo pegó** (en dos tandas: primero las reglas `Bash(...)`; la prueba señaló que faltaban las de `PowerShell(...)` y las agregó). El commit lo hizo Claude, con `git add` de esa ruta.

## 2. Prueba (`c25467e`)

`apps/docs/src/app/permissions.spec.ts` (no había ninguna prueba que leyera `.claude/settings.json`; sigue el patrón de `agents.spec.ts`). Comprueba cada regla de `gh` en `deny` en las dos formas, `gh api *` en `ask` en las dos formas, nada de `gh` en `allow`, y que toda regla de `gh` en `deny` y en `ask` tiene su pareja en la otra forma.

- Antes del paso 1: **33 fallan**, 5 pasan (las dos reglas que ya estaban, el `ask`, el `allow` y la pareja de formas).
- Con solo las reglas `Bash(...)` pegadas: 34 fallan (las 33 de PowerShell y la de la pareja de formas).
- Con las dos formas: **38 de 38 verdes**.

## 3. `CLAUDE.md` (`b72b5d5`)

Regla nueva **A11. `gh`** en «Modo autónomo»: se puede leer el estado de los PR y de la CI (`gh pr view/checks/list`, `gh run list/view/watch` con el límite de A9), siempre como `gh …` y no por su ruta completa; abrir, fusionar o cerrar PR, publicar, borrar o cambiar el repo, y tocar secretos, workflows o la cuenta lo hace siempre el usuario.

## Reglas de `gh` (lista final)

Cada una está en `deny` como `Bash(<regla>)` y como `PowerShell(<regla>)`.

| Grupo                  | Reglas en `deny`                                                                                                                 |
| ---------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| Ya estaban             | `gh release *`, `gh pr merge*`                                                                                                   |
| Repo                   | `gh repo delete*`, `gh repo edit*`, `gh repo rename*`, `gh repo archive*`, `gh repo unarchive*`, `gh repo set-default*`          |
| Secretos y variables   | `gh secret*`, `gh variable*`                                                                                                     |
| Workflows y Actions    | `gh workflow enable*`, `gh workflow disable*`, `gh cache delete*`                                                                |
| Cuenta                 | `gh auth token*`, `gh auth logout*`, `gh auth refresh*`, `gh auth setup-git*`, `gh ssh-key*`, `gh gpg-key*`                      |
| Extensiones y alias    | `gh extension*`, `gh alias*`                                                                                                     |
| PR, issues y etiquetas | `gh pr close*`, `gh pr reopen*`, `gh pr ready*`, `gh pr edit*`, `gh issue delete*`, `gh issue transfer*`, `gh label delete*`     |
| `gh api` que escribe   | `gh api *-X*`, `gh api *--method*`, `gh api *-f*`, `gh api *-F*`, `gh api *--field*`, `gh api *--raw-field*`, `gh api *--input*` |

En `ask`: `gh api *` (lo de solo lectura). En `allow`: nada de `gh`; `gh pr view/checks/list` y `gh run list/view/watch` siguen con el comportamiento por defecto.

## Comprobaciones

| Comprobación          | Resultado                                                                                                       |
| --------------------- | --------------------------------------------------------------------------------------------------------------- |
| `pnpm format:check`   | verde (código 0)                                                                                                |
| `permissions.spec.ts` | 38/38 verdes (antes del paso 1, 33 en rojo)                                                                     |
| `pnpm test`           | docs 648 y ui-core 1271 verdes; CLI: 1 fallo por tiempo (ver alertas); `pnpm test:cli` repetido: 223/223 verdes |
| `pnpm build`          | no se corrió: ningún archivo del sitio ni de los paquetes cambió (lo corre la CI)                               |

## Alertas para el revisor

- **Sin choques** con las reglas que ya había ni con lo que se usa en el modo autónomo (`gh run list/view/watch`, `gh pr view/checks/list`). `deny` gana a `ask`, así que `gh api` con una opción de escritura queda prohibido aunque `gh api *` pida permiso.
- **Bloquea de más, no de menos:** `gh api *-f*` y `*-F*` también prohíben un `gh api` de lectura si `-f` o `-F` aparecen en cualquier parte del comando (un filtro `--jq`, una ruta). Se deja así, como se pidió.
- **Las reglas miran el texto del comando:** no atrapan `gh` llamado por su ruta completa (`"/c/Program Files/GitHub CLI/gh.exe" …`, como se hizo en la sesión anterior, cuando `gh` aún no estaba en el PATH) ni `& "…gh.exe"` en PowerShell. Por eso A11 obliga a llamarlo `gh …`.
- `pnpm test` completo dio un fallo en la CLI: `init.spec.ts`, «proyecto limpio…», superó los 5 s del límite por prueba con las tres suites en marcha a la vez. No se tocó la CLI; repetido solo (`pnpm test:cli`), 223/223 verdes. La CI lo vuelve a correr.

## Archivos

- Paso 1: `.claude/settings.json` (66 líneas nuevas, pegadas por el usuario).
- Paso 2: `apps/docs/src/app/permissions.spec.ts` (nueva).
- Paso 3: `CLAUDE.md`.
- Este informe.

## CI

Workflow «CI» sobre `f1d6a0d` (el commit del informe, con los tres pasos; run 47869926453, push sin PR), esperado con `gh run list` cada 45 s y tope de 10 min (A9), sin procesos de fondo: **verde** en 6 min 50 s (16:43–16:50 UTC). Los siete trabajos en `success`, con sus nombres sin cambios (« · rama» por ser un push sin PR):

| Trabajo                              | Resultado | Duración |
| ------------------------------------ | --------- | -------: |
| ¿Corre la CI?                        | success   |      3 s |
| Formato y build · rama               | success   |  1,1 min |
| Pruebas (docs, ui-core y CLI) · rama | success   |  1,5 min |
| Playwright (chromium) · rama         | success   |  3,7 min |
| Playwright (firefox) · rama          | success   |  3,2 min |
| Playwright (webkit) · rama           | success   |  4,4 min |
| Playwright (android) · rama          | success   |  5,1 min |
| Playwright (iphone) · rama           | success   |  5,6 min |

Las pruebas de la CLI, incluida `init.spec.ts`, pasaron en la CI. El iPhone, que en la rama anterior tardaba unos 8 min con el contenedor, aquí tardó 5,6.

---

# Segunda parte: ideas, tamaños `sm` y mantenimiento (07/12/2026)

Misma rama, a pedido del usuario: tres tareas más, sin PR ni fusión (el usuario abre un solo PR con toda la rama). Sin rupturas (D2).

## Commits de esta parte

| Commit    | Qué                                                                                  |
| --------- | ------------------------------------------------------------------------------------ |
| `f69f777` | Tarea 1: ideas «Después de la versión estable»; tareas 1.0-17, 1.0-18, 1.0-19 y M.32 |
| `459371f` | Tarea 3, M2: las regiones de tabla del sitio solo se enfocan si desbordan            |
| `5d58070` | Tarea 3, M4: h1, encabezados de tabla y código del sitio en `rem`                    |
| (este)    | El informe                                                                           |

## Tarea 1: ideas y tareas nuevas (solo documentación)

- `docs/plan/ideas-ia.md`, sección **«Después de la versión estable»**: temas (generador desde una semilla de color, radio y fuente; 5 estilos base; `/mimi:theme`; el repo aparte «mimi-studio» con modo web y modo local, que vive en la máquina del usuario y no se sube al proyecto; un servidor MCP más adelante), comandos de IA (`/mimi:component`, `/mimi:page`, `/mimi:review` con la guía de buenas prácticas) y la **propuesta de instalación**, marcada «propuesta, se decide al llegar a esto» (`ng add` ofrece el bloque de `AGENTS.md` con «sí» por defecto; `llms.txt` siempre publicado; el plugin recomendado, no instalado; MCP opcional). El punto (b) remite a la 1.0-18.
- `docs/plan/version-1.0.md` (0.9.x), con su línea en `docs/plan.md`:
  - **1.0-17** Guía de buenas prácticas, escritorio y teléfono, con todos los puntos pedidos.
  - **1.0-18** `llms.txt` en el sitio: `/llms.txt`, `/llms-full.txt`, un `.md` por página con `rel="alternate" type="text/markdown"` y `rel="describedby"`, y «Copiar como Markdown» en cada página de componente.
  - **1.0-19** Avisos en modo desarrollo (por ejemplo, una modal sobre otra), después de la 1.0-17.
- `docs/plan/mantenimiento.md`: **M.32**, `init.spec.ts` de la CLI pasa del límite de 5 s con todas las pruebas a la vez. Solo anotada. (Se volvió a ver en esta parte: `pnpm test` completo, el mismo fallo; `pnpm test:cli` solo, 223/223.)

## Tarea 2: tamaños `sm` (solo lectura)

Leído del código de `packages/ui-core/src/lib` y de `theme/theme-base.css` (la escala `[data-size='sm']` y `:root, [data-size='md']`, líneas 289 a 448). Cómo funciona: casi todos los componentes reciben `size` (`sm | md | lg`) por la directiva `MimiSized` (`hostDirectives: [{ directive: MimiSized, inputs: ['size'] }]`), que pone `data-size`; el tema cambia las variables. Sin `size`, heredan el `mimiSize` del contenedor o `md`. **El radio no cambia con el tamaño en ningún componente** (ninguna variable de radio está en la escala). Con el dedo (`pointer: coarse`), `--mimi-control-height` pasa de 2.5rem a 2.75rem (solo `md`; `sm` y `lg` no cambian).

Variables comunes: `--mimi-size-height` (sm `--mimi-control-height-sm` = 2rem; md `--mimi-control-height` = 2.5rem), `--mimi-size-px` (sm 0.75rem; md 1rem), `--mimi-size-text` (sm 0.8125rem; md 0.875rem), `--mimi-radius` = 0.75rem, `--mimi-radius-sm` = min(calc(var(--mimi-radius) / 2), 6px), `--mimi-radius-card` = min(calc(var(--mimi-radius) + 4px), 24px).

| Componente    | ¿`sm`? | Entrada y valores                                                    | `sm` (alto · relleno horizontal · letra · radio)                                                                                                                            | `md`, por defecto (alto · relleno · letra · radio)                                         |
| ------------- | ------ | -------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| Button        | sí     | `size`: `sm \| md \| lg \| icon` (`MimiButtonSize`)                  | `--mimi-button-h` → 2rem · `--mimi-button-px-s` → `--mimi-size-px` 0.75rem · `--mimi-button-text` → 0.8125rem · `--mimi-button-radius` → `--mimi-radius` 0.75rem            | 2.5rem (2.75rem con el dedo) · 1rem · 0.875rem · 0.75rem                                   |
| Input         | sí     | `size`: `sm \| md \| lg` (`MimiInputSize`)                           | `--mimi-input-h` → 2rem · `--mimi-input-px` 0.75rem (no cambia) · `--mimi-input-text` → 0.8125rem · `--mimi-input-radius` → 0.75rem                                         | 2.5rem · 0.75rem · 0.875rem · 0.75rem                                                      |
| Textarea      | sí     | `size` (`MimiSized`)                                                 | alto mínimo `--mimi-input-h` → 2rem · 0.75rem · **0.875rem** (`--mimi-input-font-size`: no baja en `sm`, a diferencia de Input) · `--mimi-textarea-radius` → 0.75rem        | 2.5rem · 0.75rem · 0.875rem · 0.75rem                                                      |
| Select        | sí     | `size` (`MimiSized`)                                                 | `--mimi-select-height` → `--mimi-size-height` 2rem · `pl-3`/`pr-2.5` (0.75/0.625rem, fijo) · `text-sm` 0.875rem (fijo) · `--mimi-select-radius` → 0.75rem                   | 2.5rem · 0.75/0.625rem · 0.875rem · 0.75rem                                                |
| Combobox      | sí     | `size` (`MimiSized`)                                                 | `--mimi-combobox-height` → 2rem · `px-3` 0.75rem · `text-sm` 0.875rem · `--mimi-combobox-radius` → 0.75rem                                                                  | 2.5rem · 0.75rem · 0.875rem · 0.75rem                                                      |
| Number Input  | sí     | `size` (`MimiSized`)                                                 | `--mimi-number-input-height` → 2rem · `--mimi-number-input-px` 4px · `text-sm` · `--mimi-number-input-radius` → 0.75rem                                                     | 2.5rem · 4px · 0.875rem · 0.75rem                                                          |
| Password      | sí     | `size` (`MimiSized`)                                                 | `--mimi-input-h` → 2rem · `ps-3` 0.75rem · letra **NO VERIFICADO** · `--mimi-input-radius` → 0.75rem                                                                        | 2.5rem · 0.75rem · NO VERIFICADO · 0.75rem                                                 |
| Input Mask    | sí     | `size` (`MimiSized`)                                                 | `--mimi-input-h` → 2rem · `px-3` · `text-sm` · `--mimi-input-radius` → 0.75rem                                                                                              | 2.5rem · 0.75rem · 0.875rem · 0.75rem                                                      |
| Tags Input    | sí     | `size` (`MimiSized`)                                                 | alto mínimo `--mimi-input-h` → 2rem · `--mimi-tags-input-padding` 5px 10px 5px 6px (fijo) · `text-sm` · 0.75rem                                                             | 2.5rem · igual · 0.875rem · 0.75rem                                                        |
| Date Picker   | sí     | `size` (`MimiSized`)                                                 | `--mimi-size-height` 2rem · `px-3` · `text-sm` · `--mimi-input-radius` → 0.75rem                                                                                            | 2.5rem · 0.75rem · 0.875rem · 0.75rem                                                      |
| Date Range    | sí     | `size` (`MimiSized`)                                                 | **NO VERIFICADO** (su archivo no tiene clase de alto propia)                                                                                                                | NO VERIFICADO                                                                              |
| Color Picker  | sí     | `size` (`MimiSized`)                                                 | `--mimi-size-height` 2rem · `px-3` · `text-sm` · `--mimi-input-radius` → 0.75rem                                                                                            | 2.5rem · 0.75rem · 0.875rem · 0.75rem                                                      |
| Badge         | sí     | `size` (`MimiSized`)                                                 | `--mimi-badge-h` 18px · `--mimi-badge-px-s` 0.5rem · `--mimi-badge-font-size` 0.75rem (no cambia) · `rounded-badge` / `rounded-full` (cuál, **NO VERIFICADO**)              | 22px · 0.625rem · 0.75rem · igual                                                          |
| Chip          | sí     | `size` (`MimiSized`)                                                 | `--mimi-chip-h` 22px · relleno **NO VERIFICADO** · `--mimi-chip-text` 0.75rem · `--mimi-chip-radius` → `--mimi-badge-radius` → 999px                                        | 26px · NO VERIFICADO · 0.8125rem · 999px                                                   |
| Toggle Group  | sí     | `size` (`MimiSized`)                                                 | `--mimi-toggle-group-h` 28px · `--mimi-toggle-group-px` 10px · `--mimi-toggle-group-font-size` 0.84375rem (no cambia) · `--mimi-toggle-group-radius` → `--mimi-radius`      | 32px · 12px · 0.84375rem · igual                                                           |
| Tabs          | sí     | `size` (`MimiSized`)                                                 | subrayada `--mimi-tabs-h-u` 36px, píldora `--mimi-tabs-h-p` 30px · relleno **NO VERIFICADO** · píldora 0.78125rem, subrayada `--mimi-size-text` 0.8125rem · `--mimi-radius` | 44px / 34px · NO VERIFICADO · 0.84375rem / 0.875rem · igual                                |
| Avatar        | sí     | `size`: `sm \| md \| lg` (`MimiAvatarSize`)                          | `--mimi-avatar-s` 2rem (cuadrado) · — · `--mimi-avatar-text` 0.75rem · `--mimi-avatar-radius` → círculo                                                                     | 2.5rem · — · 0.875rem · círculo                                                            |
| Checkbox      | sí     | `size` (`MimiSized`)                                                 | caja `--mimi-checkbox-s` 0.875rem · — · etiqueta `--mimi-size-text` 0.8125rem · `--mimi-checkbox-radius` → `--mimi-radius-sm`                                               | 1rem · — · 0.875rem · igual                                                                |
| Switch        | sí     | `size` (`MimiSized`)                                                 | `--mimi-switch-h` 1.125rem × `--mimi-switch-w` 2rem · — · etiqueta 0.8125rem · círculo                                                                                      | 1.25rem × 2.25rem · — · 0.875rem · círculo                                                 |
| Pagination    | sí     | `size` (`MimiSized`)                                                 | botón `--mimi-pagination-item-size` → `--mimi-size-height` 2rem · — · `--mimi-size-text` 0.8125rem · círculo                                                                | 2.5rem · — · 0.875rem · círculo                                                            |
| Toolbar       | sí     | `size` (`MimiSized`)                                                 | `--mimi-toolbar-item-s` 32px (ícono 16px) · — · — · círculo                                                                                                                 | 40px (ícono 18px) · — · — · círculo                                                        |
| Menu          | sí     | `size`: `sm \| md \| lg \| null`                                     | fila `--mimi-menu-item-h` 28px · relleno **NO VERIFICADO** · `--mimi-menu-text` 0.8125rem · `--mimi-menu-item-radius` → `--mimi-radius-sm`                                  | 32px · NO VERIFICADO · 0.875rem · igual                                                    |
| Dropdown Menu | sí     | `size` (`MimiSized`)                                                 | las variables de Menu (**NO VERIFICADO** que use las mismas clases)                                                                                                         | NO VERIFICADO                                                                              |
| Context Menu  | sí     | `size` (`MimiSized`)                                                 | igual que Dropdown Menu (**NO VERIFICADO**)                                                                                                                                 | NO VERIFICADO                                                                              |
| Command       | sí     | `size` (`MimiSized`)                                                 | campo `--mimi-command-input-h` 44px, fila `--mimi-command-item-h` 34px · relleno **NO VERIFICADO** · `--mimi-command-text` 0.875rem · `--mimi-radius-card`                  | 52px / 40px · NO VERIFICADO · 0.9375rem · igual                                            |
| Table         | sí     | `size` (`MimiSized`)                                                 | fila `--mimi-table-row-h` 34px, cabecera `--mimi-table-head-h` 32px · `--mimi-table-cell-px` 10px (no cambia) · `--mimi-table-text` 0.75rem · `rounded-card`                | 42px / 38px · 10px · 0.8125rem · igual                                                     |
| Data Table    | sí     | `size` (`MimiSized`; además `density`)                               | las de Table                                                                                                                                                                | las de Table                                                                               |
| Tree          | sí     | `size` (`MimiSized`)                                                 | fila `--mimi-tree-row-h` 28px · — · `--mimi-tree-text` 0.78125rem · fila `--mimi-tree-row-radius` → `--mimi-radius-sm`                                                      | 32px · — · 0.84375rem · igual                                                              |
| Tooltip       | sí     | `size` (`MimiSize \| null`) y `mimiTooltipSize` en la directiva      | — · `--mimi-tooltip-px` 8px · `--mimi-tooltip-text` 0.71875rem · `--mimi-tooltip-radius` 8px                                                                                | — · 10px · 0.78125rem · 8px                                                                |
| Popover       | sí     | `size` (`MimiSized`)                                                 | ancho `--mimi-popover-w` 260px                                                                                                                                              | 300px                                                                                      |
| Toast         | sí     | `size` en la configuración y en cada aviso                           | alto mínimo `--mimi-toast-min-h` 48px · `--mimi-toast-pl` 0.75rem · título 0.8125rem, texto 0.75rem · `--mimi-toast-radius` → `--mimi-radius`; ancho 288px                  | 68px · 0.875rem · 0.875 / 0.78125rem · igual; 340px                                        |
| Card          | sí     | `size` (`MimiSized`)                                                 | — · `--mimi-card-p` 1rem (hueco 0.75rem) · — · `--mimi-card-radius` → `--mimi-radius-card`                                                                                  | — · 1.5rem (1rem) · — · igual                                                              |
| Accordion     | sí     | `size` (`MimiSized`)                                                 | `--mimi-accordion-h` 44px · `--mimi-accordion-px` 0.75rem · 0.84375rem · `--mimi-accordion-radius` → `--mimi-radius-card`                                                   | 52px · 1rem · 0.90625rem · igual                                                           |
| Stepper       | sí     | `size` (`MimiSized`)                                                 | círculo `--mimi-stepper-s` 28px · — · `--mimi-stepper-text` 0.78125rem · círculo                                                                                            | 32px · — · 0.8125rem · círculo                                                             |
| Slider        | sí     | `size` (`MimiSized`)                                                 | pista `--mimi-slider-h` 4px, tirador 16px · — · — · círculo                                                                                                                 | 6px, 20px · — · — · círculo                                                                |
| Input OTP     | sí     | `size` (`MimiSized`)                                                 | casilla `--mimi-otp-h` 46px × `--mimi-otp-w` 40px · — · `--mimi-otp-text` 1.125rem · `--mimi-otp-radius` → `--mimi-radius`                                                  | 54 × 46px · — · 1.375rem · igual                                                           |
| File Upload   | sí     | `size` (`MimiSized`)                                                 | alto mínimo 136px · `--mimi-file-upload-p` 0.75rem · título 0.8125rem · `--mimi-file-upload-radius` → `--mimi-radius-card`                                                  | 176px · 1rem · 0.875rem · igual                                                            |
| Sortable List | sí     | `size` (`MimiSized`)                                                 | fila `--mimi-sortable-item-h` 44px (hueco 6px) · — · `text-sm` · `--mimi-sortable-radius` → `--mimi-radius`                                                                 | 56px (8px) · — · 0.875rem · igual                                                          |
| Calendar      | sí     | `size` (`MimiSized`)                                                 | celda `--mimi-calendar-cell` 32px, flechas 28px · — · `text-sm` · `--mimi-calendar-cell-radius` → `--mimi-radius-sm`                                                        | 36px, 30px · — · 0.875rem · igual                                                          |
| Progress      | sí     | `size` (`MimiSized`)                                                 | barra `h-1` (4px); círculo 44px con texto 0.6875rem                                                                                                                         | barra `--mimi-progress-height` 8px; círculo `--mimi-progress-circle-size` 76px, texto 1rem |
| Dialog        | sí     | `size` en la configuración del servicio y en la directiva            | ancho 360px; relleno 16px                                                                                                                                                   | ancho `--mimi-dialog-width` 420px; relleno `--mimi-dialog-padding` 24px                    |
| Confirm       | sí     | `size` en las opciones; **por defecto `sm`**                         | las de Dialog                                                                                                                                                               | las de Dialog                                                                              |
| Sheet         | sí     | `size` (`MimiSized`)                                                 | **NO VERIFICADO** qué cambia (no hay clases de tamaño en su archivo)                                                                                                        | NO VERIFICADO                                                                              |
| Loading       | sí     | `size` en las opciones del servicio; `mimiBlockSize` en la directiva | anillo `size-5` (1.25rem), texto `text-xs`                                                                                                                                  | anillo `size-7` (1.75rem), texto `text-sm`                                                 |

**Sin `sm`** (sin entrada de tamaño): **Form Field** (solo `--mimi-field-label-size`), **Option List**, **Separator** y **Skeleton**.

**Lo que se vio al leer** (no se cambió nada; para tu revisión): Textarea no baja la letra en `sm` (Input sí); Select, Combobox, Number Input, Input Mask, Date Picker y Color Picker solo cambian el alto en `sm` (relleno y letra fijos); Badge y Toggle Group no cambian la letra.

## Tarea 3: mantenimiento pendiente

### Clasificación

| Tarea                                                       | Tipo                       | Por qué                                                                                                                                                                                                                                                                                                                                                            |
| ----------------------------------------------------------- | -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| M2 (regiones de tabla enfocables sin desbordar)             | (a)                        | **Hecha** (`459371f`). Solo el sitio.                                                                                                                                                                                                                                                                                                                              |
| M4 (tamaños en px en h1, th y código)                       | (a)                        | **Hecha** (`5d58070`), con el alcance de la puerta. Solo el sitio.                                                                                                                                                                                                                                                                                                 |
| M3 (botones «Copiar código» iguales)                        | (b)                        | Hay que elegir el nombre (abajo).                                                                                                                                                                                                                                                                                                                                  |
| M5 (h2 del menú antes del h1)                               | (b)                        | Cambia la estructura de encabezados del sitio (abajo).                                                                                                                                                                                                                                                                                                             |
| D1 / 1.0-15 (borde de los campos)                           | (b)                        | Pediste no aplicarlo: medido, con capturas y una propuesta (abajo).                                                                                                                                                                                                                                                                                                |
| M.22 (hash de `blocks.css`)                                 | (b)                        | Tres opciones sin recomendación en la tarea (abajo).                                                                                                                                                                                                                                                                                                               |
| DP.6 (Blocks y vitrina de la portada)                       | (a) en parte, **no hecha** | La parte de los Blocks (`block-doc.ts`: la instalación al desplegable, el código en `app-more`, la accesibilidad a su h2) está decidida (PD-4, 14/11/2026) y no rompe nada, pero es una tarea M que toca las 9 páginas de Blocks; **no la hice en esta parte** por tamaño: queda para una rama propia. La vitrina de la portada espera el diseño de la 1.0-16 (b). |
| DP.P (puerta de las páginas)                                | (a), después de DP.6       | Depende de DP.6.                                                                                                                                                                                                                                                                                                                                                   |
| 5.12 (CLI en proyectos limpios por versión de Angular)      | (a), **no hecha**          | La política de versiones ya está decidida (5.13), pero es un workflow nuevo que instala proyectos y tarda; no lo hice en esta parte. No cambia los 7 checks.                                                                                                                                                                                                       |
| 5.14 (prerender del showcase)                               | (b)                        | Pide decidir cómo: el prerender de Angular necesita `@angular/ssr` (dependencia nueva, spec 2) y cambia `not_found_handling` del despliegue.                                                                                                                                                                                                                       |
| 1.0-16 (página de inicio)                                   | (b)                        | Espera el diseño aprobado (D3).                                                                                                                                                                                                                                                                                                                                    |
| M.32 (`init.spec.ts` y los 5 s)                             | —                          | Solo anotada, como pediste.                                                                                                                                                                                                                                                                                                                                        |
| 1.0-17, 1.0-18, 1.0-19                                      | (a)                        | Creadas hoy; no se pidieron hacer. La 1.0-19 depende de la 1.0-17.                                                                                                                                                                                                                                                                                                 |
| M.20 (con la M.5 dentro)                                    | (c)                        | La comprobación manual: `docs/plan/m20-lista.md`.                                                                                                                                                                                                                                                                                                                  |
| 1.0-11 (declaración de accesibilidad)                       | (c)                        | Se completa con los resultados de la M.20.                                                                                                                                                                                                                                                                                                                         |
| 1.0-12 (arreglos de la M.20)                                | (c)                        | Espera tus hallazgos de la M.20.                                                                                                                                                                                                                                                                                                                                   |
| 1.0-13 y 1.0-14                                             | (c)                        | Tu revisión final y la fecha de la 1.0.                                                                                                                                                                                                                                                                                                                            |
| 5.17 (cambios de API de la revisión móvil, `decisiones.md`) | (c)                        | Solo si los teléfonos de la M.20 los encuentran.                                                                                                                                                                                                                                                                                                                   |

### M2: regiones de tabla (`459371f`)

Directiva nueva del sitio `apps/docs/src/app/core/scroll-region.ts` (`appScrollRegion`): `tabindex="0"` solo si el contenido es más ancho que la caja; se vuelve a medir con `ResizeObserver`. En las cuatro tablas del sitio: la API de cada página (`api-table.ts`), las guías (`guide-page.ts`), las variables CSS (`css-variables.ts`) y la API de los Blocks (`block-doc.ts`). El `<pre>` de los bloques de código sigue con `tabindex="0"` fijo (fuera del alcance de M2, que hablaba de tablas).

- Prueba que falla antes: `core/scroll-region.spec.ts`. Con la directiva creada y antes de aplicarla, «la tabla de la API no lleva tabindex fijo si cabe» falló (`expected true to be false`); las otras dos (sin desbordar, sin `tabindex`; desbordando, `tabindex="0"`) pasan. Después, 3/3.

### M4: tamaños en `rem` (`5d58070`)

`text-[38px]` → `text-[2.375rem]` en el h1 de las 10 páginas con encabezado propio, la portada `text-[40px]`/`md:text-[60px]` → `2.5rem`/`3.75rem`, los `thead` de 12.5px → `0.78125rem`, el `th` de fila de Estados y el código de las piezas comunes (bloque de código, `DocText`, la instalación, las variables CSS y la tabla de la API) de 13px → `0.8125rem`. A 16 px por rem, se ve igual.

- Prueba que falla antes: `rem-sizes.spec.ts`, 8 en rojo antes; después, 8/8.
- **Fuera de este alcance**, para que decidas si sigue: unos 330 `text-[13px]` del texto de algunas páginas (Fundamentos, Instalación, Tamaños, Introducción…), de las páginas de los Blocks y de la portada (que se rediseña en la 1.0-16), y el `text-[10px]` del menú.

### Para tu decisión

**D1, borde de los campos (`--mimi-input`), sin aplicar.** Medido con los tokens reales (OKLCH → sRGB, `color-mix` en oklab, la transparencia compuesta sobre la superficie), con el mismo tono 292:

| Tema   | Valor                                | Reposo vs fondo |        vs tarjeta | vs interior del campo | Hover vs fondo | Hover/reposo |
| ------ | ------------------------------------ | --------------: | ----------------: | --------------------: | -------------: | -----------: |
| Claro  | actual `oklch(0.88 0.014 292)`       |        **1,38** |              1,43 |                  1,43 |           2,79 |         2,03 |
| Claro  | propuesto `oklch(0.65 0.014 292)`    |        **3,10** |              3,23 |                  3,23 |           5,37 |         1,73 |
| Oscuro | actual `oklch(1 0.007 292 / 15%)`    |        **1,57** | 1,60 (en tarjeta) |                  1,40 |           2,27 |         1,45 |
| Oscuro | propuesto `oklch(1 0.007 292 / 35%)` |        **3,22** | 3,20 (en tarjeta) |                  2,88 |           4,23 |         1,32 |

- El hover (`--mimi-input-hover`, `color-mix` con el texto) sube solo y queda ≥ 3:1 y distinto del reposo en los dos temas.
- En oscuro, frente al **interior** del campo (que es blanco al 4,5 %) da 2,88: el criterio de la 1.0-15 es frente a `--mimi-background` (3,22, cumple). Si quieres 3:1 también contra el interior, haría falta ~38 %.
- También cambian (heredan `--mimi-input`): el borde de Checkbox, File Upload, Input OTP, y `bg-input`/`border-input` en Option List y Pagination. Las pistas (Progress, Slider, el medidor de Password) usan `--mimi-track`, que no cambia.
- **Capturas** (antes y después, claro y oscuro, Input, Select y Textarea; el «después» con los valores propuestos inyectados en la página, sin tocar el repo): `C:\t\capturas\2026-12-07\d1-borde-campos\` (12 archivos: `<componente>-<claro|oscuro>-<antes|despues>.png`).
- Decide: aplicar los dos valores propuestos (y entonces la 1.0-15 se hace con su prueba que calcula el contraste, el CHANGELOG como cambio visual y la limitación quitada de `/docs/accessibility`), otros valores, o dejarlo.

**M3, botones «Copiar código» iguales.** Hoy cada bloque dice «Copiar código». Opciones: (1) el nombre con lo que copia («Copiar código: Uso», «… app.routes.ts»), pasando una etiqueta en cada uso de `app-code-block`; (2) automático: `aria-describedby` al encabezado de su sección; (3) dejarlo así (el contexto lo aclara; WCAG no exige nombres únicos en botones). Recomendación: (2), sin tocar cada uso.

**M5, h2 del menú antes del h1.** Los títulos de grupo del menú lateral («Primeros pasos», «Componentes»; `docs-sidebar.html`) son `h2` y van antes del `h1` de la página. Opciones: (1) que dejen de ser encabezados (texto con `aria-labelledby` en su lista); (2) poner el menú después del contenido en el orden del DOM (cambia el orden de tabulación); (3) dejarlo. Recomendación: (1).

**M.22, hash de `blocks.css`.** Las tres opciones de la tarea: `?v=<versión de la CLI>` en el `href`, leer el nombre con hash del build, o una regla de caché en `_headers`. La tarea no recomienda ninguna.

**DP.6 y 5.12:** son (a), pero no las hice en esta parte (por tamaño). ¿Van en la próxima rama autónoma?

**Una prueba intermitente** (no es de esta rama, no se arregló ni se reintentó en silencio): en local, `pnpm e2e --project=chromium` dio 224 verdes y 1 rojo, axe en `/docs/components/data-table` (oscuro): el Select del tamaño de página de Pagination, sin `aria-expanded` ni `aria-controls` ni nombre, como si axe lo hubiera mirado a medio pintar. Repetida sola (`--repeat-each=3`, claro y oscuro): 6/6 verdes. ¿Se anota como tarea (M.33)?

## Comprobaciones finales (esta parte)

| Comprobación                          | Resultado                                                                                                                  |
| ------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| `pnpm format:check`                   | verde (código 0)                                                                                                           |
| `pnpm build`                          | verde (código 0)                                                                                                           |
| `pnpm test`                           | docs 659 y ui-core 1271 verdes; CLI: el fallo por tiempo de la M.32 (`init.spec.ts`); `pnpm test:cli` solo, 223/223 verdes |
| Pruebas nuevas                        | `scroll-region.spec.ts` 3/3 y `rem-sizes.spec.ts` 8/8 (las dos fallaron antes)                                             |
| Playwright local, Chromium            | 224 verdes, 1 intermitente (arriba), 87 saltadas (las de los teléfonos y otros motores); la intermitente, 6/6 al repetirla |
| Playwright Firefox, WebKit, teléfonos | **NO COMPROBADO en local** (Windows); quedan para la CI                                                                    |

**Bundle** (`check-initial-js.mjs`): JS inicial 295.51 kB / 94.05 kB gzip, igual que en `main`; CSS global 157.26 kB / 22.48 kB gzip → 157.24 kB / 22.48 kB gzip (las clases del sitio en rem). Ningún paquete publicado cambió (`packages/` sin tocar): sin entrada en el CHANGELOG.

## NO VERIFICADO

- En la tabla de tamaños: la letra de Password; las medidas de Date Range y Sheet; el relleno de Chip, Tabs, Menu y Command; qué radio aplica Badge; que Dropdown Menu y Context Menu usen las clases de Menu.
- Firefox, WebKit y los teléfonos en local (los corre la CI).
- La lectura de las capturas de D1 es tuya: las revisé solo para confirmar que el valor propuesto se aplicó.

## Archivos de esta parte

- Tarea 1: `docs/plan/ideas-ia.md`, `docs/plan/version-1.0.md`, `docs/plan/mantenimiento.md`, `docs/plan.md`.
- M2: `apps/docs/src/app/core/scroll-region.ts` y `.spec.ts` (nuevos), `doc-page/api-table.ts`, `guide-page/guide-page.ts`, `code/css-variables.ts`, `pages/docs/blocks/block-doc.ts`.
- M4: `apps/docs/src/app/rem-sizes.spec.ts` (nuevo) y 17 archivos del sitio (`code/`, `doc-page/`, `guide-page/`, `pages/`).
- Este informe.

## CI (esta parte)

Última corrida con código: workflow «CI» sobre **`4f944d0`** (el informe, con las tres tareas; run 47891681831, push sin PR), esperada con `gh` (A11): **verde** en 9 min 28 s (18:31–18:41 UTC), los siete trabajos en `success` con sus nombres sin cambios:

| Trabajo                              | Resultado | Duración |
| ------------------------------------ | --------- | -------: |
| ¿Corre la CI?                        | success   |      5 s |
| Formato y build · rama               | success   |  1,0 min |
| Pruebas (docs, ui-core y CLI) · rama | success   |  1,8 min |
| Playwright (chromium) · rama         | success   |  4,3 min |
| Playwright (firefox) · rama          | success   |  3,3 min |
| Playwright (webkit) · rama           | success   |  5,7 min |
| Playwright (android) · rama          | success   |  5,9 min |
| Playwright (iphone) · rama           | success   |  8,3 min |

Firefox, WebKit y los teléfonos (NO COMPROBADOS en local) pasan en la CI con M2 y M4, también axe de Data Table. La espera con `gh run list --commit` en un bucle se cortó por su tope de 10 min sin ver la corrida (el filtro no devolvió nada); se consultó por rama y ya estaba terminada. El primer `git push` falló por la red (`Could not resolve host`) y se repitió.
