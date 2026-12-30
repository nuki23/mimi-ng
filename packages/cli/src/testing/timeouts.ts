/**
 * Tiempo mínimo de una prueba que crea un workspace y corre un schematic (decidido por el usuario el
 * 14/11/2026, M.12). La primera de cada archivo paga el arranque en frío de su worker: dentro de
 * `pnpm test` completo pasó de los 5 s de Vitest, aunque sola tarda 1–3 s.
 *
 * La causa (M.32, 09/12/2026): la primera vez se cargan `@angular-devkit/schematics/testing` (unos
 * 350 ms en reposo) y el schematic `application` de `@schematics/angular` (unos 220 ms la primera
 * vez, 27 ms después); con el disco y la memoria ocupados (servidor de e2e y Playwright a la vez) esa
 * carga se multiplica. La carga de CPU sola no lo reproduce (223 de 223 con 60 hilos ocupados).
 * `cold-start.ts` comprueba que ninguna prueba tenga menos.
 */
export const COLD_START_TIMEOUT = 20_000;
