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

## CI

PENDIENTE (se completa al terminar la corrida).
