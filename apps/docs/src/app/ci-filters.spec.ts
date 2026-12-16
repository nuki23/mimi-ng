/**
 * Los filtros de la CI (decididos por el usuario el 14/12/2026):
 * - «CLI en proyectos limpios» corre en push y en PR solo si cambia la CLI o lo que instala
 *   (`packages/**`, el lockfile, `package.json` o el propio workflow); el cron y el manual, igual.
 * - «CI», en un push a una rama `auto/…`, no corre si desde su última CI en verde solo cambiaron
 *   documentos; en los PR y en `main`, sin filtros (los checks obligatorios de `main` salen del PR).
 *
 * Los documentos que leen las pruebas o el build cuentan como código: si cambian, la CI corre.
 * Se lee con fs y se ejecuta el script con el mismo Node, sin importarlos (ver agents.spec.ts).
 */
const ciNode = (
  globalThis as unknown as {
    process: { cwd(): string; execPath: string; getBuiltinModule(id: string): unknown };
  }
).process;
const ciFs = ciNode.getBuiltinModule('node:fs') as { readFileSync(p: string, e: 'utf8'): string };
const ciChild = ciNode.getBuiltinModule('node:child_process') as {
  spawnSync(
    cmd: string,
    args: string[],
    opts: { input: string; encoding: 'utf8' },
  ): { stdout: string; status: number | null };
};

const CI_ROOT = ciNode.cwd();
const ciRead = (file: string) =>
  ciFs.readFileSync(`${CI_ROOT}/${file}`, 'utf8').replace(/\r\n/g, '\n');
const CI_SCRIPT = `${CI_ROOT}/.github/scripts/solo-documentos.mjs`;

/** El veredicto del script para una lista de archivos cambiados. */
function ciOnlyDocs(files: string[]): string {
  const result = ciChild.spawnSync(ciNode.execPath, [CI_SCRIPT], {
    input: files.join('\n'),
    encoding: 'utf8',
  });
  expect(result.status, 'el script termina bien').toBe(0);
  return result.stdout.trim();
}

/** El bloque `on:` de un workflow, hasta la siguiente clave de primer nivel. */
const ciOnBlock = (yml: string) => /\non:\n([\s\S]*?)\n[a-z]/.exec(yml)![1];

describe('filtros de la CI (14/12/2026)', () => {
  it('«CLI en proyectos limpios»: push y PR solo con cambios de la CLI; cron y manual, igual', () => {
    const on = ciOnBlock(ciRead('.github/workflows/cli-clean-projects.yml'));
    const paths = [
      "      - 'packages/**'",
      "      - 'pnpm-lock.yaml'",
      "      - 'package.json'",
      "      - '.github/workflows/cli-clean-projects.yml'",
    ].join('\n');
    expect(on).toContain(`  pull_request:\n    paths:\n${paths}`);
    expect(on).toContain(`  push:\n    branches: [main, 'auto/**']\n    paths:\n${paths}`);
    expect(on).toContain("  schedule:\n    - cron: '17 6 * * 1'");
    expect(on).toContain('  workflow_dispatch:');
  });

  it('«ng next · npm» corre solo con el cron y a mano, no en PR ni en push (M.38)', () => {
    const yml = ciRead('.github/workflows/cli-clean-projects.yml');
    const strategy = /\n {4}strategy:\n([\s\S]*?)\n {4}steps:/.exec(yml)![1];
    // La versión de prueba de Angular no está fija en la matriz: entra solo con esos eventos.
    expect(strategy).not.toMatch(/- angular: next/);
    expect(strategy).toContain(
      'include: ${{ fromJSON((github.event_name == \'schedule\' || github.event_name == \'workflow_dispatch\') && \'[{"angular":"next","pm":"npm"}]\' || \'[]\') }}',
    );
    // Angular 22, igual: los tres gestores en todos los eventos.
    expect(strategy).toContain("angular: ['22']");
    expect(strategy).toContain('pm: [npm, pnpm, yarn]');
  });

  it('«CI»: en los PR y en main, sin filtros de rutas (los checks obligatorios siempre salen)', () => {
    const on = ciOnBlock(ciRead('.github/workflows/ci.yml'));
    expect(on).not.toMatch(/paths/);
    expect(on).toContain("  push:\n    branches: [main, 'auto/**']");
    // El filtro de documentos está en «¿Corre la CI?», y solo para los push a ramas auto/….
    const ci = ciRead('.github/workflows/ci.yml');
    expect(ci).toContain('.github/scripts/solo-documentos.mjs');
  });

  // GitHub no evalúa el `name` de un trabajo que se omite: enseñaba la expresión tal cual (M.51).
  it('«CI»: nombres fijos, sin expresiones, también cuando un trabajo se omite', () => {
    const ci = ciRead('.github/workflows/ci.yml');
    const names = [...ci.matchAll(/\n {2}([a-z\d]+):\n {4}name: (.*)/g)].map((m) => [m[1], m[2]]);
    expect(names).toEqual([
      ['gate', '¿Corre la CI?'],
      ['build', 'Formato y build'],
      ['test', 'Pruebas'],
      // GitHub le añade el navegador de la matriz: «Playwright (chromium)».
      ['e2e', 'Playwright'],
    ]);
    // Y cuándo corre cada uno no cambia.
    expect(ci.match(/if: needs\.gate\.outputs\.run == 'true'/g)).toHaveLength(2);
    expect(ci).toContain('project: [chromium, firefox, webkit, android, iphone]');
  });

  // Lanza Node 15 veces: con la máquina cargada pasó de los 5 s por defecto (14/12/2026).
  it(
    'solo documentos: docs/ y los .md, salvo los que leen las pruebas o el build',
    { timeout: 20_000 },
    () => {
      expect(ciOnlyDocs(['docs/auto/ingles-2026-12-14.md'])).toBe('true');
      expect(ciOnlyDocs(['docs/plan.md', 'docs/plan/version-1.0.md', 'CHANGELOG.md'])).toBe('true');
      expect(ciOnlyDocs(['docs/diseno/sitio-nuevo.md', 'docs/proceso/e2e.md'])).toBe('true');
      // Los que lee una prueba: la CI corre.
      for (const file of [
        'CLAUDE.md',
        '.claude/agents/revisor.md',
        'README.md',
        'packages/cli/README.md',
        'docs/spec.md',
        'docs/spec/api-1.0.md',
        'docs/brand/mimi-symbol.svg',
      ]) {
        expect(ciOnlyDocs(['docs/plan.md', file]), file).toBe('false');
      }
      // El código, siempre; y sin lista (rama nueva, error), también.
      expect(ciOnlyDocs(['docs/plan.md', 'apps/docs/src/app/app.ts'])).toBe('false');
      expect(ciOnlyDocs(['packages/ui-core/src/lib/x.md'])).toBe('false');
      expect(ciOnlyDocs(['.github/workflows/ci.yml'])).toBe('false');
      expect(ciOnlyDocs([])).toBe('false');
    },
  );
});
