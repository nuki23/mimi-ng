// Genera, al compilar, `llms.txt`, `llms-full.txt` y un `.md` por página en dist/docs/browser
// (1.0-18). Lee las configuraciones de las páginas (DocPage, GuidePage y BlockPage) con un cargador
// propio (D-6, decidido por el usuario el 08/12/2026): `typescript` (ya instalado) transpila cada
// archivo a CommonJS, los alias de tsconfig.base.json se resuelven a mano y los
// `import x from './a' with { loader: 'text' }` (el código de los ejemplos) se leen como texto.
// Sin dependencias nuevas y sin @angular/ssr. Corre dentro de `pnpm build:docs`, después de
// `ng build`.
//
// También escribe el manifiesto (IA.1): `mimi.json` y `en/mimi.json` en el sitio. Con `--catalog`
// escribe solo ese, como `catalog.es.json` y `catalog.en.json`, en la carpeta que se le dé: lo usa
// `packages/cli/scripts/build.mjs` para meterlo en el paquete (no necesita `ng build`).
//
// Uso: node apps/docs/scripts/llms.mjs [carpeta de salida]   (por defecto, dist/docs/browser)
//      node apps/docs/scripts/llms.mjs --catalog <carpeta de salida>
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import Module, { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const APP = join(ROOT, 'apps', 'docs', 'src', 'app');
const CATALOG = process.argv[2] === '--catalog';
if (CATALOG && !process.argv[3]) {
  console.error('llms: --catalog necesita la carpeta de salida');
  process.exit(1);
}
const OUT = resolve(process.argv[CATALOG ? 3 : 2] ?? join(ROOT, 'dist', 'docs', 'browser'));
const require = createRequire(import.meta.url);
const ts = require('typescript');

// ── El cargador ──────────────────────────────────────────────────────────────────────────

/** Los alias de tsconfig.base.json (`@/components/ui/*` → packages/ui-core/…). */
const tsconfig = ts.readConfigFile(join(ROOT, 'tsconfig.base.json'), ts.sys.readFile).config;
const ALIASES = Object.entries(tsconfig.compilerOptions.paths ?? {}).map(([key, [target]]) => ({
  prefix: key.replace(/\*$/, ''),
  wildcard: key.endsWith('*'),
  target: join(ROOT, target.replace(/\*$/, '')),
}));

/** Un archivo .ts para una ruta sin extensión (`./a` → `./a.ts` o `./a/index.ts`). */
function tsFile(path) {
  for (const candidate of [path, `${path}.ts`, join(path, 'index.ts')]) {
    if (candidate.endsWith('.ts') && existsSync(candidate)) return candidate;
  }
  return null;
}

/** La ruta de un import con alias o relativo a `from`; `null` si es un paquete. */
function local(request, from) {
  for (const alias of ALIASES) {
    if (alias.wildcard ? request.startsWith(alias.prefix) : request === alias.prefix) {
      return alias.wildcard ? alias.target + request.slice(alias.prefix.length) : alias.target;
    }
  }
  return request.startsWith('.') ? resolve(dirname(from), request) : null;
}

const resolveFilename = Module._resolveFilename;
Module._resolveFilename = function (request, parent, ...rest) {
  const path = parent?.filename?.endsWith('.ts') ? local(request, parent.filename) : null;
  const file = path && tsFile(path);
  if (file) return file;
  return resolveFilename.call(this, request, parent, ...rest);
};

// Lo que solo se pinta no se carga: los íconos (al importarlos se compilan todos, más de mil) y los
// componentes de los ejemplos (su código se lee como texto, abajo). Era casi todo el tiempo de este
// script (de 60 a 8 s en Windows). En su lugar, una clase vacía por nombre.
const painted = new Proxy({}, { get: (_, name) => (name === '__esModule' ? true : class {}) });
const load = Module._load;
Module._load = function (request, ...rest) {
  if (request === '@lucide/angular' || request.endsWith('.example')) return painted;
  return load.call(this, request, ...rest);
};

/** `import x from './a' with { loader: 'text' };` → `const x = "<el texto de ./a.ts>";` */
const TEXT_IMPORT = /import\s+(\w+)\s+from\s+'([^']+)'\s+with\s+\{\s*loader:\s*'text',?\s*\};?/g;

