// Genera, al compilar, `llms.txt`, `llms-full.txt` y un `.md` por página en dist/docs/browser
// (1.0-18). Lee las configuraciones de las páginas (DocPage, GuidePage y BlockPage) con el cargador
// de load-ts.mjs, sin dependencias nuevas y sin @angular/ssr. Corre dentro de `pnpm build:docs`,
// después de `ng build`.
//
// También escribe el manifiesto (IA.1): `mimi.json` y `en/mimi.json` en el sitio. Con `--catalog`
// escribe solo ese, como `catalog.es.json` y `catalog.en.json`, en la carpeta que se le dé: lo usa
// `packages/cli/scripts/build.mjs` para meterlo en el paquete (no necesita `ng build`).
//
// Uso: node apps/docs/scripts/llms.mjs [carpeta de salida]   (por defecto, dist/docs/browser)
//      node apps/docs/scripts/llms.mjs --catalog <carpeta de salida>
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { APP, require, ROOT } from './load-ts.mjs';

const CATALOG = process.argv[2] === '--catalog';
if (CATALOG && !process.argv[3]) {
  console.error('llms: --catalog necesita la carpeta de salida');
  process.exit(1);
}
const OUT = resolve(process.argv[CATALOG ? 3 : 2] ?? join(ROOT, 'dist', 'docs', 'browser'));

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
