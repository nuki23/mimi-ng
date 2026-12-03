# Registro de la 0.9.0 y decisiones del usuario (02/12/2026)

Rama `auto/registro-0.9.0-2026-12-02`, desde `main` en `be7890d` (la fusión del PR #29, con la etiqueta `v0.9.0`). Node 24.18.0. Solo documentación: ningún cambio de código.

## Pasos

1. **Registro de la publicación** (`docs(historial): registro de la publicación de la 0.9.0`): sección «Publicación de la 0.9.0 (registro)» en `docs/historial/plan-0.9.0.md`, con el formato de la 0.8.0. Los datos de npm y de git, comprobados también por Claude:
   - `npm view @mimi-ng/cli time`: `2026-12-03T01:41:13.462Z`.
   - `dist-tags`: `latest: 0.9.0`.
   - shasum `8079f2b1…` y 195 archivos, los mismos que el `npm pack` de la preparación.
   - `v0.9.0`: etiqueta anotada `c76e996` sobre `be7890d`.
2. **Decisiones D1 a D3** (`docs(plan): decisiones del usuario D1 a D3 …`):
   - `docs/plan/version-1.0.md`:
     - Las tres decisiones.
     - La tabla del camino a la 1.0: la 0.9.9 es una 0.9.x más, y la 1.0 sale en la fecha que decida el usuario.
     - La «Regla de las 0.9.x», sin rupturas.
     - Las tareas nuevas: **1.0-15** (D1, con los criterios pedidos) y **1.0-16** (D3).
     - La 1.0-13, ahora «antes de la 1.0».
     - La 1.0-14, en la fecha del usuario.
   - `docs/plan.md`: el índice y la sección «Hasta la 1.0.0».
   - `CLAUDE.md`:
     - «Rupturas y obsoletos»: las 0.9.x sin rupturas.
     - A4.
     - A7: se detiene si una 0.9.x necesitara una ruptura.
     - La nota de «Diseño»: el rediseño de la página de inicio no toca los componentes.
3. **Estado** (`docs(plan): la 0.9.0 publicada; lo siguiente, la 0.9.x`):
   - `docs/plan.md`: la nota de «En curso» y la línea de la 1.0-P9.
   - `docs/plan/version-1.0.md`: «0.9.0 (publicada)» y «Lo siguiente» de la 0.9.x.
   - `CLAUDE.md` no dice cuál es la última versión publicada: sin cambios.

`pnpm format:check` en local, en verde («All matched files use Prettier code style!»). Prettier solo realineó la tabla de `version-1.0.md`.

## Para el usuario

- **Spec 12 («Política de versiones») sin tocar** (el pedido nombraba solo el plan y `CLAUDE.md`). Todavía dice que las rupturas están permitidas antes de la 1.0.0. Desde D2, eso choca con `CLAUDE.md`, que ahora manda. Hay que alinearla en la próxima tarea que toque la spec, o cuando lo digas.
- **La M.20 todavía dice «decisiones por defecto antes de la 0.9.9»**, en `docs/plan.md` y `mantenimiento.md`. No se cambió («no cambies nada más»). La 1.0-13 aclara que, desde D2, es «antes de la 1.0».

## Paso 4 (segunda sesión): spec 12 y la M.20 alineadas con D2

Commit `1d39e75` (`docs: spec 12 y la M.20 alineadas con D2 …`). Se buscó con grep en `docs/` (sin `historial/` ni `auto/`) y en `CLAUDE.md`: «0.9.9», «antes de la 1.0», «hasta la 1.0», «rupturas permitidas» y «candidata a 1.0». Cambios:

- `docs/spec.md`, sección 12, «Rupturas y obsoletos»:
  - Línea 1746: «Antes de la 1.0.0» pasa a «Hasta la 0.9.0»: las rupturas estaban permitidas, sin obsoletos.
  - Línea 1747 (nueva): desde la 0.9.0 (D2), la 0.9.0 fue la última versión con rupturas libres. Ninguna 0.9.x trae rupturas; si una mejora necesitara una, se para y se pregunta al usuario (la alternativa sería una 0.10.0). La 1.0 sale en la fecha que decida el usuario.
  - Línea 1749: lo que comprueba `/cerrar-grupo` incluye que una 0.9.x no tenga ninguna ruptura sin la aprobación del usuario.
  - Lo de obsoletos desde la 1.0, sin cambios.
- `docs/plan/mantenimiento.md:100` (M.20): «antes de la 0.9.9» → «antes de la 1.0».
- `docs/plan.md:112` (la línea de la M.20 en el índice): lo mismo.
- `docs/plan/m20-lista.md:63` (M20-30): lo mismo. Prettier solo realineó la fila.
- `docs/plan/version-1.0.md:72` (1.0-13): ahora dice que lo pide la M.20, «antes de la 1.0».
- `CLAUDE.md:96` («Rupturas y obsoletos»): «antes de la 1.0.0 las rupturas están permitidas» → «hasta la 0.9.0 las rupturas estaban permitidas (desde ella, ninguna en las 0.9.x: ver abajo)».

**Se dejaron como están**, porque son registro de algo cerrado (el texto de su momento):

- `docs/plan/refinamiento/plan.md:37` y `docs/plan/refinamiento/decisiones-usuario.md:87`: el refinamiento de la 0.6.0 y la 0.7.0.
- `docs/plan.md:339`: la línea de la G2.P, ya en «Terminado».
- Las menciones de la 0.9.9 en `docs/plan/version-1.0.md:10, 16, 25 y 68`: explican el cambio de D2.

Sin tocar el CHANGELOG ni `docs/historial/`. En `.claude/commands/` y `.claude/agents/` no hay menciones.

## CI

- **92d1a16** (el informe de la primera sesión): la espera se cortó al cerrarse la sesión, así que el resultado no quedó registrado entonces. Consultado después: la corrida push 47016027575 está **en verde** (7,0 min). Tiempos por trabajo:

  | Trabajo                         | Tiempo |
  | ------------------------------- | ------ |
  | ¿Corre la CI?                   | 2 s    |
  | Formato y build · rama          | 57 s   |
  | Pruebas (docs, ui-core y CLI)   | 96 s   |
  | Playwright (chromium)           | 227 s  |
  | Playwright (firefox)            | 214 s  |
  | Playwright (webkit)             | 225 s  |
  | Playwright (android)            | 337 s  |
  | Playwright (iphone)             | 324 s  |

  Las corridas de e981bca, bf0cede y af79598 se cancelaron porque llegó un push más nuevo.
- **El commit de este informe:** su CI no se anota aquí, porque el informe va dentro del mismo commit. El resultado va en la respuesta al usuario.
