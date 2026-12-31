import { TESTING_CONFIRM, TESTING_DIALOG, TESTING_SELECT } from './testing.data';

/** Lo que enseña la guía «Pruebas» es, letra por letra, lo que corre en `testing/`. */
const testingNode = (
  globalThis as unknown as { process: { cwd(): string; getBuiltinModule(id: string): unknown } }
).process;
const testingFs = testingNode.getBuiltinModule('node:fs') as {
  readFileSync(path: string, encoding: 'utf8'): string;
};

describe('Guía «Pruebas»', () => {
  for (const [name, code] of [
    ['select', TESTING_SELECT],
    ['confirm', TESTING_CONFIRM],
    ['dialog', TESTING_DIALOG],
  ] as const) {
    it(`el código de ${name} es el del archivo que se prueba`, () => {
      const file = testingFs.readFileSync(
        `${testingNode.cwd()}/apps/docs/src/app/pages/docs/guides/testing/testing-${name}.example.spec.ts`,
        'utf8',
      );
      expect(code).toBe(file.replace(/\r\n/g, '\n').trimEnd());
    });
  }
});
