// Protección 9 (0.13.0): lo que suma cada componente a una app vacía, como la paga quien lo instala.
//
// Por cada componente hace una app con lo que copiaría la CLI (`registry.json`: el componente y lo
// que necesita, con el tema), la compila en producción y resta la app vacía sin Mimi. Compara con
// `baseline.json`, el punto de partida, y falla si algo creció más que el margen. Mide también
// `components.css` y `blocks.css` del sitio, si está compilado.
//
//   node apps/weight/measure.mjs [componente …]
//     --save            guarda la medida como punto de partida (para un aumento que vale la pena)
//     --from <carpeta>  mide otra copia del repo (por ejemplo, la de main)
//     --json <archivo>  escribe la medida ahí
import { spawn } from 'node:child_process';
import {
  appendFileSync,
  copyFileSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { availableParallelism } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { gzipSync } from 'node:zlib';

const here = dirname(fileURLToPath(import.meta.url));
const repo = join(here, '..', '..');
const work = join(repo, 'tmp', 'weight');
const baselineFile = join(here, 'baseline.json');

/** Crecer hasta aquí no avisa: 0,5 kB, o el 1 % en lo grande. En gzip, la mitad. */
const slack = (before, gzip) => Math.max(gzip ? 250 : 500, before * 0.01);

const argv = process.argv.slice(2);
const flag = (name) => {
  const at = argv.indexOf(name);
  return at < 0 ? undefined : argv.splice(at, 2)[1];
};
const from = resolve(flag('--from') ?? repo);
const jsonFile = flag('--json');
const save = argv.includes('--save');
const only = argv.filter((arg) => !arg.startsWith('--'));

const lib = join(from, 'packages', 'ui-core', 'src', 'lib');
const { items } = JSON.parse(readFileSync(join(from, 'packages/cli/src/registry.json'), 'utf8'));
const components = Object.keys(items).filter((name) => items[name].type === 'component');

/** Un componente y todo lo que la CLI copia con él. */
function closure(names, seen = new Set()) {
  for (const name of names) {
    if (seen.has(name)) continue;
    seen.add(name);
    closure(items[name].registryDependencies ?? [], seen);
  }
  return [...seen].map((name) => items[name]);
}

/** La app de un caso, en tmp/weight/<id>. Devuelve cuántas líneas se copiaron con el componente. */
function writeApp(id, { install, source }, mimi) {
  const root = join(work, id);
  const src = join(root, 'src');
  mkdirSync(join(src, 'app'), { recursive: true });
  const parts = closure(install);
  let lines = 0;
  const copy = (file) => {
    const to = join(src, 'app/components/ui', file.replace(/^components\//, ''));
    mkdirSync(dirname(to), { recursive: true });
    copyFileSync(join(lib, file), to);
    return readFileSync(to, 'utf8').split('\n').length - 1;
  };
  for (const { type, files } of parts)
    if (type !== 'theme') for (const f of files) lines += copy(f);
  const imports = [...new Set(parts.flatMap(({ cssImports = [] }) => cssImports))];
  if (mimi) {
    copy('theme/theme-base.css');
    imports.unshift('./app/components/ui/theme/theme-base.css');
  }
  writeFileSync(
    join(src, 'styles.css'),
    `@import 'tailwindcss' source(none);\n${imports.map((path) => `@import '${path}';\n`).join('')}@source './app';\n`,
  );
  writeFileSync(join(src, 'app/app.ts'), source);
  writeFileSync(
    join(src, 'index.html'),
    '<!doctype html><html><head><base href="/" /></head><body><app-root></app-root></body></html>\n',
  );
  writeFileSync(
    join(src, 'main.ts'),
    `import { bootstrapApplication } from '@angular/platform-browser';
import { App } from './app/app';

bootstrapApplication(App).catch((error) => console.error(error));
`,
  );
  writeFileSync(join(root, '.postcssrc.json'), '{ "plugins": { "@tailwindcss/postcss": {} } }\n');
  writeFileSync(
    join(root, 'tsconfig.json'),
    JSON.stringify({
      compilerOptions: {
        target: 'ES2022',
        module: 'preserve',
        strict: true,
        skipLibCheck: true,
        isolatedModules: true,
        experimentalDecorators: true,
        importHelpers: true,
        types: [],
        paths: { '@/components/ui/*': ['./src/app/components/ui/*'] },
      },
      angularCompilerOptions: { enableI18nLegacyMessageIdFormat: false },
      include: ['src/**/*.ts'],
    }),
  );
  return lines;
}

const project = (id) => ({
  projectType: 'application',
  root: id,
  sourceRoot: `${id}/src`,
  architect: {
    build: {
      builder: '@angular/build:application',
      options: {
        outputPath: `dist/${id}`,
        browser: `${id}/src/main.ts`,
        index: `${id}/src/index.html`,
        tsConfig: `${id}/tsconfig.json`,
        styles: [`${id}/src/styles.css`],
        extractLicenses: false,
      },
    },
  },
});

const ng = join(repo, 'node_modules', '@angular', 'cli', 'bin', 'ng.js');
const build = (id) =>
  new Promise((done, fail) => {
    const child = spawn(process.execPath, [ng, 'build', id], {
      cwd: work,
      env: { ...process.env, NG_CLI_ANALYTICS: 'false', CI: 'true', NO_COLOR: '1' },
      timeout: 240_000,
    });
    let out = '';
    child.stdout.on('data', (data) => (out += data));
    child.stderr.on('data', (data) => (out += data));
    child.on('close', (code) => (code === 0 ? done() : fail(new Error(`${id}: ${code}\n${out}`))));
  });

/** Crudo y gzip. El JS inicial va aparte del que se carga después; el CSS, entero. */
function sizes(id) {
  const dir = join(work, 'dist', id, 'browser');
  const html = readFileSync(join(dir, 'index.html'), 'utf8');
  const total = { js: 0, jsGzip: 0, later: 0, laterGzip: 0, css: 0, cssGzip: 0 };
  for (const file of readdirSync(dir).filter((name) => /\.(js|css)$/.test(name))) {
    const content = readFileSync(join(dir, file));
    const kind = file.endsWith('.css') ? 'css' : html.includes(file) ? 'js' : 'later';
    total[kind] += content.length;
    total[`${kind}Gzip`] += gzipSync(content).length;
  }
  return total;
}

const { casesFor } = await import(pathToFileURL(join(here, 'cases.mjs')));
const cases = Object.entries(casesFor(components)).filter(
  ([name, { install }]) => !only.length || only.includes(name) || only.includes(install[0]),
);

rmSync(work, { recursive: true, force: true, maxRetries: 5 });
mkdirSync(work, { recursive: true });
const EMPTY = 'vacia';
const jobs = cases.map(([name, one], i) => ({ name, id: `caso-${i}`, one }));
writeApp(EMPTY, casesFor([])['app vacía, con el tema'], false);
for (const job of jobs) job.lines = writeApp(job.id, job.one, true);
writeFileSync(
  join(work, 'angular.json'),
  JSON.stringify({
    version: 1,
    cli: { cache: { enabled: false } },
    projects: Object.fromEntries(
      [EMPTY, ...jobs.map(({ id }) => id)].map((id) => [id, project(id)]),
    ),
  }),
);

const queue = [EMPTY, ...jobs.map(({ id }) => id)];
const workers = Math.max(1, Math.min(6, Math.floor(availableParallelism() / 2)));
await Promise.all(
  Array.from({ length: workers }, async () => {
    for (let id = queue.shift(); id; id = queue.shift()) await build(id);
  }),
);

const empty = sizes(EMPTY);
const now = {};
for (const { name, id, lines } of jobs) {
  const size = sizes(id);
  now[name] = { lines };
  for (const key of Object.keys(size)) now[name][key] = size[key] - empty[key];
}

// Las dos hojas del sitio, que no entran en ningún presupuesto.
const site = join(from, 'dist', 'docs', 'browser');
if (!only.length && existsSync(site)) {
  for (const sheet of ['components', 'blocks']) {
    const file = readdirSync(site).find((name) =>
      new RegExp(`^${sheet}(-\\w+)?\\.css$`).test(name),
    );
    const content = readFileSync(join(site, file));
    now[`${sheet}.css del sitio`] = { css: content.length, cssGzip: gzipSync(content).length };
  }
}

const sorted = (record) => Object.fromEntries(Object.entries(record));
if (jsonFile) writeFileSync(jsonFile, `${JSON.stringify(sorted(now), null, 2)}\n`);
const before = existsSync(baselineFile) ? JSON.parse(readFileSync(baselineFile, 'utf8')) : {};
if (save)
  writeFileSync(
    baselineFile,
    `${JSON.stringify({ ...(only.length && before), ...now }, null, 2)}\n`,
  );

const kb = (bytes) => (bytes === undefined ? '—' : (bytes / 1000).toFixed(2).replace('.', ','));
const COLUMNS = [
  ['js', 'JS inicial'],
  ['jsGzip', 'gzip'],
  ['later', 'JS después'],
  ['laterGzip', 'gzip'],
  ['css', 'CSS'],
  ['cssGzip', 'gzip'],
];
const grown = [];
const cell = (name, key) => {
  const value = now[name][key];
  const old = before[name]?.[key];
  if (value === undefined) return '—';
  const change = old === undefined ? 0 : value - old;
  if (change > slack(old ?? 0, key.endsWith('Gzip'))) {
    const label = key.replace('Gzip', ' en gzip').replace('later', 'JS después');
    grown.push(`${name}: ${label}, de ${kb(old)} a ${kb(value)} kB`);
  }
  return change ? `${kb(value)} (${change > 0 ? '+' : ''}${kb(change)})` : kb(value);
};
const table = [
  `Lo que suma a una app vacía, en kB (entre paréntesis, frente al punto de partida):\n`,
  `| Componente | Líneas | ${COLUMNS.map(([, title]) => title).join(' | ')} |`,
  `| --- |${' ---: |'.repeat(COLUMNS.length + 1)}`,
  ...Object.keys(now).map(
    (name) =>
      `| ${name} | ${now[name].lines ?? '—'} | ${COLUMNS.map(([key]) => cell(name, key)).join(' | ')} |`,
  ),
].join('\n');
console.log(table);
const summary = process.env['GITHUB_STEP_SUMMARY'];
if (summary) appendFileSync(summary, `${table}\n`);

const fresh = Object.keys(now).filter((name) => !before[name]);
if (fresh.length && !save) {
  console.log(`\nSin punto de partida (guárdalo con --save): ${fresh.join(', ')}`);
}
if (grown.length && !save) {
  for (const text of grown) console.log(process.env['CI'] ? `::warning::Pesa más. ${text}` : text);
  console.error(
    `\n${grown.length} medidas crecieron más que el margen. Si vale la pena, guárdalas: pnpm weight --save`,
  );
  process.exit(1);
}