Module._extensions['.ts'] = (module, filename) => {
  const source = readFileSync(filename, 'utf8').replace(TEXT_IMPORT, (_, name, spec) => {
    const path = local(spec, filename);
    const file = (path && tsFile(path)) ?? path;
    return `const ${name} = ${JSON.stringify(readFileSync(file, 'utf8'))};`;
  });
  const { outputText } = ts.transpileModule(source, {
    fileName: filename,
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      experimentalDecorators: true,
      esModuleInterop: true,
    },
  });
  module._compile(outputText, filename);
};

// ── Los archivos ─────────────────────────────────────────────────────────────────────────

// Las bibliotecas compiladas en parcial (@lucide/angular) declaran sus componentes al importarse
// y piden el compilador JIT; viene con Angular (no es una dependencia nueva). No se pinta nada.
require('@angular/compiler');

const { CONTENT_EN, CONTENT_ES } = require(join(APP, 'llms', 'content.ts'));
const { buildLlms, LLMS_TEXT_EN, LLMS_TEXT_ES } = require(join(APP, 'llms', 'llms.ts'));
const { DOCS_NAV_EN, DOCS_NAV_ES } = require(join(APP, 'layout', 'docs-nav.ts'));
const { SITE_TEXT_EN } = require(join(APP, 'i18n', 'en', 'site.ts'));
const { buildManifest } = require(join(APP, 'llms', 'manifest.ts'));
const { aheadNotice } = require(join(APP, 'llms', 'ahead.ts'));
const { NEXT_VERSION } = require(join(APP, 'next-version.ts'));
const { version } = require(join(ROOT, 'packages', 'cli', 'package.json'));
// El catálogo del paquete describe lo que trae el paquete: sin la próxima versión.
const next = CATALOG ? '' : NEXT_VERSION;
const notice = (lang) => (next ? aheadNotice(lang, version, next) : '');

if (!existsSync(OUT)) {
  console.error(`llms: no existe ${OUT} (¿corrió ng build?)`);
  process.exit(1);
}

function write(path, content) {
  const file = join(OUT, path);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, content);
}

// Un import de texto que el cargador no reconoció deja `undefined` donde iba el código.
const source = (example) =>
  [example, example.more].filter(Boolean).every((e) => typeof e.source === 'string');
for (const entry of CONTENT_ES) {
  if (entry.kind !== 'component') continue;
  const examples = [entry.page.demo, ...Object.values(entry.page.examples).flat()];
  if (!examples.every(source)) {
    console.error(
      `llms: ${entry.path}: un ejemplo sin código (¿un import de texto con otra forma?)`,
    );
    process.exit(1);
  }
}

// El manifiesto (IA.1), en los dos idiomas: los mismos datos en el sitio y en el paquete.
const manifests = {
  es: buildManifest(CONTENT_ES, version, { nav: DOCS_NAV_ES, next }),
  en: buildManifest(CONTENT_EN, version, { nav: DOCS_NAV_EN, t: SITE_TEXT_EN, next }),
};
if (CATALOG) {
  for (const [lang, manifest] of Object.entries(manifests)) {
    write(`catalog.${lang}.json`, JSON.stringify(manifest));
  }
  console.log(`llms: catalog.es.json y catalog.en.json en ${OUT}`);
  process.exit(0);
}

// Español en la raíz; inglés bajo /en (1.0-22), con su menú, sus textos y sus enlaces.
const languages = [
  {
    dir: '',
    manifest: manifests.es,
    output: buildLlms(CONTENT_ES, LLMS_TEXT_ES, { notice: notice('es') }),
  },
  {
    dir: 'en/',
    manifest: manifests.en,
    output: buildLlms(CONTENT_EN, LLMS_TEXT_EN, {
      nav: DOCS_NAV_EN,
      prefix: '/en',
      t: SITE_TEXT_EN,
      notice: notice('en'),
    }),
  },
];
for (const { dir, manifest, output } of languages) {
  const json = JSON.stringify(manifest);
  write(`${dir}mimi.json`, json);
  console.log(
    `llms: /${dir}mimi.json (${(Buffer.byteLength(json) / 1000).toFixed(1)} kB): ${manifest.components.length} componentes y ${manifest.blocks.length} Blocks`,
  );
  write(`${dir}llms.txt`, output.index);
  write(`${dir}llms-full.txt`, output.full);
  for (const file of output.files) write(`${dir}${file.path.replace(/^\//, '')}`, file.content);
  console.log(
    `llms: /${dir}llms.txt, /${dir}llms-full.txt (${(Buffer.byteLength(output.full) / 1000).toFixed(1)} kB) y ${output.files.length} .md en ${OUT}`,
  );
}
