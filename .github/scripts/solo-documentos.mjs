// ¿Un push solo cambia documentos? (decidido por el usuario el 14/12/2026; lo usa «Rama · ¿Corre?»
// de ci-rama.yml en los push a ramas auto/…). Lee de la entrada los archivos cambiados, uno por línea,
// y escribe «true» si todos son documentos que no lee nada, o «false» si hay que correr la CI.
// Sin lista (una rama nueva, un error al pedirla), «false»: ante la duda, la CI corre.
// Lo prueba apps/docs/src/app/ci-filters.spec.ts.
import { readFileSync } from 'node:fs';

/**
 * Documentos que sí lee algo (una prueba o el build): si cambian, la CI corre.
 * - CLAUDE.md y .claude/agents/: agents.spec.ts;
 * - README.md y packages/cli/README.md: commands.spec.ts y registry.spec.ts de la CLI;
 * - docs/spec.md: sizes-page.spec.ts; docs/spec/api-1.0.md: api-1.0.spec.ts y renamed.spec.ts;
 * - docs/brand/: brand.spec.ts (las copias del sitio, idénticas).
 * Una prueba nueva que lea un documento lo agrega aquí.
 */
const READ_BY_CHECKS = [
  /^CLAUDE\.md$/,
  /^\.claude\/agents\//,
  /^README\.md$/,
  /^packages\/cli\/README\.md$/,
  /^docs\/spec\.md$/,
  /^docs\/spec\/api-1\.0\.md$/,
  /^docs\/brand\//,
];

/** Un documento: lo de docs/ y los .md, fuera del código (apps/ y packages/). */
const isDoc = (file) =>
  !READ_BY_CHECKS.some((re) => re.test(file)) &&
  !/^(apps|packages|\.github)\//.test(file) &&
  (file.startsWith('docs/') || file.endsWith('.md'));

const files = readFileSync(0, 'utf8')
  .split(/\r?\n/)
  .map((line) => line.trim())
  .filter(Boolean);

process.stdout.write(String(files.length > 0 && files.every(isDoc)) + '\n');
