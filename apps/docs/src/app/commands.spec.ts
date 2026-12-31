/**
 * El sitio y los READMEs no muestran comandos que no funcionan (tareas 3.9 y L.1). El comando
 * `mimi` no existe ni está anunciado (las tareas 5.3 y 5.4 se quitaron del plan, decisiones D4 a
 * D8): `mimi add`, `mimi list`, `mimi theme` y `mimi update` no pueden aparecer, tampoco como
 * «próximamente». Para actualizar, lo que existe: `ng g mimi` con `--all`, `--adapted`,
 * `--overwrite`, `--partial` y `--dry-run`.
 *
 * `ng g ui` sigue funcionando (alias del schematic `mimi`), pero no se muestra: la forma
 * principal es `ng g mimi <nombre>` y la larga, `ng g @mimi-ng/cli:ui <nombre>`, que sí se muestra.
 *
 * Las pruebas corren en Node (Vitest): se leen los archivos con fs sin importarlo, como en
 * packages/ui-core/src/lib/imports.spec.ts.
 */
interface Dirent {
  name: string;
  isDirectory(): boolean;
}
interface NodeFs {
  readdirSync(path: string, options: { withFileTypes: true }): Dirent[];
  readFileSync(path: string, encoding: 'utf8'): string;
}
interface NodePath {
  join(...parts: string[]): string;
  relative(from: string, to: string): string;
}
declare const process: { cwd(): string; getBuiltinModule(id: string): unknown };

const fs = process.getBuiltinModule('node:fs') as NodeFs;
const path = process.getBuiltinModule('node:path') as NodePath;

const ROOT = path.join(process.cwd(), 'apps', 'docs', 'src', 'app');

// Se arman por partes para que este archivo no se detecte a sí mismo.
const NOT_YET = ['add', 'list', 'theme', 'update'].map((cmd) => new RegExp(`\\bmimi ${cmd}\\b`));
// Solo la forma corta: `ng g @mimi-ng/cli:ui` no coincide.
const SHORT_UI = new RegExp(`\\bng (g|generate) ${'ui'}\\b`);

function files(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return files(full);
    const source = /\.(ts|html)$/.test(entry.name) && !entry.name.endsWith('.spec.ts');
    return source ? [full] : [];
  });
}

describe('comandos del sitio', () => {
  // El sitio y los READMEs (GitHub y npm): la misma regla.
  const readmes = [
    path.join(process.cwd(), 'README.md'),
    path.join(process.cwd(), 'packages', 'cli', 'README.md'),
  ];
  const all = [...files(ROOT), ...readmes];

  it('revisa también los READMEs', () => {
    for (const readme of readmes) expect(fs.readFileSync(readme, 'utf8').length).toBeGreaterThan(0);
  });

  it('encuentra los archivos del sitio', () => {
    expect(all.some((f) => f.endsWith(path.join('pages', 'home-page.html')))).toBe(true);
  });

  it('no muestra comandos de mimi que todavía no existen', () => {
    const offenders = all.filter((file) => {
      const text = fs.readFileSync(file, 'utf8');
      return NOT_YET.some((re) => re.test(text));
    });
    expect(offenders.map((f) => path.relative(ROOT, f))).toEqual([]);
  });

  it('no muestra ng g ui (se muestra ng g mimi), pero sí la forma larga', () => {
    expect(SHORT_UI.test('ng g ' + 'ui button')).toBe(true);
    expect(SHORT_UI.test('ng g @mimi-ng/cli:ui button')).toBe(false);
    const offenders = all.filter((file) => SHORT_UI.test(fs.readFileSync(file, 'utf8')));
    expect(offenders.map((f) => path.relative(ROOT, f))).toEqual([]);
  });

  it('donde se habla de actualizar, describe ng g mimi con sus opciones', () => {
    const cli = fs.readFileSync(readmes[1], 'utf8');
    const install = fs.readFileSync(
      // Desde la plantilla nueva (1.0-20), los textos de Instalación están aquí (D12).
      path.join(ROOT, 'pages', 'docs', 'guides', 'installation.es.ts'),
      'utf8',
    );
    for (const text of [cli, install]) {
      for (const flag of ['--overwrite', '--partial', '--dry-run']) expect(text).toContain(flag);
    }
  });
});
