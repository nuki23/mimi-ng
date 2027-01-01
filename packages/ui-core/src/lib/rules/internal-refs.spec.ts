/**
 * Lo que copia la CLI (components, blocks, utils y theme) llega al proyecto del usuario: sus
 * comentarios no citan rutas de este repo (`docs/design/…`, `docs/plan/…`, un `.md`) ni números
 * de tarea internos (R.34, M.16, G2.0b, G3.P, PD-1, P4, 1.0-9…), que allí no significan nada. La
 * explicación útil se queda; un comentario que solo era la referencia, se quita. Las pruebas
 * (`*.spec.ts`) no se copian y sí pueden citarlos. Lee los archivos con fs, como imports.spec.ts.
 */
interface RefsDirent {
  name: string;
  isDirectory(): boolean;
}
const refsNode = (
  globalThis as unknown as { process: { cwd(): string; getBuiltinModule(id: string): unknown } }
).process;
const refsFs = refsNode.getBuiltinModule('node:fs') as {
  readFileSync(p: string, e: 'utf8'): string;
  readdirSync(p: string, o: { withFileTypes: true }): RefsDirent[];
};
const REFS_LIB = `${refsNode.cwd()}/packages/ui-core/src/lib`;

function refsFiles(dir: string): string[] {
  return refsFs.readdirSync(`${REFS_LIB}/${dir}`, { withFileTypes: true }).flatMap((e) => {
    const rel = `${dir}/${e.name}`;
    if (e.isDirectory()) return refsFiles(rel);
    return /\.(ts|html|css)$/.test(e.name) && !e.name.endsWith('.spec.ts') ? [rel] : [];
  });
}

const REFS_PATTERNS: [kind: string, re: RegExp][] = [
  ['ruta del repo', /\bdocs\//g],
  ['documento del repo', /\b[\w.-]+\.md\b/g],
  // R.34, M.16, B.10, V.1, DP.6, E.7, G2.0b, G3.P, y con sufijo: B.3-a, G3.1-d
  ['tarea', /(?<![\w.#-])(?:R|M|B|V|E|DP|G\d+)\.(?:\d+[a-z]?|P)(?:-[a-z])?(?![\w-])/g],
  // «tarea 2.4», «la tarea 5.3»
  ['tarea', /\btareas? \d+\.\d+/gi],
  // PD-1, P4, D2, A7
  ['tarea', /(?<![\w.#-])(?:PD|D|P|A)-?\d+(?![\w.%-])/g],
  // 1.0-9, 0.1.1-3
  ['tarea', /(?<![\w.-])(?:1\.0|0\.\d+\.\d+)-\d+[a-z]?(?![\w-])/g],
];

function refsFound(src: string): string[] {
  return src
    .split('\n')
    .flatMap((line, i) =>
      REFS_PATTERNS.flatMap(([kind, re]) =>
        [...line.matchAll(re)].map((m) => `${i + 1}: ${kind} «${m[0]}»`),
      ),
    );
}

describe('Lo que copia la CLI no cita rutas del repo ni números de tarea', () => {
  const files = ['components', 'blocks', 'utils', 'theme'].flatMap(refsFiles);

  it('el detector reconoce las referencias y deja pasar el código', () => {
    const hits = refsFound(
      [
        '// Del diseño (docs/design/Mimi Components.html), R.34 y M.16.',
        '/* G2.0b, G3.P, PD-1, P4 de api-1.0.md, B.10 y 1.0-9 */',
        '<!-- B.3-a, G3.1-d, E.7 y la tarea 2.4 -->',
      ].join('\n'),
    ).map((h) => h.split('«')[1].slice(0, -1));
    expect([...hits].sort()).toEqual(
      [
        ...['docs/', 'R.34', 'M.16', 'G2.0b', 'G3.P', 'B.10', 'PD-1', 'P4', 'api-1.0.md', '1.0-9'],
        ...['B.3-a', 'G3.1-d', 'E.7', 'tarea 2.4'],
      ].sort(),
    );
    expect(
      refsFound(
        `'size-4 p-4 px-2 rounded-md mt-[3px] text-[0.8125rem] h-[var(--mimi-x,2.5rem)] #D2691E oklch(0.5_0.1_264) 0.9.0'`,
      ),
    ).toEqual([]);
  });

  it('encuentra los archivos que copia la CLI', () => {
    expect(files).toContain('theme/theme-base.css');
    expect(files.some((f) => f.startsWith('blocks/'))).toBe(true);
  });

  it('ningún archivo cita una ruta del repo ni un número de tarea', () => {
    const found = files.flatMap((f) =>
      refsFound(refsFs.readFileSync(`${REFS_LIB}/${f}`, 'utf8')).map((h) => `${f}:${h}`),
    );
    expect(found).toEqual([]);
  });
});
