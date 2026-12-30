import { beforeEach } from 'vitest';
import { COLD_START_TIMEOUT } from './timeouts';

/**
 * M.32 (09/12/2026): la primera prueba de un archivo que crea un workspace paga el arranque en frío
 * de su worker (ver `COLD_START_TIMEOUT`). Se comprueba el tiempo que cada prueba tiene de verdad al
 * correr, venga de ella o de la configuración: antes se buscaba el nombre de la constante en el
 * texto de cada archivo (F 8.15). Se carga con `setupFiles`, así que un archivo nuevo ya entra.
 */
beforeEach(({ task }) => {
  if (task.timeout < COLD_START_TIMEOUT)
    throw new Error(
      `«${task.name}» tiene ${task.timeout} ms: con la máquina cargada, el arranque en frío pide ${COLD_START_TIMEOUT}.`,
    );
});
