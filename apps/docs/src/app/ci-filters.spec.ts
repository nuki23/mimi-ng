/**
 * Los filtros de la CI (decididos por el usuario el 14/12/2026):
 * - «CLI en proyectos limpios» corre en push y en PR solo si cambia la CLI o lo que instala
 *   (`packages/**`, el lockfile, `package.json` o el propio workflow); el cron y el manual, igual.
 * - «CI · rama» (los push a una rama `auto/…`) no corre si desde su última corrida en verde solo
 *   cambiaron documentos; «CI» (los PR y `main`) corre siempre: los checks obligatorios de `main`
 *   salen del PR. Desde la 0.9.7 (M.53) son dos workflows, con nombres distintos.
 *
 * Los documentos que leen las pruebas o el build cuentan como código: si cambian, la CI corre.
 * Se lee con fs y se ejecuta el script con el mismo Node, sin importarlos (ver agents.spec.ts).
 */
const ciNode = (
  globalThis as unknown as {
    process: { cwd(): string; execPath: string; getBuiltinModule(id: string): unknown };
  }
).process;
const ciFs = ciNode.getBuiltinModule('node:fs') as {
  readFileSync(p: string, e: 'utf8'): string;
  readdirSync(p: string): string[];
};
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

/** Los workflows del repo. */
const CI_WORKFLOWS = ciFs
  .readdirSync(`${CI_ROOT}/.github/workflows`)
  .filter((file) => file.endsWith('.yml'))
  .map((file) => `.github/workflows/${file}`);

/** Los checks que exige el ruleset `proteger-main` (desde el 17/12/2026, con «Pruebas»). */
const REQUIRED_CHECKS = [
  'Formato y build',
  'Pruebas',
  ...['chromium', 'firefox', 'webkit', 'android', 'iphone'].map((p) => `Playwright (${p})`),
];

/**
 * Los nombres con que salen los checks de un workflow: el `name` de cada trabajo; con matriz de
 * `project`, GitHub le añade el proyecto («Playwright (chromium)»), y con `part`, también la parte
 * («Playwright por partes (iphone, 1)»); y si el trabajo llama a otro workflow (`uses:`), sale
 * «llamador / llamado».
 */
function ciCheckNames(file: string): string[] {
  const yml = ciRead(file);
  const jobs = yml.slice(yml.indexOf('\njobs:\n') + 7);
  return jobs
    .split(/\n(?= {2}[a-z][\w-]*:\n)/)
    .filter((block) => /^ {2}[a-z][\w-]*:\n/.test(block))
    .flatMap((block) => {
      const name = /\n {4}name: (.*)/.exec(block)?.[1] ?? '';
      const uses = /\n {4}uses: \.\/(\.github\/workflows\/.*\.yml)/.exec(block)?.[1];
      if (uses) return ciCheckNames(uses).map((called) => `${name} / ${called}`);
      const projects = /\n {8}project: \[(.*)\]/.exec(block)?.[1].split(', ');
      const parts = /\n {8}part: \[(.*)\]/.exec(block)?.[1].split(', ');
      if (!projects) return [name];
      return projects.flatMap((p) =>
        parts ? parts.map((part) => `${name} (${p}, ${part})`) : [`${name} (${p})`],
      );
    });
}

/** Los que no exige `main`: van aparte porque Chromium, WebKit y Android ya no tienen margen (0.13.0). */
const EXTRA_CHECKS = [
  'Ventanas, accesibilidad y gestos (webkit-aparte)',
  'Ventanas, accesibilidad y gestos (android-aparte)',
  'Seis temas (temas, 1)',
  'Seis temas (temas, 2)',
  'Seis temas (temas, 3)',
  'Listas y tablas largas',
  'Peso por componente',
  'Aspecto frente a main',
];

/** Los proyectos que van en dos partes: su check obligatorio las reúne. */
const IN_PARTS = ['iphone', 'webkit'];

