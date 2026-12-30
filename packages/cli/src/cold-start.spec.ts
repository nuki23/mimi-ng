import { describe, expect, it } from 'vitest';
import { COLD_START_TIMEOUT } from './testing/harness';

/**
 * M.32: cada prueba de la CLI tiene tiempo para el arranque en frío de su worker. Lo comprueba, en
 * todos los archivos y con el tiempo que tienen de verdad, `testing/cold-start.ts` (`setupFiles`).
 */
describe('arranque en frío de las pruebas de schematics', () => {
  it('sin decir nada, una prueba ya tiene el tiempo que hace falta', ({ task }) => {
    expect(task.timeout).toBeGreaterThanOrEqual(COLD_START_TIMEOUT);
  });
});
