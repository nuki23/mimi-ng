/**
 * El `@theme` del usuario (0.12.0): sus `--color-*` y su `--font-sans` siguen valiendo en lo que
 * los temas pueden cambiar (`--mimi-primary-text`, `--mimi-font-button`…). Se compila el tema base
 * con Tailwind, como en su proyecto: `--theme()` se resuelve ahí.
 */
type Compile = (
  css: string,
  options: { base: string; onDependency(path: string): void },
) => Promise<{ build(candidates: string[]): string }>;
interface NodeRequire {
  (id: string): unknown;
  resolve(id: string): string;
}
const userThemeNode = (
  globalThis as unknown as { process: { cwd(): string; getBuiltinModule(id: string): unknown } }
).process;

async function compileTheme(user: string): Promise<string> {
  const { createRequire } = userThemeNode.getBuiltinModule('node:module') as {
    createRequire(from: string): NodeRequire;
  };
  const { readFileSync } = userThemeNode.getBuiltinModule('node:fs') as {
    readFileSync(path: string, encoding: 'utf8'): string;
  };
  const root = userThemeNode.cwd();
  // `@tailwindcss/node` viene con `@tailwindcss/postcss`: se busca desde él.
  const own = createRequire(`${root}/package.json`);
  const { compile } = createRequire(own.resolve('@tailwindcss/postcss'))('@tailwindcss/node') as {
    compile: Compile;
  };
  const theme = readFileSync(`${root}/packages/ui-core/src/lib/theme/theme-base.css`, 'utf8');
  const { build } = await compile(`@import "tailwindcss";\n${theme}\n${user}`, {
    base: `${root}/apps/docs/src`,
    onDependency: () => undefined,
  });
  return build([
    'text-primary',
    'border-primary',
    'text-destructive',
    'font-[family-name:var(--mimi-font-button,--theme(--font-sans))]',
  ]).replace(/\s+/g, ' ');
}

describe('El @theme del usuario', () => {
  it('sin él, los colores siguen a los tokens de Mimi (también en un tema anidado)', async () => {
    const css = await compileTheme('');
    expect(css).toContain('color: var(--mimi-primary-text, var(--mimi-primary))');
    expect(css).toContain('border-color: var(--mimi-primary-edge, var(--mimi-primary))');
    expect(css).toContain('color: var(--mimi-destructive-text, var(--mimi-destructive))');
  });

  it('con él, sus colores y su letra ganan', async () => {
    const css = await compileTheme(
      '@theme { --color-primary: red; --color-destructive: blue; --font-sans: Inter; }',
    );
    expect(css).toContain('color: var(--mimi-primary-text, var(--color-primary))');
    expect(css).toContain('border-color: var(--mimi-primary-edge, var(--color-primary))');
    expect(css).toContain('color: var(--mimi-destructive-text, var(--color-destructive))');
    expect(css).toContain('font-family: var(--mimi-font-button,var(--font-sans))');
  });
});
