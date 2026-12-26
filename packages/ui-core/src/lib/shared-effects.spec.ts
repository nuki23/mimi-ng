/**
 * La luz y la píldora deslizante viven una sola vez, en `utils/light.ts` y `utils/pill.ts` (más
 * `mimi-light` en el tema). Si un componente las reimplementa por su cuenta (escucha el puntero para
 * mover un brillo, o anima un indicador con sus propias clases), esta prueba falla y dice dónde.
 *
 * Las pruebas corren en Node: se leen las fuentes con fs (ver imports.spec.ts).
 */
export {}; // módulo, no script global

const effectsNode = (
  globalThis as unknown as { process: { cwd(): string; getBuiltinModule(id: string): unknown } }
).process;
const effectsFs = effectsNode.getBuiltinModule('node:fs') as {
  readdirSync(p: string, o: { withFileTypes: true }): { name: string; isDirectory(): boolean }[];
  readFileSync(p: string, e: 'utf8'): string;
};
const EFFECTS_LIB = `${effectsNode.cwd()}/packages/ui-core/src/lib`;

/** Lo que delata una copia, con lo que hay que usar en su lugar. */
const COPIES: readonly [what: string, pattern: RegExp][] = [
  ['las coordenadas de la luz (usa MimiLight)', /--mimi-m[xy]\b|--m[xy]\b/],
  ['los colores de la luz (usa lightStyles)', /--mimi-glow-(color|edge|strength)\b/],
  ['un degradado que sigue al puntero (usa MimiLight)', /radial-gradient\([^)]*\bat\s+var\(/],
  ['el deslizamiento de la píldora (usa pillStyles)', /--mimi-(highlight-motion|ease-glide)\b/],
  ['un indicador que se desliza (usa pillStyles)', /transition-\[translate\b/],
];

/** Los hallazgos de un texto: `qué`. */
const copiesIn = (text: string) =>
  COPIES.filter(([, pattern]) => pattern.test(text)).map(([what]) => what);

function effectsFiles(dir: string): string[] {
  return effectsFs
    .readdirSync(`${EFFECTS_LIB}/${dir}`, { withFileTypes: true })
    .flatMap((entry) => {
      const path = `${dir}/${entry.name}`;
      if (entry.isDirectory()) return effectsFiles(path);
      return entry.name.endsWith('.ts') && !entry.name.endsWith('.spec.ts') ? [path] : [];
    });
}

describe('la luz y la píldora, en una sola pieza', () => {
  it('ningún componente ni Block las reimplementa', () => {
    const files = [...effectsFiles('components'), ...effectsFiles('blocks')];
    expect(files.length).toBeGreaterThan(50);
    const found = files.flatMap((file) =>
      copiesIn(effectsFs.readFileSync(`${EFFECTS_LIB}/${file}`, 'utf8')).map(
        (what) => `${file}: ${what}`,
      ),
    );
    expect(found).toEqual([]);
  });

  /** «Los 8» (0.11.1): cada uno, con las piezas compartidas que pide su diseño. */
  const SHARED: Readonly<Record<string, readonly string[]>> = {
    command: ['utils/light', 'utils/list-pill'],
    sidebar: ['utils/list-pill'],
    tree: ['utils/list-pill'],
    'file-upload': ['utils/light'],
    'color-picker': ['utils/light', 'utils/pill', 'utils/picked'],
    'image-preview': ['utils/picked'],
    toolbar: ['utils/list-pill'],
  };
  for (const [name, pieces] of Object.entries(SHARED)) {
    it(`${name} usa ${pieces.join(' y ')}`, () => {
      const code = effectsFs.readFileSync(`${EFFECTS_LIB}/components/${name}/${name}.ts`, 'utf8');
      for (const piece of pieces) expect(code).toContain(`from '@/components/ui/${piece}'`);
    });
  }

  it('detecta una copia', () => {
    expect(copiesIn("el.style.setProperty('--mx', x)")).toHaveLength(1);
    expect(copiesIn('bg-[radial-gradient(120px_circle at var(--x),red)]')).toHaveLength(1);
    expect(copiesIn('transition-[translate] duration-[450ms]')).toHaveLength(1);
    expect(copiesIn('duration-[var(--mimi-highlight-motion)]')).toHaveLength(1);
    // La opción `glow` (una sombra) no es la luz.
    expect(copiesIn('shadow-[shadow:var(--mimi-glow-primary)] shadow-glow')).toEqual([]);
  });
});
