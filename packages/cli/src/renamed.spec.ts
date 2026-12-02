import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import type { UnitTestTree } from '@angular-devkit/schematics/testing';
import { describe, expect, it } from 'vitest';
import cliPackage from '../package.json';
import { COLD_START_TIMEOUT, UI_CORE_LIB, createWorkspace, harness, json } from './testing/harness';
import { renamedIn } from './utils/renamed';

/**
 * P5 (29/11/2026): las variables CSS abreviadas pasaron al nombre completo del componente, y
 * `(datePick)` a `(selected)` (P3). Ninguno da error en el proyecto del usuario, así que al
 * actualizar la CLI los busca en su CSS y sus plantillas y avisa, sin cambiar sus archivos.
 */

const APP = 'projects/app/src/app';
/** Una versión anterior cualquiera (el paquete sigue en la 0.8.0 hasta publicar la 0.9.0). */
const OLD = '0.1.1';

/** Los nombres viejos de la 0.8.0 y el nuevo de cada uno (la lista de `docs/spec/api-1.0.md`). */
const RENAMED: Record<string, string> = {
  '--mimi-btn-height': '--mimi-button-height',
  '--mimi-btn-height-sm': '--mimi-button-height-sm',
  '--mimi-btn-radius': '--mimi-button-radius',
  '--mimi-btn-press-scale': '--mimi-button-press-scale',
  '--mimi-cal-cell': '--mimi-calendar-cell',
  '--mimi-date-cell-size': '--mimi-calendar-cell-size',
  '--mimi-date-range': '--mimi-calendar-range',
  '--mimi-date-today-ring': '--mimi-calendar-today-ring',
  '--mimi-date-padding': '--mimi-date-picker-padding',
  '--mimi-date-menu-bg': '--mimi-date-picker-menu-bg',
  '--mimi-date-presets-width': '--mimi-date-range-presets-width',
  '--mimi-upload-height': '--mimi-file-upload-height',
  '--mimi-dropzone': '--mimi-file-upload-dropzone',
  '--mimi-dropzone-active-border': '--mimi-file-upload-dropzone-active-border',
  '--mimi-number-height': '--mimi-number-input-height',
  '--mimi-tags-gap': '--mimi-tags-input-gap',
  '--mimi-tags-input-min-width': '--mimi-tags-input-input-min-width',
  '--mimi-toggle-h': '--mimi-toggle-group-h',
};

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? files(path) : [path];
  });
}

describe('nombres viejos (P5)', () => {
  it('cada nombre viejo se encuentra y da el nombre nuevo, que existe en ui-core', () => {
    const source = files(UI_CORE_LIB)
      .filter((f) => /\.(ts|css|html)$/.test(f))
      .map((f) => readFileSync(f, 'utf8'))
      .join('\n');
    for (const [old, renamed] of Object.entries(RENAMED)) {
      expect(renamedIn(`a { ${old}: 1px; }`), old).toEqual([{ line: 1, old, renamed }]);
      expect(source, renamed).toMatch(new RegExp(`${renamed}(?![a-z0-9-])`));
    }
    expect(renamedIn('<mimi-calendar (datePick)="go($event)" />')).toEqual([
      { line: 1, old: '(datePick)', renamed: '(selected)' },
    ]);
  });

  it('ningún nombre de hoy de ui-core pasa por viejo (ni la plantilla de Mimi)', () => {
    const uses = files(UI_CORE_LIB)
      .filter((f) => /\.(ts|css|html)$/.test(f) && !f.endsWith('.spec.ts'))
      .flatMap((f) => renamedIn(readFileSync(f, 'utf8')).map((u) => `${f}:${u.line} ${u.old}`));
    expect(uses).toEqual([]);
  });

  it('las clases de Tailwind de la zona de File Upload también (bg-dropzone → bg-file-upload-dropzone)', () => {
    expect(
      renamedIn('<div class="bg-dropzone hover:bg-dropzone-active border-dropzone-active-border">'),
    ).toEqual([
      { line: 1, old: 'bg-dropzone', renamed: 'bg-file-upload-dropzone' },
      { line: 1, old: 'bg-dropzone-active', renamed: 'bg-file-upload-dropzone-active' },
      {
        line: 1,
        old: 'border-dropzone-active-border',
        renamed: 'border-file-upload-dropzone-active-border',
      },
    ]);
    expect(
      renamedIn('<div class="bg-file-upload-dropzone border-file-upload-dropzone-active">'),
    ).toEqual([]);
  });

  it('los ya quitados de la 0.1.0 (el relleno de Button) no tienen nombre nuevo', () => {
    // Partido en dos: no-deprecated.spec.ts busca el nombre entero en todo el repo.
    expect(renamedIn(`${'--mimi-btn-padding'}-x: 1rem;`)).toEqual([]);
  });
});