/** Los checks de «CI»: los obligatorios (dos, en dos partes) y los de aparte. */
const CI_CHECKS = [
  ...REQUIRED_CHECKS.filter((name) => !IN_PARTS.some((p) => name === `Playwright (${p})`)),
  ...IN_PARTS.flatMap((p) => [
    `Playwright por partes (${p}, 1)`,
    `Playwright por partes (${p}, 2)`,
    `Playwright (${p})`,
  ]),
  ...EXTRA_CHECKS,
];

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

  it('«Actualizar con la CLI»: Linux y Windows, con el mismo filtro, y sin ser obligatorio (0.13.0)', () => {
    const file = '.github/workflows/cli-actualiza.yml';
    const yml = ciRead(file);
    const paths = [
      "      - 'packages/**'",
      "      - 'pnpm-lock.yaml'",
      "      - 'package.json'",
      "      - '.github/scripts/cli-actualiza.mjs'",
      `      - '${file}'`,
    ].join('\n');
    expect(ciOnBlock(yml)).toContain(`  pull_request:\n    paths:\n${paths}`);
    expect(ciOnBlock(yml)).toContain(
      `  push:\n    branches: [main, 'auto/**']\n    paths:\n${paths}`,
    );
    expect(yml).toContain('        os: [ubuntu-latest, windows-latest]\n');
    expect(yml).toContain('    timeout-minutes: 40\n');
    expect(yml).toContain('node .github/scripts/cli-actualiza.mjs ');
    expect(yml).not.toContain('continue-on-error');
    for (const name of ciCheckNames(file)) expect(REQUIRED_CHECKS).not.toContain(name);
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

  it('«Última versión de Angular»: solo con el cron y a mano; no bloquea ningún PR (0.13.0)', () => {
    const file = '.github/workflows/angular-latest.yml';
    const yml = ciRead(file);
    expect(ciOnBlock(yml)).toBe("  schedule:\n    - cron: '47 6 * * 1'\n  workflow_dispatch:\n");
    expect(yml).toContain('      - run: pnpm test:ui-core\n');
    for (const name of ciCheckNames(file)) expect(REQUIRED_CHECKS).not.toContain(name);
    // Instala la mayor que usa el repo, y todos los @angular/* que llevan la versión del framework.
    const deps = JSON.parse(ciRead('package.json')) as {
      dependencies: Record<string, string>;
      devDependencies: Record<string, string>;
    };
    const major = /ANGULAR_MAJOR: '(\d+)'/.exec(yml)![1];
    expect(deps.dependencies['@angular/core'].split('.')[0]).toBe(major);
    const packages = Object.keys({ ...deps.dependencies, ...deps.devDependencies })
      .filter((name) => name.startsWith('@angular/'))
      .map((name) => name.slice('@angular/'.length))
      .filter((name) => !['build', 'cli', 'ssr'].includes(name));
    const install = yml.slice(yml.indexOf('- name: Instalar la última'));
    for (const name of packages) expect(install, name).toMatch(new RegExp(`\\b${name}\\b`));
    // `pnpm add` con un rango que la versión del repo ya cumple no instala nada: probaría lo mismo
    // de siempre. Y se comprueba contra lo publicado (revisor, 28/12/2026).
    expect(install).toContain('pnpm update --workspace-root "${packages[@]}"');
    expect(install).not.toContain('pnpm add --');
    expect(install).toContain('[ "$installed" != "$latest" ]');
    expect(install).toContain('node .github/scripts/ultima-estable.mjs "$ANGULAR_MAJOR"');
    // Sin esto, pnpm deja fuera lo publicado en las últimas 24 horas y la comparación falla.
    expect(yml).toContain("  PNPM_CONFIG_MINIMUM_RELEASE_AGE: '0'\n");
  });

  it('la última versión estable sale de lo que escribe pnpm, en sus dos formas (0.13.0)', () => {
    const latest = (input: string, major = '22') => {
      const { stdout, status } = ciChild.spawnSync(
        ciNode.execPath,
        [`${CI_ROOT}/.github/scripts/ultima-estable.mjs`, major],
        { input, encoding: 'utf8' },
      );
      return status === 0 ? stdout.trim() : `código ${status}`;
    };
    const lines = (...versions: string[]) =>
      versions.map((v) => `@angular/core@${v} '${v}'`).join('\n');
    // Una línea por versión publicada (el texto real), y en desorden.
    expect(latest(lines('22.0.0', '22.3.3', '22.3.4'))).toBe('22.3.4');
    expect(latest(lines('22.3.4', '22.3.10', '22.3.9', '22.0.0'))).toBe('22.3.10');
    // Solo la última.
    expect(latest('22.3.4\n')).toBe('22.3.4');
    // Ni las de prueba ni otra mayor.
    expect(latest(lines('22.3.4', '22.4.0-next.2', '22.3.12-rc.0', '23.0.0'))).toBe('22.3.4');
    // Nada que comparar: falla, no pasa en verde.
    expect(latest('')).toBe('código 1');
    expect(latest(lines('22.4.0-next.2', '21.2.28'))).toBe('código 1');
  });

  it('«SSR e hidratación» corre una vez, en un trabajo obligatorio con tiempo de sobra (0.13.0)', () => {
    const yml = ciRead('.github/workflows/ci.yml');
    // Chromium ya pasa de 26 de sus 30 minutos: ahí no cabe. Firefox tarda unos 10.
    expect(yml).toMatch(/if: matrix\.project == 'firefox'\n\s+run: pnpm ssr\n/);
    expect(yml.match(/pnpm ssr\n/g)).toHaveLength(1);
    expect(REQUIRED_CHECKS).toContain('Playwright (firefox)');
  });

  it('«CI»: en los PR y en main, sin filtros de rutas (los checks obligatorios siempre salen)', () => {
    const on = ciOnBlock(ciRead('.github/workflows/ci.yml'));
    expect(on).not.toMatch(/paths/);
    expect(ciRead('.github/workflows/ci.yml')).not.toContain('solo-documentos');
  });

  it('«CI · rama»: los push a auto/…, con el filtro de documentos, llamando a «CI»', () => {
    const rama = ciRead('.github/workflows/ci-rama.yml');
    expect(ciOnBlock(rama)).toBe("  push:\n    branches: ['auto/**']\n");
    expect(rama).toContain('node .github/scripts/solo-documentos.mjs');
    // La última corrida en verde, de este workflow (no de ci.yml, que ya no corre en los push).
    expect(rama).toContain('actions/workflows/ci-rama.yml/runs?branch=$BRANCH&status=success');
    // «CI» se puede llamar, y «Rama» lo llama solo si «¿Corre?» lo dice.
    expect(ciOnBlock(ciRead('.github/workflows/ci.yml'))).toContain('  workflow_call:');
    expect(rama).toMatch(
      /\n {2}ci:\n {4}name: Rama\n {4}needs: gate\n {4}if: needs\.gate\.outputs\.run == 'true'\n {4}uses: \.\/\.github\/workflows\/ci\.yml\n/,
    );
    // Los grupos de `concurrency` no coinciden: si coincidieran, GitHub cancela la llamada.
    expect(rama).toContain('  group: rama-${{ github.ref }}');
    expect(ciRead('.github/workflows/ci.yml')).toContain(
      '  group: ci-${{ github.workflow }}-${{ github.ref }}',
    );
  });

  // GitHub no evalúa el `name` de un trabajo que se omite: enseñaba la expresión tal cual (M.51).
  it('nombres fijos, sin expresiones, también cuando un trabajo se omite', () => {
    expect(ciCheckNames('.github/workflows/ci-rama.yml')).toEqual([
      'Rama · ¿Corre?',
      ...CI_CHECKS.map((name) => `Rama / ${name}`),
    ]);
    for (const file of ['.github/workflows/ci.yml', '.github/workflows/ci-rama.yml']) {
      const names = [...ciRead(file).matchAll(/\n {4}name: (.*)/g)].map((m) => m[1]);
      expect(names.join(' '), file).not.toContain('${{');
    }
  });

  // GitHub cuenta como aprobado un check obligatorio que se omite: si un push a una rama `auto/…`
  // tuviera un trabajo con el nombre de un check de `main`, un PR podría fusionarse sin que
  // corrieran sus pruebas (decisión 1 del usuario sobre la 0.9.6; M.53).
  it('los push a ramas auto/… no tienen trabajos con el nombre de un check obligatorio', () => {
    const pushToBranch = CI_WORKFLOWS.filter((file) =>
      /\n {2}push:\n {4}branches: \[[^\]]*'auto\/\*\*'/.test(`\n${ciOnBlock(ciRead(file))}`),
    );
    expect(pushToBranch.length, 'algún workflow corre en los push a ramas').toBeGreaterThan(0);
    for (const file of pushToBranch) {
      for (const name of ciCheckNames(file)) {
        expect(REQUIRED_CHECKS, `${file}: «${name}»`).not.toContain(name);
      }
    }
  });

  it('«CI» corre en los PR y en main con los nombres que exige el ruleset, y nunca se omite', () => {
    const on = ciOnBlock(ciRead('.github/workflows/ci.yml'));
    expect(on).toContain('  pull_request:\n');
    expect(on).toContain('  push:\n    branches: [main]\n');
    expect(ciCheckNames('.github/workflows/ci.yml')).toEqual(CI_CHECKS);
    // Sin `if:` en los trabajos: en los PR y en main, siempre completo. Los únicos son los que reúnen
    // las partes, que corren siempre.
    expect(ciRead('.github/workflows/ci.yml').match(/\n {4}if:.*/g)).toEqual(
      IN_PARTS.map(() => '\n    if: always()'),
    );
  });

  it('el iPhone y WebKit, en dos partes, y su check solo pasa si las dos terminaron bien (0.13.0)', () => {
    const yml = ciRead('.github/workflows/ci.yml');
    const job = (id: string) =>
      new RegExp(`\\n {2}${id}:\\n([\\s\\S]*?)(?=\\n {2}[a-z][\\w-]*:\\n|$)`).exec(yml)![1];
    // El total, el de la matriz: dos en el iPhone y en WebKit, tres en los temas. Por eso cada
    // proyecto tiene su trabajo: en una sola matriz serían cuatro.
    expect(yml).toContain(
      "${{ matrix.part && format('--shard={0}/{1}', matrix.part, strategy.job-total) }}\n",
    );
    expect(yml).toContain(
      "name: playwright-${{ matrix.project }}${{ matrix.part && format('-{0}', matrix.part) }}\n",
    );
    expect(job('e2e')).toContain('        project: [chromium, firefox, android]\n');
    for (const project of IN_PARTS) {
      const parts = job(`${project}-parts`);
      // Dos partes, cada una con sus 30 minutos, los pasos de los demás y su propio informe.
      expect(parts).toContain(`        project: [${project}]\n        part: [1, 2]\n`);
      expect(parts).toContain('    timeout-minutes: 30\n');
      expect(parts).toContain('    steps: *playwright-steps');
      // El final: depende de las dos, corre siempre, y solo vale «success» (ni failure, ni
      // cancelled, ni skipped).
      const check = job(project);
      expect(check).toContain(
        `    name: Playwright (${project})\n    needs: ${project}-parts\n    if: always()\n`,
      );
      expect(check).toContain(`RESULT: \${{ needs.${project}-parts.result }}\n`);
      expect(check).toContain('[ "$RESULT" = "success" ]');
    }
  });

  it('el peso por componente se mide con el sitio, y sin ser obligatorio (0.13.0)', () => {
    expect(ciRead('.github/workflows/ci.yml')).toContain('      - run: pnpm weight\n');
    // Cada componente tiene su punto de partida: uno nuevo se guarda con `pnpm weight --save`.
    const { items } = JSON.parse(ciRead('packages/cli/src/registry.json')) as {
      items: Record<string, { type: string }>;
    };
    const measured = JSON.parse(ciRead('apps/weight/baseline.json')) as Record<string, unknown>;
    const missing = Object.keys(items).filter(
      (name) => items[name].type === 'component' && !measured[name],
    );
    expect(missing).toEqual([]);
  });

  it('los seis temas, las listas largas y el aspecto van en trabajos aparte (0.13.0)', () => {
    for (const name of EXTRA_CHECKS) expect(REQUIRED_CHECKS).not.toContain(name);
    const yml = ciRead('.github/workflows/ci.yml');
    expect(yml).toContain('        project: [temas]\n        part: [1, 2, 3]\n');
    expect(yml).toContain('      - run: pnpm bench\n');
    // Solo la comparación con main puede quedar en rojo sin que falle la corrida: informa.
    expect(yml.match(/continue-on-error: true/g)).toHaveLength(1);
    expect(yml).toMatch(/name: Aspecto frente a main\n(?: {4}.*\n)*? {4}continue-on-error: true\n/);
    // Lo que Chromium, WebKit y Android se saltan es justo lo que corre aparte: ninguna prueba se
    // queda sin correr. «Seis temas» va solo en Chromium.
    const config = ciRead('playwright.config.ts');
    for (const name of ['chromium', 'webkit', 'android'])
      expect(config).toContain(`name: '${name}',\n      grepInvert: APART,`);
    expect(config).toContain("name: 'temas',\n      grep: APART,");
    for (const name of ['webkit-aparte', 'android-aparte'])
      expect(config).toContain(
        `name: '${name}',\n      testIgnore: SIX_THEMES,\n      grep: APART,`,
      );
    for (const name of ['firefox', 'iphone'])
      expect(config).toContain(`name: '${name}',\n      testIgnore: SIX_THEMES,\n      use:`);
  });

  it('el código de la documentación se compila en `pnpm test`, que es «Pruebas» (0.13.0)', () => {
    const { scripts } = JSON.parse(ciRead('package.json')) as { scripts: Record<string, string> };
    expect(scripts['test']).toMatch(/^pnpm test:docs-code && /);
    expect(scripts['test:docs-code']).toBe('node apps/docs/scripts/docs-code.mjs');
    expect(ciRead('.github/workflows/ci.yml')).toContain('      - run: pnpm test\n');
  });

  it('las acciones van por SHA, con su versión al lado, y ningún checkout deja el token (0.13.0)', () => {
    const versions = new Map<string, string>();
    for (const file of CI_WORKFLOWS) {
      const yml = ciRead(file);
      for (const [, uses] of yml.matchAll(/\n\s+(?:- )?uses: (.*)/g)) {
        if (uses.startsWith('./')) continue;
        expect(uses, file).toMatch(/^[\w-]+\/[\w-]+@[0-9a-f]{40} # v\d+\.\d+\.\d+$/);
        // La misma acción, en la misma versión en todos los workflows.
        const name = uses.split('@')[0];
        expect(uses, file).toBe(versions.get(name) ?? uses);
        versions.set(name, uses);
      }
      const checkouts = yml.match(/uses: actions\/checkout@/g)?.length ?? 0;
      const safe = yml.match(
        /uses: actions\/checkout@.*\n {8}with:\n {10}persist-credentials: false\n/g,
      );
      expect(safe?.length ?? 0, file).toBe(checkouts);
    }
    expect(versions.size).toBeGreaterThan(0);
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
