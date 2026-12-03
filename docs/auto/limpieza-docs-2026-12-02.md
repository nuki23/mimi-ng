# Limpieza de docs (modo autónomo, 02/12/2026)

Rama `auto/limpieza-docs-2026-12-02`, desde `main` en `77ff352` (con la fusión de `auto/registro-0.9.0-2026-12-02` y `640b777`). Node `v24.18.0`. Un commit por paso; solo documentación, pruebas que citan documentos y comentarios del sitio. Fuera de esta tanda (sin tocar): los comentarios de `packages/ui-core/src/lib/components`, `blocks` y `utils` (tanda B), el CHANGELOG, el contenido anterior de `docs/auto/` y lo que ya estaba en `docs/historial/` (allí solo se agregan archivos).

Ninguna regla de la comprobación se pasó por una tubería: cada `pnpm format:check`, `pnpm build` y prueba se corrió sin `| tail`/`| head`/`| grep`, con el código de salida a la vista (regla del paso 0).

## Paso 0: regla de los códigos de salida

- **Plan:** una viñeta en `CLAUDE.md`, paso e de «Al terminar una tarea»: las comprobaciones no se canalizan por `tail`, `head` ni `grep` sin mirar su código de salida; si fallan, no hay commit.
- **Hecho:** `CLAUDE.md`, con la fecha (02/12/2026) y el origen (el `format:check` de la rama de registro de la 0.9.0).
- **Evidencia:** `pnpm exec prettier --check CLAUDE.md` → exit 0.

## Paso 1: decisiones del usuario

- **Hecho:** D4 a D8 en `docs/plan/version-1.0.md` («Decidido por el usuario el 02/12/2026», debajo de D1 a D3), y una línea `[x]` en `docs/plan/decisiones.md` que remite a ellas (en el paso 5 pasa al historial con lo demás decidido). En `version-1.0.md` también: la lista de lo menor de la 0.9.x deja solo M.22, 5.12 y 5.14; la tabla de versiones y «Después de la 1.0.0» sin 5.3 ni 5.4, con un enlace a `ideas-ia.md` (se crea en el paso 6).
- No se usó «Decidido por defecto»: todas son del usuario.
- **Evidencia:** `pnpm exec prettier --check docs/plan/version-1.0.md docs/plan/decisiones.md` → exit 0.

## Paso 2: Theme Studio fuera

- **Borrado:** `git rm docs/futuro/theme-studio.md`; `docs/futuro/` queda vacía y desaparece.
- **Menciones quitadas:**
  - `docs/spec.md`: «Tema» (sección 4; los tokens son «el contrato público del tema»), la fila «Entradas avanzadas» del catálogo (`selection`), «Página "Tema"» (sección 11), la lista de entradas avanzadas y el «Motivo» de las reglas de la sección 13, y la nota de `Mimi Theme Studio.dc.html` en «Correcciones pendientes del diseño».
  - `docs/plan.md`: regla 4 (T.2 a T.5 siguen sin reutilizarse, ahora junto con los IDs quitados el 02/12/2026) y la línea D2 de «Terminado» (sin el archivo del Studio ni el enlace).
  - `CLAUDE.md`: la línea de `docs/futuro/`.
  - `.claude/commands/componente.md`: el motivo de los tokens.
  - `packages/ui-core/src/lib/theme/group2-tokens.spec.ts`: solo el nombre de la prueba de `--mimi-corner-shape` («no es un token de Mimi»); lo que comprueba no cambia.
- La página «Tema» del sitio (`/docs/theme`) no se tocó. En `apps/docs` no había textos visibles del Studio (`git grep -i studio` solo da «Estudio Norte», un dato de ejemplo).
- Quedan, a propósito, las dos menciones del registro de la decisión (D7 en `version-1.0.md` y su línea en `decisiones.md`).
- **Evidencia:** `pnpm ng test ui-core --watch=false --include=packages/ui-core/src/lib/theme/group2-tokens.spec.ts` → exit 0, 36 de 36. `git grep -n -i "studio\|docs/futuro"` fuera de `docs/auto`, `docs/historial` y el CHANGELOG: solo las dos del registro.
