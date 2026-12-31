/**
 * `not.toContain('una-clase')` solo prueba algo si esa clase existe: al cambiar la del componente,
 * 22 quedaron mirando una que ya nadie escribe, y no podían fallar (0.13.0). La cadena tiene que
 * estar en el código (sin contar las pruebas).
 */
interface DeadDirent {
  name: string;
  isDirectory(): boolean;
}
const deadNode = (
  globalThis as unknown as { process: { cwd(): string; getBuiltinModule(id: string): unknown } }
).process;
const deadFs = deadNode.getBuiltinModule('node:fs') as {
  readdirSync(path: string, options: { withFileTypes: true }): DeadDirent[];
  readFileSync(path: string, encoding: 'utf8'): string;
};
const DEAD_ROOT = `${deadNode.cwd()}/packages/ui-core/src/lib`;

function deadFiles(dir: string): string[] {
  return deadFs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = `${dir}/${entry.name}`;
    return entry.isDirectory() ? deadFiles(full) : /\.(ts|css)$/.test(entry.name) ? [full] : [];
  });
}

/** Lo que no debe volver y por eso no está en el código, con su motivo. */
const NEVER_AGAIN: Record<string, string> = {
  'cdk-overlay-dark-backdrop': 'la pone el CDK si no se le da otra',
  __ngContext__: 'salía de una referencia de plantilla con el nombre de un método (Rating)',
};

/** Las aserciones sobre clases que no pueden fallar: `[archivo:línea, clase]`. */
export function deadAssertions(spec: string, source: string): string[] {
  const pattern = /\.not\s*\.toContain\(\s*(['"`])((?:(?!\1).)+)\1\s*,?\s*\)/gs;
  return [...spec.matchAll(pattern)].flatMap((match) => {
    const [, , text] = match;
    const before = spec.slice(0, match.index);
    const subject = before.slice(before.lastIndexOf('expect('));
    if (!/classList|className|classes/.test(subject) || /\s|\$\{/.test(text)) return [];
    if (source.includes(text) || text in NEVER_AGAIN) return [];
    return [`${before.split('\n').length}: ${text}`];
  });
}

describe('aserciones que no pueden fallar (0.13.0)', () => {
  it('se reconocen', () => {
    const spec =
      "expect(el.classList).not.toContain('h-10');\nexpect(el.classList).not.toContain('h-9');";
    expect(deadAssertions(spec, 'h-9 w-full')).toEqual(['1: h-10']);
    expect(deadAssertions("expect(text).not.toContain('h-10');", '')).toEqual([]);
  });

  it('ninguna prueba mira una clase que ya no existe', () => {
    const files = deadFiles(DEAD_ROOT);
    const read = (file: string) => deadFs.readFileSync(file, 'utf8');
    const specs = files.filter((file) => file.endsWith('.spec.ts'));
    const source = files
      .filter((file) => !file.endsWith('.spec.ts'))
      .map(read)
      .join('\n');
    expect(specs.length).toBeGreaterThan(100);
    const dead = specs
      .filter((file) => !file.endsWith('/dead-assertions.spec.ts'))
      .flatMap((file) =>
        deadAssertions(read(file), source).map(
          (found) => `${file.slice(DEAD_ROOT.length + 1)}:${found}`,
        ),
      );
    expect(dead).toEqual([]);
  });
});
