import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { UnitTestTree } from '@angular-devkit/schematics/testing';
import { describe, expect, it } from 'vitest';
import cliPackage from '../package.json';
import registryJson from './registry.json';
import {
  COLD_START_TIMEOUT,
  UI_CORE_LIB,
  createWorkspace,
  harness,
  json,
  nodeTasks,
  snapshot,
} from './testing/harness';
import { THEMES } from './theme/themes';

/** Pruebas de `ng g mimi-theme`, sobre un workspace en memoria ya inicializado. */

const APP = 'projects/app/src/app';
const UI = `${APP}/components/ui`;
const VERSION = cliPackage.version;
const OLD = '0.0.9';
const here = dirname(fileURLToPath(import.meta.url));
const template = (file: string) => readFileSync(join(UI_CORE_LIB, file), 'utf8');

/** Los que tienen archivo propio: los demás vienen con el tema. */
const COPIED = ['nube', 'tinta', 'pop'];

async function initialized() {
  const h = harness();
  const tree = await h.run('init', {}, await createWorkspace(h.runner));
  h.logs.length = 0;
  return { ...h, tree, text: () => h.logs.map((l) => l.message).join('\n') };
}

/** Deja un archivo del tema como si lo hubiera escrito otra versión; `edited`, y tú lo cambiaste. */
function makeOld(tree: UnitTestTree, file: string, edited = false) {
  const old = `// de la ${OLD}\n`;
  tree.overwrite(`/.mimi/base/${file}`, old);
  tree.overwrite(`/${UI}/${file}`, edited ? `${old}// cambio propio\n` : old);
  const manifest = json(tree, '/.mimi/manifest.json');
  manifest.files[file] = OLD;
  tree.overwrite('/.mimi/manifest.json', JSON.stringify(manifest, null, 2));
  return old;
}

const addedTo = (before: Record<string, string>, tree: UnitTestTree) =>
  tree.files.filter((file) => !(file in before)).sort();

