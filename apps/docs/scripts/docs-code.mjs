// Protección 8 (0.13.0): el código que enseña la documentación compila tal como se copia.
//
// Saca cada bloque de TypeScript de las páginas del sitio (español e inglés: «Uso», las guías, los
// formularios, los textos…) y de los dos README, lo escribe en un archivo y lo compila con las
// plantillas estrictas, igual que lo haría quien lo pega en su proyecto. Falla si le falta un import,
// un miembro o una clase. Además, mira lo que Angular no dice: un atributo de Mimi en la plantilla
// (`mimiBtn`) cuya directiva no está en `imports` compila sin avisar y no hace nada.
//
// Lo que sale de un archivo del repo (los ejemplos y los Blocks) ya lo compila `ng build`, y no se
// repite. Corre en `pnpm test`.
//
// Uso: node apps/docs/scripts/docs-code.mjs
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { APP, require, ROOT } from './load-ts.mjs';

const OUT = join(ROOT, 'tmp', 'docs-code');
const UI = join(ROOT, 'packages', 'ui-core', 'src', 'lib');
const ts = require('typescript');

const { CONTENT_EN, CONTENT_ES } = require(join(APP, 'llms', 'content.ts'));
const { buildLlms, LLMS_TEXT_EN, LLMS_TEXT_ES } = require(join(APP, 'llms', 'llms.ts'));
const { DOCS_NAV_EN } = require(join(APP, 'layout', 'docs-nav.ts'));
const { SITE_TEXT_EN } = require(join(APP, 'i18n', 'en', 'site.ts'));

function walk(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) return walk(full);
    return entry.name.endsWith('.ts') && !entry.name.endsWith('.spec.ts') ? [full] : [];
  });
}
const text = (file) => readFileSync(file, 'utf8').replace(/\r\n/g, '\n').trim();

// ── Los bloques ──────────────────────────────────────────────────────────────────────────

const pages = [
  ...buildLlms(CONTENT_ES, LLMS_TEXT_ES).files,
  ...buildLlms(CONTENT_EN, LLMS_TEXT_EN, { nav: DOCS_NAV_EN, prefix: '/en', t: SITE_TEXT_EN })
    .files,
  ...['README.md', 'packages/cli/README.md'].map((path) => ({
    path,
    content: text(join(ROOT, path)),
  })),
];

const uiFiles = walk(UI);
/** Los Blocks, como los deja la CLI: se compilan aparte, cada uno con su plantilla. */
const blockEntries = CONTENT_ES.filter((entry) => entry.kind === 'block');
const inRepo = new Set([
  ...[...uiFiles, ...walk(join(APP, 'pages'))].map(text),
  ...blockEntries.flatMap(({ page }) => page.files.map((file) => file.code.trim())),
]);

const blocks = new Map();
for (const { path, content } of pages) {
  let section = '';
  for (const [, heading, lang, code] of content
    .replace(/\r\n/g, '\n')
    .matchAll(/^(#+ .*)$|^```([\w-]*)\n([\s\S]*?)^```/gm)) {
    if (heading) section = heading.replace(/^#+ /, '');
    if (!/^(ts|typescript|angular-ts)$/.test(lang ?? '')) continue;
    const trimmed = code.trim();
    if (inRepo.has(trimmed) || blocks.has(trimmed)) continue;
    blocks.set(trimmed, { where: `${path} · ${section}`, code: trimmed });
  }
}

// ── Compilar ─────────────────────────────────────────────────────────────────────────────

rmSync(OUT, { recursive: true, force: true });
mkdirSync(join(OUT, 'archivos'), { recursive: true });

/** Los archivos de cada Block, como los deja la CLI: su «Uso» se comprueba contra ellos. */
const blockFiles = new Map();
for (const entry of blockEntries) {
  for (const file of entry.page.files) {
    const target = join(OUT, 'archivos', entry.page.name, file.name);
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, file.code);
  }
  blockFiles.set(
    `${entry.page.name}.md`,
    entry.page.files.map((file) => `${entry.page.name}/${file.name.replace(/\.ts$/, '')}`),
  );
}

/**
 * Los imports que apuntan a un archivo de quien lee. Si es del Block de la página, el suyo; si es
 * un servicio tuyo (`./auth`), aquí no existe: se declara con cualquier miembro, para comprobar lo
 * demás.
 */
const stubs = new Map();
function withStubs({ where, code }) {
  const own = blockFiles.get(where.split(' · ')[0].split('/').at(-1)) ?? [];
  return code.replace(
    /(import\s*(?:type\s*)?\{([^}]*)\}\s*from\s*|import\()'(\.[^']*)'/g,
    (_, head, names, path) => {
      const name = path.replace(/^[./]+/, '');
      const [, inBlock] = /^(?:pages|blocks)\/(.+)$/.exec(name) ?? [];
      const real =
        inBlock &&
        own.find((file) => file.endsWith(`/${inBlock}`) || file.endsWith(`/${inBlock}/index`));
      if (real) return `${head}'./archivos/${real}'`;
      const stub = name.replace(/\W+/g, '-');
      const used = names ?? [...code.matchAll(/\(\(?m\)? => m\.(\w+)\)/g)].map((m) => m[1]).join();
      const known = stubs.get(stub) ?? new Set();
      for (const id of used.split(',').map((n) => n.trim().replace(/^type /, ''))) {
        if (id) known.add(id);
      }
      stubs.set(stub, known);
      return `${head}'./archivos/${stub}'`;
    },
  );
}

