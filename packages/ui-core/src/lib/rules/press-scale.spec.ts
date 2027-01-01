/**
 * R.9: un solo efecto de clic. Los componentes usan los tokens del tema (`--mimi-press-scale` y
 * `--mimi-press-scale-sm`), que `prefers-reduced-motion` pone en 1. Un número suelto
 * (`active:scale-90`, `active:scale-[0.985]`) hundía cada elemento de una forma distinta e
 * ignoraba el movimiento reducido.
 *
 * Las pruebas corren en Node: se leen los archivos con fs (ver imports.spec.ts).
 */
interface PressDirent {
  name: string;
  isDirectory(): boolean;
}
const pressNode = (
  globalThis as unknown as { process: { cwd(): string; getBuiltinModule(id: string): unknown } }
).process;
const pressFs = pressNode.getBuiltinModule('node:fs') as {
  readFileSync(p: string, e: 'utf8'): string;
  readdirSync(p: string, o: { withFileTypes: true }): PressDirent[];
};
const PRESS_ROOT = `${pressNode.cwd()}/packages/ui-core/src/lib`;

function pressFiles(dir: string): string[] {
  return pressFs
    .readdirSync(dir, { withFileTypes: true })
    .flatMap((entry) =>
      entry.isDirectory()
        ? pressFiles(`${dir}/${entry.name}`)
        : /\.(ts|html)$/.test(entry.name) && !/\.spec\.ts$/.test(entry.name)
          ? [`${dir}/${entry.name}`]
          : [],
    );
}

describe('efecto de clic uniforme (R.9)', () => {
  const sources = [
    ...pressFiles(`${PRESS_ROOT}/components`),
    ...pressFiles(`${PRESS_ROOT}/blocks`),
    ...pressFiles(`${PRESS_ROOT}/utils`),
  ];

  it('ningún componente, Block ni pieza común escribe un número en active:scale', () => {
    const offenders = sources.filter((file) =>
      /active:scale-(\[?\d|\d)/.test(
        pressFs.readFileSync(file, 'utf8').replace(/active:scale-100/g, ''),
      ),
    );
    expect(offenders.map((f) => f.slice(PRESS_ROOT.length + 1))).toEqual([]);
  });

  // Que se hunden, y que con movimiento reducido no, se mide en el navegador: e2e/gestures.spec.ts.
});
