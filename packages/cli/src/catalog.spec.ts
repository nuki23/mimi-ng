import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import type { UnitTestTree } from '@angular-devkit/schematics/testing';
import cliPackage from '../package.json';
import registry from './registry.json';
import { COLD_START_TIMEOUT, createWorkspace, harness, json } from './testing/harness';

/**
 * El catálogo (IA.1): el manifiesto de los componentes y los Blocks viaja dentro del paquete, en
 * `dist/catalog.es.json` y `dist/catalog.en.json`, y nunca se copia al proyecto, que ya tiene un
 * `mimi.json` distinto (su configuración).
 */

const DIST = join(dirname(fileURLToPath(import.meta.url)), '..', 'dist');
const FILES = ['catalog.en.json', 'catalog.es.json'];
const text = (file: string) => readFileSync(join(DIST, file), 'utf8');

interface Piece {
  id: string;
  purpose: string;
  whenToUse: string[];
  whenNotToUse: { when: string; use: string[] }[];
  keywords: string[];
  inputs: unknown[];
  outputs: unknown[];
  example: string;
  accessibility: string[];
}
interface Catalog {
  language: string;
  version: string;
  components: Piece[];
  blocks: Piece[];
}
const catalogs = () => FILES.map((file) => JSON.parse(text(file)) as Catalog);

/** Lo que delataría el catálogo en un archivo del proyecto, con cualquier nombre. */
const marks = () =>
  catalogs().flatMap((catalog) => [
    ...[...catalog.components, ...catalog.blocks].map((piece) => piece.purpose),
    '"whenNotToUse"',
  ]);

/** Los archivos del proyecto que son el catálogo, o que traen algo suyo. */
function leaked(tree: UnitTestTree): string[] {
  const texts = marks();
  return tree.files.filter((file) => {
    if (/catalog/i.test(file)) return true;
    const content = tree.readContent(file);
    return texts.some((mark) => content.includes(mark));
  });
}

describe('el catálogo del paquete', () => {
  it('va en dist/, en los dos idiomas, y ningún archivo del paquete se llama mimi.json', () => {
    const all = readdirSync(DIST, { recursive: true }).map(String);
    expect(all.filter((f) => /catalog/i.test(f)).sort()).toEqual(FILES);
    expect(all.filter((f) => /mimi\.json$/.test(f))).toEqual([]);
    expect(cliPackage.files).toContain('dist');
    expect(catalogs().map((c) => c.language)).toEqual(['en', 'es']);
  });

  it('es de esta versión y cada pieza, con sus datos, se instala con la CLI', () => {
    const items = registry.items as Record<string, { type?: string; kind?: string }>;
    for (const catalog of catalogs()) {
      expect(catalog.version).toBe(cliPackage.version);
      expect(catalog.components.length).toBeGreaterThan(0);
      // Todos los Blocks del registro están en el catálogo.
      expect(catalog.blocks.map((b) => b.id).sort()).toEqual(
        Object.keys(items)
          .filter((id) => items[id].kind)
          .sort(),
      );
      const ids = new Set([...catalog.components, ...catalog.blocks].map((p) => p.id));
      for (const piece of [...catalog.components, ...catalog.blocks]) {
        expect(items[piece.id], piece.id).toBeDefined();
        expect(piece.purpose && piece.example, piece.id).toBeTruthy();
        for (const list of [piece.whenToUse, piece.whenNotToUse, piece.keywords]) {
          expect(list.length, piece.id).toBeGreaterThan(0);
        }
        expect(piece.accessibility.length, piece.id).toBeGreaterThan(0);
        expect(Array.isArray(piece.inputs) && Array.isArray(piece.outputs), piece.id).toBe(true);
        for (const { use } of piece.whenNotToUse) {
          expect(
            use.length > 0 && use.every((id) => ids.has(id)),
            `${piece.id}: ${use.join(', ')}`,
          ).toBe(true);
        }
      }
    }
  });
});

describe('el catálogo no se copia al proyecto', () => {
  it(
    'ni ng add ni ng g mimi: solo queda el mimi.json de la configuración',
    async () => {
      const h = harness();
      const ready = await h.run('ng-add', {}, await createWorkspace(h.runner));
      expect(ready.exists('/mimi.json')).toBe(true);
      expect(leaked(ready)).toEqual([]);

      const tree = await h.run('mimi', { components: ['select', 'data-table', 'login-01'] }, ready);
      expect(tree.exists('/projects/app/src/app/components/ui/select/select.ts')).toBe(true);
      expect(leaked(tree)).toEqual([]);

      const configs = tree.files.filter((file) => file.endsWith('mimi.json'));
      expect(configs).toEqual(['/mimi.json']);
      const config = json(tree, '/mimi.json');
      expect(Object.keys(config)).toContain('aliases');
      expect(Object.keys(config)).not.toContain('schema');
    },
    COLD_START_TIMEOUT,
  );

  it('la comprobación lo detecta si se copiara', async () => {
    const h = harness();
    const tree = await createWorkspace(h.runner);
    tree.create('/otro-nombre.json', text('catalog.es.json'));
    tree.create('/catalog.json', '{}');
    expect(leaked(tree).sort()).toEqual(['/catalog.json', '/otro-nombre.json']);
  });
});
