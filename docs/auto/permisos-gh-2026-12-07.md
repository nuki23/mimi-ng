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
