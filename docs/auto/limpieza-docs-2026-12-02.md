# Limpieza de docs (modo autónomo, 02/12/2026)

Rama `auto/limpieza-docs-2026-12-02`, desde `main` en `77ff352` (con la fusión de `auto/registro-0.9.0-2026-12-02` y `640b777`). Node `v24.18.0`. Un commit por paso; solo documentación, pruebas que citan documentos y comentarios del sitio. Fuera de esta tanda (sin tocar): los comentarios de `packages/ui-core/src/lib/components`, `blocks` y `utils` (tanda B), el CHANGELOG, el contenido anterior de `docs/auto/` y lo que ya estaba en `docs/historial/` (allí solo se agregan archivos).

Ninguna regla de la comprobación se pasó por una tubería: cada `pnpm format:check`, `pnpm build` y prueba se corrió sin `| tail`/`| head`/`| grep`, con el código de salida a la vista (regla del paso 0).

## Paso 0: regla de los códigos de salida

- **Plan:** una viñeta en `CLAUDE.md`, paso e de «Al terminar una tarea»: las comprobaciones no se canalizan por `tail`, `head` ni `grep` sin mirar su código de salida; si fallan, no hay commit.
- **Hecho:** `CLAUDE.md`, con la fecha (02/12/2026) y el origen (el `format:check` de la rama de registro de la 0.9.0).
- **Evidencia:** `pnpm exec prettier --check CLAUDE.md` → exit 0.
