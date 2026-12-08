# Historial: plataforma (tareas quitadas)

[← Índice del plan](../plan.md) · [Plataforma abierta](../plan/plataforma.md)

**Decidido por el usuario el 02/12/2026** (D4, `docs/plan/version-1.0.md`): la 5.3 y la 5.4 se quitan del plan sin hacerlas. Su texto, tal como estaba en `docs/plan/plataforma.md`; los IDs no se reutilizan. Las tareas de plataforma hechas antes están en `docs/historial/plan-plataforma.md`.

- 5.3, quitada: no habrá un comando `mimi` propio; se usan `ng add @mimi-ng/cli` y `ng g mimi <nombre>`.
- 5.4, quitada: no habrá `mimi update` con mezcla automática en la CLI; la ayuda para pasar los cambios del usuario con `.mimi/base/` pasa a la idea del plugin de Claude Code, `/mimi:update` ([`docs/plan/ideas-ia.md`](../plan/ideas-ia.md)).

## Quitada el 07/12/2026 (D10)

**Decidido por el usuario el 07/12/2026** (D10, `docs/plan/version-1.0.md`): la 5.1 se quita sin hacerla: la cubren los temas descargables del sitio (1.0-21), la idea `/mimi:theme` y el proyecto aparte mimi-studio (D7, `docs/plan/ideas-ia.md`). Su texto, tal como estaba en `docs/plan/plataforma.md`; el ID no se reutiliza.

- [ ] 5.1 Schematic `theme` (preguntas + opciones `--palette`, `--radius`).

## Quitadas el 02/12/2026 (D4)

- [ ] 5.3 Comando `mimi` (`pnpm mimi add button`, `mimi list`, `mimi theme`). Al hacerlo: volver a agregar la pestaña de pnpm en `InstallCommand` (hoy muestra `ng g mimi` y la forma larga) y actualizar la prueba de comandos prohibidos (`apps/docs/src/app/commands.spec.ts`) para permitir los que ya existan.
- [ ] 5.4 `mimi update`: combina la versión nueva con los cambios del usuario usando `.mimi/base/`. La base queda formateada con el Prettier del usuario (la CLI de Angular formatea lo que escriben los schematics), así que antes de combinar hay que formatear la plantilla nueva con el Prettier del proyecto; si no, las diferencias de formato se mezclarán con los cambios reales.
