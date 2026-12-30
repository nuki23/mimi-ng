import { defineConfig } from 'vitest/config';
import { mimiTestWorkers } from '../../vitest-base.config.mts';

// Pruebas de la CLI: en Node (no jsdom), contra lo compilado en dist/, que es lo que se publica.
// La concurrencia, la misma que docs y ui-core (vitest-base.config.mts, M.12).
export default defineConfig({
  test: {
    environment: 'node',
    include: ['src/**/*.spec.ts'],
    root: import.meta.dirname,
    maxWorkers: mimiTestWorkers(),
    // Cada prueba corre un schematic sobre un árbol de archivos: unos 3 s, y con la máquina
    // cargada pasaban de los 5 s por defecto, una distinta en cada corrida (14/12/2026).
    testTimeout: 20_000,
    // Y ninguna puede tener menos (M.32).
    setupFiles: ['src/testing/cold-start.ts'],
  },
});
