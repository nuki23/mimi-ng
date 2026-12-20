import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

/**
 * El código de la CLI que va en el paquete de npm no cita tareas del plan (M.8, B.11-f, G1…),
 * secciones de la spec ni documentos de este repo: a quien lo lee en su `node_modules` no le dicen
 * nada (M.46). Lee `dist/` (lo compila `pnpm test:cli` antes de las pruebas), que es lo que se
 * publica, sin `templates/`: los componentes los mira `internal-refs.spec.ts` de ui-core.
 */
const DIST = join(dirname(fileURLToPath(import.meta.url)), '..', 'dist');

const PATTERNS: RegExp[] = [
  // M.8, B.11-f, G5.4, G3.P, R.P7, DP.6
  /(?<![\w.#-])(?:R|M|B|V|E|L|DP|G\d+)\.(?:\d+[a-z]?|P\d*)(?:-[a-z])?(?![\w-])/g,
  // M1, G1, H5, D2, «P5: …», PD-1
  /(?<![\w.#&$-])(?:PD|[A-Z])-?\d{1,2}(?![\w%-])/g,
  // «tarea 3.6»
  /\btareas? \d+\.\d+/gi,
  // 1.0-9
  /(?<![\w.-])(?:1\.0|0\.\d+\.\d+)-\d+[a-z]?(?![\w-])/g,
  // «spec 4», «spec, sección 5»
  /\bspec,? (?:sección )?\d+/gi,
  // Rutas y documentos del repo; las URL (https://…/docs/…) sí pueden ir.
  /(?<![\w./-])docs\/[\w-]+/g,
  /\b(?:CLAUDE|CHANGELOG|api-1\.0)\.md\b/g,
  /decidido por el usuario/gi,
];

const found = (text: string): string[] =>
  text
    .split('\n')
    .flatMap((line, i) =>
      PATTERNS.flatMap((re) => [...line.matchAll(re)].map((m) => `${i + 1}: «${m[0]}»`)),
    );

/**
 * El texto de un archivo. En el catálogo (los datos de las páginas) F8 y F10 son teclas («Shift+F10
 * abre el menú»), no los diseños F8 o F10 del plan.
 */
const textOf = (file: string): string => {
  const text = readFileSync(file, 'utf8');
  return /catalog\.\w+\.json$/.test(file) ? text.replace(/\bF(?:8|10)\b/g, 'tecla') : text;
};

const files = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return path === join(DIST, 'templates') ? [] : files(path);
    return [path];
  });

describe('el código de la CLI no cita tareas ni documentos internos', () => {
  it('el detector los reconoce y deja pasar el código', () => {
    const hits = [
      ...['M.8', 'B.11-f', 'G3.P', 'G1', 'M1', 'tarea 3.6', '1.0-9', 'spec 4', 'spec, sección 5'],
      ...['docs/spec', 'decidido por el usuario', 'M2: un alias', 'R.P7: un Button', 'H5.'],
    ];
    for (const hit of hits) expect(found(`// Algo (${hit}) y más.`), hit).not.toEqual([]);
    for (const ok of [
      'https://tailwindcss.com/docs/installation',
      '0.9.0 y 22.2.3, login-01, NG0950',
      'ng g mimi button --name admin-login',
    ]) {
      expect(found(ok), ok).toEqual([]);
    }
  });

  it('ningún archivo de dist/ los cita', () => {
    const all = files(DIST);
    expect(all.map((file) => relative(DIST, file).split(sep).join('/'))).toEqual(
      expect.arrayContaining(['collection.json', 'registry.json', 'ui/index.js', 'init/index.js']),
    );
    const hits = all.flatMap((file) =>
      found(textOf(file)).map((hit) => `${relative(DIST, file).split(sep).join('/')}:${hit}`),
    );
    expect(hits).toEqual([]);
  });
});