describe('ng g mimi-theme', () => {
  it(
    'copia solo ese tema, con su base, lo anota en mimi.json y no toca nada más',
    async () => {
      const { runner, run, tree } = await initialized();
      const before = snapshot(tree);
      const result = await run('mimi-theme', { name: 'nube' }, tree);

      expect(addedTo(before, result)).toEqual([
        '/.mimi/base/theme/nube.ts',
        `/${UI}/theme/nube.ts`,
      ]);
      expect(result.readContent(`/${UI}/theme/nube.ts`)).toBe(template('theme/nube.ts'));
      expect(json(result, '/mimi.json').themes).toEqual({ nube: { version: VERSION } });
      expect(json(result, '/.mimi/manifest.json').files['theme/nube.ts']).toBe(VERSION);
      // Ni app.config.ts, ni package.json, ni el CSS global; y no instala nada.
      const after = snapshot(result);
      const changed = Object.keys(before).filter((file) => before[file] !== after[file]);
      expect(changed.sort()).toEqual(['/.mimi/manifest.json', '/mimi.json']);
      expect(nodeTasks(runner)).toBe(0);
    },
    COLD_START_TIMEOUT,
  );

  it.each(COPIED)(
    '%s: dice las líneas de app.config.ts y cómo agregar sus letras',
    async (name) => {
      const { run, tree, text, warnings } = await initialized();
      const result = await run('mimi-theme', { name }, tree);
      const { preset, fonts } = THEMES[name];
      const output = text();
      expect(output).toContain(`  + ${UI}/theme/${name}.ts`);
      expect(output).toContain(`agrega a ${APP}/app.config.ts:`);
      expect(output).toContain(`  import { provideMimiTheme } from '@/components/ui/theme';`);
      expect(output).toContain(`  import { ${preset} } from '@/components/ui/theme/${name}';`);
      expect(output).toContain(`  provideMimiTheme(${preset}),`);
      // El preset existe con ese nombre, y usa esas letras.
      const source = result.readContent(`/${UI}/theme/${name}.ts`);
      expect(source).toContain(`export const ${preset}: MimiThemePreset`);
      const families = [...source.matchAll(/^const \w+ = "'([^']+)',/gm)].map((m) => m[1]);
      expect(fonts.map((font) => font.family).sort()).toEqual(families.sort());
      for (const font of fonts) {
        expect(output).toContain(font.family);
        expect(output).toContain(`  @import "${font.package}/${font.weights[0]}.css";`);
      }
      expect(warnings()).toEqual([]);
    },
  );

  it.each([
    ['mono', 'Mono', 'MIMI_THEME_MONO'],
    ['neutral', 'Mono', 'MIMI_THEME_MONO'],
    ['simple', 'Simple', 'MIMI_THEME_SIMPLE'],
  ])('%s ya viene con el tema: lo dice y no cambia nada', async (name, label, preset) => {
    const { run, tree, text, warnings } = await initialized();
    const before = snapshot(tree);
    const result = await run('mimi-theme', { name }, tree);
    expect(snapshot(result)).toEqual(before);
    expect(text()).toContain(
      `${label} ya viene con los archivos de tema de Mimi: no hay nada que copiar.`,
    );
    expect(text()).toContain(
      `  import { ${preset}, provideMimiTheme } from '@/components/ui/theme';`,
    );
    expect(text()).not.toContain('letra');
    expect(warnings()).toEqual([]);
    const files = ['neutral', 'simple'].map((file) =>
      result.readContent(`/${UI}/theme/${file}.ts`),
    );
    expect(files.some((source) => source.includes(`export const ${preset}`))).toBe(true);
  });

  it('con otro tema puesto dice que lo cambies; con ese mismo, que ya está', async () => {
    const { run, tree, logs, text } = await initialized();
    const file = `/${APP}/app.config.ts`;
    const config = tree.readContent(file);
    tree.overwrite(file, `${config}\nprovideMimiTheme(MIMI_THEME_MONO);\n`);
    const first = await run('mimi-theme', { name: 'pop' }, tree);
    expect(text()).toContain(
      `Para usar Pop, cambia tu provideMimiTheme(…) en ${APP}/app.config.ts por:`,
    );
    logs.length = 0;
    first.overwrite(file, `${config}\nprovideMimiTheme(MIMI_THEME_POP);\n`);
    await run('mimi-theme', { name: 'pop' }, first);
    expect(text()).toContain(`Pop ya está puesto en ${APP}/app.config.ts.`);
  });

  it('Mono puesto con su nombre anterior, MIMI_THEME_NEUTRAL, ya está puesto', async () => {
    const { run, tree, text } = await initialized();
    const file = `/${APP}/app.config.ts`;
    tree.overwrite(
      file,
      `${tree.readContent(file)}\nprovideMimiTheme(MIMI_THEME_NEUTRAL, { radius: '0' });\n`,
    );
    await run('mimi-theme', { name: 'mono' }, tree);
    expect(text()).toContain(`Mono ya está puesto en ${APP}/app.config.ts.`);
    expect(text()).not.toContain('cambia tu provideMimiTheme');
  });

  it('nombre desconocido, «mimi» o sin nombre: lo explica y no cambia nada', async () => {
    const { run, tree } = await initialized();
    const before = snapshot(tree);
    const list = 'Disponibles: mono, simple, nube, tinta, pop.';
    await expect(run('mimi-theme', { name: 'caramelo' }, tree)).rejects.toThrow(
      `"caramelo" no es un tema de Mimi.\n${list}`,
    );
    await expect(run('mimi-theme', { name: 'constructor' }, tree)).rejects.toThrow(
      '"constructor" no es un tema de Mimi.',
    );
    await expect(run('mimi-theme', { name: 'mimi' }, tree)).rejects.toThrow(
      'Mimi es el tema de siempre',
    );
    await expect(run('mimi-theme', {}, tree)).rejects.toThrow(
      `Indica qué tema agregar, por ejemplo: ng g mimi-theme nube\n${list}`,
    );
    expect(snapshot(tree)).toEqual(before);
  });

  it('sin mimi.json falla pidiendo ng add, sin cambios', async () => {
    const { runner, run } = harness();
    const tree = await createWorkspace(runner);
    const before = snapshot(tree);
    await expect(run('mimi-theme', { name: 'nube' }, tree)).rejects.toThrow('ng add @mimi-ng/cli');
    expect(snapshot(tree)).toEqual(before);
  });

  it('dos veces: no cambia nada y lo dice', async () => {
    const { run, tree, logs, text } = await initialized();
    const first = await run('mimi-theme', { name: 'tinta' }, tree);
    const after = snapshot(first);
    logs.length = 0;
    const second = await run('mimi-theme', { name: 'tinta' }, first);
    expect(snapshot(second)).toEqual(after);
    expect(text()).toContain('Nada que hacer: Tinta ya está al día.');
  });

  it('un tema que modificaste no se pisa; con --overwrite sí, y guarda tu versión', async () => {
    const { run, tree, warnings } = await initialized();
    const first = await run('mimi-theme', { name: 'nube' }, tree);
    const file = `/${UI}/theme/nube.ts`;
    const mine = `${first.readContent(file)}// cambio propio\n`;
    first.overwrite(file, mine);
    const kept = await run('mimi-theme', { name: 'nube' }, first);
    expect(kept.readContent(file)).toBe(mine);
    expect(warnings()).toContain(
      `Omitido: ${UI}/theme/nube.ts ya existe con otro contenido (usa --overwrite para reemplazarlo).`,
    );
    const forced = await run('mimi-theme', { name: 'nube', overwrite: true }, kept);
    expect(forced.readContent(file)).toBe(template('theme/nube.ts'));
    expect(forced.readContent('/.mimi/base/theme/nube.ts.modificado')).toBe(mine);
  });

  it('un segundo --overwrite no pisa la copia que guardó el primero (0.13.0)', async () => {
    const { run, tree, warnings } = await initialized();
    let current = await run('mimi-theme', { name: 'nube' }, tree);
    const file = `/${UI}/theme/nube.ts`;
    const saved = '/.mimi/base/theme/nube.ts';
    const overwriteWith = async (content: string) => {
      current.overwrite(file, content);
      current = await run('mimi-theme', { name: 'nube', overwrite: true }, current);
    };
    await overwriteWith('// lo primero\n');
    await overwriteWith('// lo segundo\n');
    expect(current.readContent(`${saved}.modificado`)).toBe('// lo primero\n');
    expect(current.readContent(`${saved}.2.modificado`)).toBe('// lo segundo\n');
    // Lo mismo otra vez no se guarda dos veces.
    await overwriteWith('// lo segundo\n');
    expect(current.exists(`${saved}.3.modificado`)).toBe(false);
    // Al quitar el tema se conservan las dos, y se dice dónde están.
    current.delete(file);
    current = await run('mimi', { components: ['badge'] }, current);
    expect(current.readContent(`${saved}.2.modificado`)).toBe('// lo segundo\n');
    expect(warnings().join('\n')).toContain('.mimi/base/theme/nube.ts.2.modificado');
  });

  it('modificado sobre una versión anterior: tampoco, y mimi.json conserva la suya', async () => {
    const { run, tree, warnings } = await initialized();
    const first = await run('mimi-theme', { name: 'nube' }, tree);
    makeOld(first, 'theme/nube.ts', true);
    const config = json(first, '/mimi.json');
    config.themes.nube.version = OLD;
    first.overwrite('/mimi.json', JSON.stringify(config, null, 2));
    const result = await run('mimi-theme', { name: 'nube' }, first);
    expect(result.readContent(`/${UI}/theme/nube.ts`)).toContain('// cambio propio');
    expect(json(result, '/mimi.json').themes.nube.version).toBe(OLD);
    expect(warnings().join('\n')).toContain(
      `El tema nube no se actualizó a ${VERSION} porque modificaste ${UI}/theme/nube.ts.`,
    );
  });

  it('todo o nada: con el tema base de otra versión y modificado, el nuevo no se agrega', async () => {
    const { run, tree, warnings, text } = await initialized();
    makeOld(tree, 'theme/types.ts', true);
    const before = snapshot(tree);
    const result = await run('mimi-theme', { name: 'nube' }, tree);
    expect(snapshot(result)).toEqual(before);
    expect(warnings().join('\n')).toContain(
      `El tema nube no se agregó: necesita el tema base ${VERSION}, que no se actualizó`,
    );
    expect(text()).not.toContain('provideMimiTheme');
  });

  it('si actualizar el tema base dejara atrás un componente tuyo, no cambia nada', async () => {
    const { run, tree } = await initialized();
    const first = await run('mimi', { components: ['badge'] }, tree);
    makeOld(first, 'badge/badge.ts', true);
    makeOld(first, 'theme/types.ts');
    const before = snapshot(first);
    const error = String(await run('mimi-theme', { name: 'pop' }, first).catch((e) => e));
    expect(error).toContain('badge se quedaría en la');
    // Este comando no tiene modo parcial: no lo ofrece.
    expect(error).not.toContain('--partial');
    expect(snapshot(first)).toEqual(before);
  });

  it('con componentes de una versión anterior avisa, con el comando para actualizarlos', async () => {
    const { run, tree, warnings } = await initialized();
    const first = await run('mimi', { components: ['badge', 'button'] }, tree);
    const config = json(first, '/mimi.json');
    config.components.button.version = OLD;
    first.overwrite('/mimi.json', JSON.stringify(config, null, 2));
    await run('mimi-theme', { name: 'pop' }, first);
    expect(warnings().join('\n')).toMatch(/con Pop pueden verse a medias.*\n {2}ng g mimi button$/);
  });
});

describe('ng g mimi actualiza los temas agregados', () => {
  it('uno que no tocaste se actualiza, también en mimi.json', async () => {
    const { run, tree, text } = await initialized();
    const first = await run('mimi-theme', { name: 'tinta' }, tree);
    makeOld(first, 'theme/tinta.ts');
    const config = json(first, '/mimi.json');
    config.themes.tinta.version = OLD;
    first.overwrite('/mimi.json', JSON.stringify(config, null, 2));
    const result = await run('mimi', { components: ['badge'] }, first);
    expect(result.readContent(`/${UI}/theme/tinta.ts`)).toBe(template('theme/tinta.ts'));
    expect(json(result, '/mimi.json').themes).toEqual({ tinta: { version: VERSION } });
    expect(text()).toContain(`theme/tinta actualizado de ${OLD} a ${VERSION}`);
  });

  it('uno que modificaste se queda, avisa y no detiene los componentes', async () => {
    const { run, tree, warnings } = await initialized();
    const first = await run('mimi-theme', { name: 'tinta' }, tree);
    makeOld(first, 'theme/tinta.ts', true);
    makeOld(first, 'theme/types.ts');
    const result = await run('mimi', { components: ['badge'] }, first);
    expect(result.readContent(`/${UI}/theme/tinta.ts`)).toContain('// cambio propio');
    expect(result.readContent(`/${UI}/theme/types.ts`)).toBe(template('theme/types.ts'));
    expect(result.readContent(`/${UI}/badge/badge.ts`)).toBe(template('components/badge/badge.ts'));
    expect(warnings()).toHaveLength(1);
    expect(warnings()[0]).toContain(`El tema tinta no se actualizó a ${VERSION}`);
  });

  it('uno que borraste no vuelve, y sin temas agregados mimi.json no lleva «themes»', async () => {
    const { run, tree } = await initialized();
    const plain = await run('mimi', { components: ['badge'] }, tree);
    expect(json(plain, '/mimi.json')).not.toHaveProperty('themes');
    const first = await run('mimi-theme', { name: 'tinta' }, plain);
    first.delete(`/${UI}/theme/tinta.ts`);
    const result = await run('mimi', { components: ['card'] }, first);
    expect(result.exists(`/${UI}/theme/tinta.ts`)).toBe(false);
  });
});

describe('la lista de temas', () => {
  it('el menú, el registro y la tabla dicen lo mismo', () => {
    const schema = JSON.parse(readFileSync(join(here, 'theme', 'schema.json'), 'utf8'));
    const prompt = schema.properties.name['x-prompt'].items as { value: string }[];
    expect(prompt.map((item) => item.value)).toEqual(Object.keys(THEMES));
    const inRegistry = Object.keys(registryJson.items).filter((item) => item.startsWith('theme/'));
    const inTable = Object.values(THEMES).flatMap((theme) => theme.item ?? []);
    expect(inTable.sort()).toEqual(inRegistry.sort());
    expect(inTable).toHaveLength(COPIED.length);
  });
});