const files = new Map();
const problems = [];
for (const block of blocks.values()) {
  // Uno que no es ni TypeScript válido va aparte: con él, el compilador no mira los demás.
  const [syntax] = ts.transpileModule(block.code, {
    reportDiagnostics: true,
    fileName: 'bloque.ts',
    compilerOptions: { target: ts.ScriptTarget.ES2022, experimentalDecorators: true },
  }).diagnostics;
  if (syntax) {
    const line = block.code.slice(0, syntax.start).split('\n').length - 1;
    problems.push(
      `${block.where}\n    No es un archivo entero: ${ts.flattenDiagnosticMessageText(syntax.messageText, ' ')}\n    > ${block.code.split('\n')[line]}`,
    );
    continue;
  }
  const name = block.where
    .toLowerCase()
    .replace(/\.md\b/, '')
    .replace(/[^a-z0-9]+/g, '-');
  let file = join(OUT, `${name.replace(/^-|-$/g, '')}.ts`);
  for (let i = 2; files.has(file); i++) file = file.replace(/(-v\d+)?\.ts$/, `-v${i}.ts`);
  // `export {}`: cada bloque es su propio archivo, aunque no importe ni exporte nada.
  writeFileSync(file, `${withStubs(block)}\nexport {};\n`);
  files.set(file, block);
}
for (const [name, ids] of stubs) {
  const lines = [...ids].map((id) =>
    /^[A-Z][A-Z0-9_]+$/.test(id)
      ? `export const ${id}: import('@angular/router').Routes = [];`
      : `@Component({ selector: '${name}-${id.toLowerCase()}', template: '' })\nexport class ${id} {\n  [member: string]: any;\n}`,
  );
  writeFileSync(
    join(OUT, 'archivos', `${name}.ts`),
    `import { Component } from '@angular/core';\n${lines.join('\n')}\nexport const unused = Component;\n`,
  );
}
writeFileSync(
  join(OUT, 'tsconfig.json'),
  JSON.stringify({
    extends: '../../tsconfig.base.json',
    // Solo por los servicios declarados arriba, que aceptan cualquier miembro.
    compilerOptions: { noPropertyAccessFromIndexSignature: false },
    include: ['./**/*.ts'],
  }),
);

const where = (file) => files.get(join(file))?.where ?? relative(ROOT, file);
const ng = await import('@angular/compiler-cli');
// `vitest/globals`, como el `tsconfig.spec.json` de `ng new`: la guía «Pruebas» usa `it` y `expect`.
const config = ng.readConfiguration(join(OUT, 'tsconfig.json'), {
  noEmit: true,
  types: ['vitest/globals'],
});
const result = ng.performCompilation({ ...config, options: { ...config.options, noEmit: true } });
for (const d of [...config.errors, ...result.diagnostics]) {
  const message = ts.flattenDiagnosticMessageText(d.messageText, '\n    ');
  const line = d.file ? d.file.getLineAndCharacterOfPosition(d.start ?? 0).line : -1;
  const code = d.file?.text.split('\n')[line]?.trim() ?? '';
  problems.push(`${d.file ? where(d.file.fileName) : 'docs-code'}\n    ${message}\n    > ${code}`);
}

// ── Lo que Angular no dice: un atributo de Mimi sin su directiva ─────────────────────────

/** `mimiBtn` → las clases cuyo selector lo lleva; y lo que hay en cada `Mimi…Imports`. */
const byAttribute = new Map();
const groups = new Map();
const inputs = new Set();
for (const source of uiFiles.map(text)) {
  for (const [, selector, name] of source.matchAll(
    /selector:\s*(['`][^'`]*['`])[\s\S]*?export class (\w+)/g,
  )) {
    for (const [, attribute] of selector.matchAll(/\[(mimi\w+)\]/g)) {
      byAttribute.set(attribute, [...(byAttribute.get(attribute) ?? []), name]);
    }
  }
  for (const [, name, list] of source.matchAll(
    /export const (Mimi\w*Imports)[^=]*=\s*\[([^\]]*)\]/g,
  ))
    groups.set(name, list.match(/\w+/g) ?? []);
  for (const [, alias] of source.matchAll(/alias: '(mimi\w+)'/g)) inputs.add(alias);
}
const expand = (name) => (groups.get(name) ?? []).flatMap((id) => [id, ...expand(id)]);

for (const { where: at, code } of blocks.values()) {
  const component = /template:\s*`([\s\S]*?)`/g;
  const imported = new Set([...code.matchAll(/\w+/g)].flatMap(([id]) => [id, ...expand(id)]));
  for (const [, template] of code.matchAll(component)) {
    const attributes = [...template.matchAll(/<[a-z][\w-]*((?:"[^"]*"|'[^']*'|[^>"'])*)>/g)]
      .flatMap(([, tag]) => [...tag.replace(/"[^"]*"|'[^']*'/g, '""').matchAll(/\bmimi[A-Z]\w*/g)])
      .map(([name]) => name);
    for (const name of new Set(attributes)) {
      const classes = byAttribute.get(name);
      if (classes?.some((id) => imported.has(id)) || (!classes && inputs.has(name))) continue;
      problems.push(
        `${at}\n    ${name}: ${classes ? `falta ${[...new Set(classes)].join(' o ')} en imports` : 'no existe en Mimi'}`,
      );
    }
  }
}

if (problems.length > 0) {
  console.error(problems.join('\n\n'));
  console.error(`\ndocs-code: ${problems.length} problemas en ${blocks.size} bloques`);
  process.exit(1);
}
console.log(`docs-code: ${blocks.size} bloques de la documentación compilan tal como se copian`);
