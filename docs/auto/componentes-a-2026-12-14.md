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
