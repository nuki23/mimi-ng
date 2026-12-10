import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

/**
 * M.32 (09/12/2026): la primera prueba de un archivo que crea un workspace paga el arranque en
 * frío de su worker (cargar `@angular-devkit/schematics` y `@schematics/angular`): con la máquina
 * cargada pasó de los 5 s de Vitest en `init.spec.ts`, el único archivo que no le daba
 * `COLD_START_TIMEOUT` (`testing/harness.ts`). Esta prueba comprueba que cada archivo que crea un
 * workspace se lo da a su primera prueba.
 */

const here = dirname(fileURLToPath(import.meta.url));

/**
 * El texto de la primera prueba asíncrona de un archivo (desde su `it(` hasta el siguiente): la
 * primera que corre un schematic. Las síncronas de antes (nombres, registro) no crean un workspace.
 */
function firstAsyncTest(source: string): string {
  const tests = source.split(/\n(?=\s*it(?:\.each\([^)]*\))?\()/).slice(1);
  return (
    tests.find((test) =>
      /^\s*it(?:\.each\([^)]*\))?\(\s*(?:'[^']*'|"[^"]*"|`[^`]*`),\s*(?:\{[^}]*\},\s*)?async/.test(
        test,
      ),
    ) ?? ''
  );
}

describe('arranque en frío de las pruebas de schematics', () => {
  const files = readdirSync(here).filter((f) => f.endsWith('.spec.ts'));
  const withWorkspace = files.filter(
    (f) =>
      f !== 'cold-start.spec.ts' &&
      readFileSync(join(here, f), 'utf8').includes('createWorkspace('),
  );

  it('hay archivos que crean un workspace', () => {
    expect(withWorkspace).toEqual(
      expect.arrayContaining(['init.spec.ts', 'ui.spec.ts', 'blocks.spec.ts', 'pages.spec.ts']),
    );
  });

  it.each(withWorkspace)('%s: su primera prueba lleva COLD_START_TIMEOUT', (file) => {
    const source = readFileSync(join(here, file), 'utf8');
    expect(source).toMatch(
      /import \{[^}]*\bCOLD_START_TIMEOUT\b[^}]*\} from '\.\/testing\/harness'/,
    );
    const first = firstAsyncTest(source);
    expect(first, 'no se encontró una prueba asíncrona').not.toBe('');
    expect(first).toContain('COLD_START_TIMEOUT');
  });
});