async function installedOld() {
  const h = harness();
  let tree: UnitTestTree = await h.run('init', {}, await createWorkspace(h.runner));
  tree = await h.run('mimi', { components: ['badge'] }, tree);
  // Badge como si fuera de una versión anterior y sin tocar: se actualiza.
  const manifest = json(tree, '/.mimi/manifest.json');
  const config = json(tree, '/mimi.json');
  for (const key of Object.keys(manifest.files).filter((f) => f.startsWith('badge/'))) {
    const old = `// ${key} de la ${OLD}\n`;
    tree.overwrite(`/${APP}/components/ui/${key}`, old);
    tree.overwrite(`/.mimi/base/${key}`, old);
    manifest.files[key] = OLD;
  }
  config.components.badge.version = OLD;
  tree.overwrite('/.mimi/manifest.json', JSON.stringify(manifest, null, 2));
  tree.overwrite('/mimi.json', JSON.stringify(config, null, 2));
  h.logs.length = 0;
  return { ...h, tree };
}

const USER_CSS = ['.hero {', '  --mimi-btn-height: 3rem;', '  color: var(--mimi-date-range);', '}'];
const USER_PAGE = '<mimi-calendar [(value)]="day" (datePick)="go()" />\n';

describe('ng g mimi: aviso de nombres viejos al actualizar (P5)', () => {
  it(
    'avisa de cada uso en el CSS y las plantillas del usuario, con el nombre nuevo, sin cambiarlos',
    async () => {
      const { run, tree, warnings, logs } = await installedOld();
      tree.create(`/${APP}/hero.css`, USER_CSS.join('\n'));
      tree.create(`/${APP}/pages/day/day.html`, USER_PAGE);
      // Una copia vieja que no se actualiza (por ejemplo, un componente que modificaste).
      tree.create(`/${APP}/components/ui/old/old.ts`, "const h = 'var(--mimi-toggle-h)';\n");
      // Lo de node_modules y .mimi no es del usuario.
      tree.create('/node_modules/x/x.css', '--mimi-btn-height: 1px;');
      tree.create('/.mimi/base/old/old.ts', "const h = 'var(--mimi-toggle-h)';\n");
      const result = await run('mimi', { components: ['badge'] }, tree);

      expect(logs.map((l) => l.message)).toContain(
        `badge actualizado de ${OLD} a ${cliPackage.version}`,
      );
      const warning = warnings().find((w) => w.startsWith('Tu proyecto usa nombres de Mimi'));
      expect(warning).toBe(
        'Tu proyecto usa nombres de Mimi que cambiaron en la 0.9.0 y que no dan error ' +
          '(una variable CSS vieja deja de aplicarse; una salida vieja deja de llamarse). ' +
          'No se cambió nada en tus archivos; cámbialos tú:\n' +
          `  ${APP}/components/ui/old/old.ts:1  --mimi-toggle-h → --mimi-toggle-group-h\n` +
          `  ${APP}/hero.css:2  --mimi-btn-height → --mimi-button-height\n` +
          `  ${APP}/hero.css:3  --mimi-date-range → --mimi-calendar-range\n` +
          `  ${APP}/pages/day/day.html:1  (datePick) → (selected)`,
      );
      expect(result.readContent(`/${APP}/hero.css`)).toBe(USER_CSS.join('\n'));
      expect(result.readContent(`/${APP}/pages/day/day.html`)).toBe(USER_PAGE);
    },
    COLD_START_TIMEOUT,
  );

  it('sin actualizar nada, no busca ni avisa', async () => {
    const h = harness();
    let tree = await h.run('init', {}, await createWorkspace(h.runner));
    tree = await h.run('mimi', { components: ['badge'] }, tree);
    tree.create(`/${APP}/hero.css`, USER_CSS.join('\n'));
    h.logs.length = 0;
    await h.run('mimi', { components: ['badge'] }, tree);
    expect(h.warnings().filter((w) => w.startsWith('Tu proyecto usa nombres'))).toEqual([]);
  });
});
