// Carga las configuraciones de las páginas (DocPage, GuidePage y BlockPage) desde Node, sin compilar
// el sitio (D-6, decidido por el usuario el 08/12/2026): `typescript` (ya instalado) transpila cada
// archivo a CommonJS, los alias de tsconfig.base.json se resuelven a mano y los
// `import x from './a' with { loader: 'text' }` (el código de los ejemplos) se leen como texto. Lo
// usan llms.mjs y docs-code.mjs.
import { existsSync, readFileSync } from 'node:fs';
import Module, { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
export const APP = join(ROOT, 'apps', 'docs', 'src', 'app');
export const require = createRequire(import.meta.url);
const ts = require('typescript');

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
// componentes de los ejemplos (su código se lee como texto, abajo). Era casi todo el tiempo de
// llms.mjs (de 60 a 8 s en Windows). En su lugar, una clase vacía por nombre.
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

// Las bibliotecas compiladas en parcial (@lucide/angular) declaran sus componentes al importarse
// y piden el compilador JIT; viene con Angular (no es una dependencia nueva). No se pinta nada.
require('@angular/compiler');
