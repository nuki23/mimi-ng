import type { UnitTestTree } from '@angular-devkit/schematics/testing';
import { describe, expect, it } from 'vitest';
import cliPackage from '../package.json';
import { createWorkspace, harness, json, snapshot } from './testing/harness';
import { COMPONENTS_PROMPT } from './ui/index';
import { compareVersions } from './utils/write-files';

/** Actualizar sin sorpresas (0.13.0-T3, tarea 1): `--all`, `--adapted`, los avisos y la limpieza. */

const APP = 'projects/app/src/app';
const UI = `${APP}/components/ui`;
const VERSION = cliPackage.version;
const OLD = '0.1.1';
const MANIFEST = '/.mimi/manifest.json';

/** Un proyecto con esos componentes ya instalados. */
async function project(components: string[] = []) {
  const h = harness();
  let tree = await h.run('init', {}, await createWorkspace(h.runner));
  if (components.length > 0) tree = await h.run('mimi', { components }, tree);
  h.logs.length = 0;
  const update = (options: Record<string, unknown>, from = tree) => h.run('mimi', options, from);
  return { ...h, tree, update, text: () => h.logs.map((l) => l.message).join('\n') };
}

const read = (tree: UnitTestTree, file: string) => tree.readContent(`/${UI}/${file}`);
const save = (tree: UnitTestTree, path: string, value: unknown) =>
  tree.overwrite(path, `${JSON.stringify(value, null, 2)}\n`);

/** Deja esos ítems (`button/`, `utils/size.ts`) como si fueran de una versión anterior. */
function makeOld(tree: UnitTestTree, prefixes: string[], edited: string[] = []) {
  const manifest = json(tree, MANIFEST);
  const config = json(tree, '/mimi.json');
  for (const file of Object.keys(manifest.files)) {
    if (!prefixes.some((prefix) => file.startsWith(prefix))) continue;
    const old = `// ${file} de la ${OLD}\n`;
    manifest.files[file] = OLD;
    tree.overwrite(`/${UI}/${file}`, edited.includes(file) ? `${old}// mi cambio\n` : old);
    tree.overwrite(`/.mimi/base/${file}`, old);
    const entry = config.components[file.split('/')[0]];
    if (entry) entry.version = OLD;
  }
  save(tree, MANIFEST, manifest);
  save(tree, '/mimi.json', config);
}

describe('ng g mimi --all', () => {
  it('actualiza todo lo de mimi.json, sin nombrarlo', async () => {
    const { tree, update, text } = await project(['button', 'card', 'badge', 'pricing-01']);
    const upToDate = snapshot(tree);
    makeOld(tree, ['button/', 'card/', 'badge/']);
    const result = await update({ all: true });
    expect(snapshot(result)).toEqual(upToDate);
    expect(text()).toContain(`badge actualizado de ${OLD} a ${VERSION}`);
    expect(text()).toContain(`card actualizado de ${OLD} a ${VERSION}`);
    // El Block que usa badge ya es el de esta versión: no hay nada que revisar en él.
    expect(text()).not.toContain('Tu Block');
  });

  it('un Block que modificaste y usa algo que cambió: ahí sí lo dice', async () => {
    const { tree, update, text } = await project(['badge', 'pricing-01']);
    makeOld(tree, ['badge/']);
    const file = `/${APP}/blocks/pricing-01/pricing-01.html`;
    tree.overwrite(file, `${tree.readContent(file)}<!-- mío -->\n`);
    await update({ all: true });
    expect(text()).toContain('Tu Block pricing-01 usa badge');
  });

  it('lo que modificaste sigue las reglas de siempre: no se toca nada sin que lo digas', async () => {
    const { tree, update } = await project(['button', 'card']);
    makeOld(tree, ['button/', 'card/', 'utils/size.ts'], ['button/button.ts']);
    const before = snapshot(tree);
    await expect(update({ all: true })).rejects.toThrow(
      /button se quedaría.*[\s\S]*vuelve a ejecutar: ng g mimi --all/,
    );
    expect(snapshot(tree)).toEqual(before);
  });

  it('con un nombre, lo agrega y actualiza lo demás; con --name, no', async () => {
    const { tree, update } = await project(['card']);
    makeOld(tree, ['card/']);
    const result = await update({ all: true, components: ['badge'] });
    expect(result.exists(`/${UI}/badge/badge.ts`)).toBe(true);
    expect(json(result, '/mimi.json').components.card.version).toBe(VERSION);
    await expect(update({ all: true, name: 'entrar' })).rejects.toThrow('--name');
  });

  it('lo que borraste no vuelve, y lo que Mimi no conoce no se toca', async () => {
    const { tree, update, text } = await project(['card', 'badge']);
    const config = json(tree, '/mimi.json');
    config.components['de-otra-version'] = { version: OLD };
    tree.create(`/${UI}/de-otra-version/x.ts`, 'export {};\n');
    save(tree, '/mimi.json', config);
    for (const file of tree.files.filter((f) => f.startsWith(`/${UI}/badge/`))) tree.delete(file);
    const result = await update({ all: true });
    expect(result.exists(`/${UI}/badge/badge.ts`)).toBe(false);
    expect(text()).toContain(`que Mimi ${VERSION} no tiene, y no se tocaron: de-otra-version`);
    expect(json(result, '/mimi.json').components['de-otra-version']).toEqual({ version: OLD });
  });

  it('no abre el menú: lo pregunta la CLI, y solo sin nombres ni --all', async () => {
    const { runner, tree, update } = await project(['card']);
    const asked: unknown[] = [];
    const engine = (runner as unknown as { _engine: { _workflow?: unknown } })._engine;
    engine._workflow = {
      registry: {
        compile: async (schema: { properties: { components: object } }) => async () => {
          asked.push(schema.properties.components);
          return { data: { components: ['badge'] } };
        },
      },
    };
    await update({ all: true });
    await update({ components: ['card'] });
    expect(asked).toEqual([]);
    const result = await update({}, tree);
    expect(asked).toEqual([
      { type: 'array', items: { type: 'string' }, 'x-prompt': COMPONENTS_PROMPT },
    ]);
    expect(result.exists(`/${UI}/badge/badge.ts`)).toBe(true);
  });
});

describe('lo que queda en una versión anterior', () => {
  it('si cambia el tema o una utilidad, lo dice al final, con cuáles y el comando', async () => {
    const { tree, update, logs } = await project(['button', 'card', 'badge']);
    makeOld(tree, ['button/', 'card/', 'utils/cn.ts']);
    const result = await update({ components: ['badge'] });
    expect(logs.at(-1)).toEqual({
      level: 'warn',
      message:
        `Quedan 2 componentes de una versión anterior, y lo que usan ya es de la ${VERSION}: ` +
        `button (${OLD}), card (${OLD}). No se tocaron. Para actualizar todo lo que tienes de ` +
        'Mimi:\n  ng g mimi --all',
    });
    expect(read(result, 'card/card.ts')).toBe(`// card/card.ts de la ${OLD}\n`);
  });

  it('ng add también lo dice, y si no cambió nada de lo que usan, no', async () => {
    const { tree, update, run, text, logs } = await project(['button', 'card']);
    makeOld(tree, ['button/']);
    await update({ components: ['card'] });
    expect(text()).not.toContain('--all');
    makeOld(tree, ['theme/']);
    logs.length = 0;
    await run('init', {}, tree);
    expect(text()).toContain(`Queda un componente de una versión anterior`);
    expect(text()).toContain('ng g mimi --all');
  });

  it('uno que modificaste y usa algo que cambia detiene la actualización, aunque no lo pidas', async () => {
    const { tree, update } = await project(['confirm']);
    makeOld(tree, ['confirm/', 'dialog/'], ['confirm/confirm.ts']);
    await expect(update({ components: ['dialog'] })).rejects.toThrow(
      `confirm se quedaría en la ${OLD} (lo modificaste), pero dialog pasaría a la ${VERSION}.`,
    );
  });
});

describe('una CLI más vieja que el proyecto', () => {
  it.each([
    ['mimi', { components: ['card'] }],
    ['mimi', { all: true }],
    ['mimi-theme', { name: 'nube' }],
    ['init', {}],
  ])('%s %o se detiene y lo explica, sin cambiar nada', async (name, options) => {
    const { tree, run } = await project(['button']);
    const manifest = json(tree, MANIFEST);
    manifest.files['button/button.ts'] = '99.1.0';
    save(tree, MANIFEST, manifest);
    const before = snapshot(tree);
    await expect(run(name, options, tree)).rejects.toThrow(
      `Este proyecto tiene archivos de Mimi 99.1.0, y esta CLI es la ${VERSION}, más vieja`,
    );
    expect(snapshot(tree)).toEqual(before);
  });

  it('una versión de prueba va antes que la suya', () => {
    expect(compareVersions('0.13.0-rc.1', '0.13.0')).toBeLessThan(0);
    expect(compareVersions('0.13.0-rc.10', '0.13.0-rc.9')).toBeGreaterThan(0);
    expect(compareVersions('0.13.0-rc.1', '0.12.9')).toBeGreaterThan(0);
  });
});

describe('--adapted: ya adapté mi copia', () => {
  it('no toca tu copia, actualiza lo demás y deja de avisar', async () => {
    const { tree, update, text } = await project(['button']);
    const template = read(tree, 'button/button.variants.ts');
    const base = read(tree, 'button/button.ts');
    makeOld(tree, ['button/', 'utils/size.ts'], ['button/button.ts']);
    const mine = read(tree, 'button/button.ts');
    await expect(update({ components: ['button'] })).rejects.toThrow(
      'dilo con: ng g mimi button --adapted. No toca tu copia.',
    );

    const result = await update({ components: ['button'], adapted: true });
    expect(read(result, 'button/button.ts')).toBe(mine);
    expect(read(result, 'button/button.variants.ts')).toBe(template);
    expect(result.readContent('/.mimi/base/button/button.ts')).toBe(base);
    expect(json(result, '/mimi.json').components.button.version).toBe(VERSION);
    expect(text()).toContain(
      `Marcado como adaptado a la ${VERSION} (tu copia no se tocó):\n  = ${UI}/button/button.ts`,
    );
    // Y desde ahí, como cualquier copia tuya sobre la versión actual.
    const again = await update({ components: ['card'] }, result);
    expect(read(again, 'button/button.ts')).toBe(mine);
  });

  it('sirve para el tema, y no va con --overwrite', async () => {
    const { tree, update, run } = await project(['button']);
    makeOld(tree, ['theme/', 'button/'], ['theme/theme-base.css']);
    const mine = read(tree, 'theme/theme-base.css');
    const result = await update({ components: ['theme'], adapted: true });
    expect(read(result, 'theme/theme-base.css')).toBe(mine);
    expect(json(result, MANIFEST).files['theme/theme-base.css']).toBe(VERSION);
    const both = { adapted: true, overwrite: true };
    await expect(update({ components: ['button'], ...both })).rejects.toThrow('no van juntas');
    await expect(run('mimi-theme', { name: 'nube', ...both }, tree)).rejects.toThrow(
      'no van juntas',
    );
  });

  const versions = (from: UnitTestTree) => json(from, MANIFEST).files;
  const theme = 'theme/theme-base.css';

  it('si también modificaste el tema, no lo marca sin decirlo: lo nombra', async () => {
    const { tree, update } = await project(['badge']);
    makeOld(tree, ['theme/', 'badge/'], [theme, 'badge/badge.ts']);
    await expect(update({ components: ['badge'], adapted: true })).rejects.toThrow(
      'dilo con: ng g mimi badge theme --adapted. No toca tu copia. Después, vuelve a ejecutar: ' +
        'ng g mimi badge\n',
    );
    const both = await update({ components: ['badge', 'theme'], adapted: true });
    expect(versions(both)[theme]).toBe(VERSION);
    expect(versions(both)['badge/badge.ts']).toBe(VERSION);
  });

  it('una dependencia que modificaste y no nombraste, tampoco', async () => {
    const { tree, update, warnings } = await project(['confirm']);
    makeOld(tree, ['button/button.ts'], ['button/button.ts']);
    const result = await update({ components: ['confirm'], adapted: true });
    expect(versions(result)['button/button.ts']).toBe(OLD);
    expect(warnings().join('\n')).toContain('button no se actualizó');
  });

  it('con --all, todo menos los Blocks, y el aviso de antes nombra lo que modificaste', async () => {
    const { tree, update } = await project(['badge', 'card', 'pricing-01']);
    const block = 'blocks/pricing-01/pricing-01.ts';
    makeOld(tree, ['theme/', 'badge/', 'card/'], [theme, 'badge/badge.ts']);
    const manifest = json(tree, MANIFEST);
    manifest.files[block] = OLD;
    save(tree, MANIFEST, manifest);
    tree.overwrite(`/.mimi/base/${block}`, '// de antes\n');
    const screen = `/${APP}/${block}`;
    tree.overwrite(screen, `${tree.readContent(screen)}// lo mío\n`);
    await expect(update({ all: true })).rejects.toThrow(
      'También modificaste, y se quedarían como están: badge y pricing-01.',
    );
    const all = await update({ all: true, adapted: true });
    expect(versions(all)['badge/badge.ts']).toBe(VERSION);
    expect(versions(all)[theme]).toBe(VERSION);
    expect(versions(all)[block]).toBe(OLD);
    const named = await update({ components: ['pricing-01'], adapted: true }, all);
    expect(versions(named)[block]).toBe(VERSION);
  });
});

describe('lo que solo parece formato', () => {
  it('un espacio de no separación que escribiste no se pisa', async () => {
    const { tree, update } = await project(['pricing-01']);
    const path = `/${APP}/blocks/pricing-01/pricing-01.ts`;
    const mine = tree.readContent(path).replace(/(>[^<{]*\w) (\w)/, '$1\u00a0$2');
    expect(mine).toContain('\u00a0');
    tree.overwrite(path, mine);
    const manifest = json(tree, MANIFEST);
    manifest.files['blocks/pricing-01/pricing-01.ts'] = OLD;
    save(tree, MANIFEST, manifest);
    const result = await update({ components: ['pricing-01'] });
    expect(result.readContent(path)).toBe(mine);
  });
});

describe('quitar un componente', () => {
  const remove = (tree: UnitTestTree, dir: string) =>
    tree.files.filter((file) => file.startsWith(`/${dir}/`)).forEach((file) => tree.delete(file));

  it('borrada su carpeta, la próxima vez se limpia lo anotado y lo dice', async () => {
    const { tree, update, run, warnings } = await project(['card', 'badge', 'pricing-01']);
    const themed = await run('mimi-theme', { name: 'nube' }, tree);
    remove(themed, `${UI}/card`);
    remove(themed, `${APP}/blocks/pricing-01`);
    themed.delete(`/${UI}/theme/nube.ts`);
    const result = await update({ components: ['badge'] }, themed);
    const config = json(result, '/mimi.json');
    expect(Object.keys(config.components)).not.toContain('card');
    expect(config.components.badge).toEqual({ version: VERSION });
    expect(config.blocks).toEqual({});
    expect(config.themes).toEqual({});
    const left = [
      ...result.files.filter((file) => file.startsWith('/.mimi/base/')),
      ...Object.keys(json(result, MANIFEST).files),
    ];
    expect(left.filter((file) => /card\/|pricing-01|nube/.test(file))).toEqual([]);
    expect(warnings()).toContain(
      'Ya no están en tu proyecto: card, pricing-01, el tema nube. Se quitaron de mimi.json y de ' +
        '.mimi/ (sus copias originales).',
    );
  });

  it('si lo vuelves a pedir, se copia; si falta toda la carpeta, no se borra nada', async () => {
    const { tree, update } = await project(['card', 'badge']);
    remove(tree, `${UI}/card`);
    const again = await update({ components: ['card'] });
    expect(again.exists(`/${UI}/card/card.ts`)).toBe(true);

    const config = json(tree, '/mimi.json');
    config.aliases.components = `${APP}/otra`;
    save(tree, '/mimi.json', config);
    const moved = await update({ components: ['badge'] });
    expect(json(moved, '/mimi.json').components.card).toBeDefined();
  });

  it('con "components" en otra carpeta, se detiene y no olvida nada', async () => {
    const { tree, update } = await project(['card', 'badge']);
    const config = json(tree, '/mimi.json');
    config.aliases.components = `${APP}/components`;
    save(tree, '/mimi.json', config);
    const before = snapshot(tree);
    await expect(update({ components: ['badge'] })).rejects.toThrow(
      `en ${APP}/components/, y no están ahí: parecen estar en ${UI}/`,
    );
    expect(snapshot(tree)).toEqual(before);
  });

  it('un componente que moviste no se olvida, y tu copia guardada no se borra', async () => {
    const { tree, update, warnings } = await project(['card', 'badge']);
    const saved = '/.mimi/base/card/card.ts.modificado';
    tree.create(saved, '// lo mío');
    for (const file of tree.files.filter((f) => f.startsWith(`/${UI}/card/`))) {
      tree.create(file.replace('/card/', '/tarjeta/'), tree.readContent(file));
      tree.delete(file);
    }
    const moved = await update({ components: ['badge'] });
    expect(json(moved, '/mimi.json').components.card).toBeDefined();
    expect(moved.exists('/.mimi/base/card/card.ts')).toBe(true);
    expect(warnings().join('\n')).toContain(
      `card no está en ${UI}/card/ y parece estar en ${UI}/tarjeta/.`,
    );

    remove(moved, `${UI}/tarjeta`);
    const gone = await update({ components: ['badge'] }, moved);
    expect(json(gone, '/mimi.json').components.card).toBeUndefined();
    expect(gone.exists('/.mimi/base/card/card.ts')).toBe(false);
    expect(gone.readContent(saved)).toBe('// lo mío');
    expect(warnings().join('\n')).toContain('Se conserva lo que escribiste tú: .mimi/base/card/');
  });

  it('una página que moviste no se da por quitada: dice dónde está', async () => {
    const { tree, update, warnings } = await project(['login-01', 'badge']);
    const from = `${APP}/pages/login`;
    const to = `${APP}/acceso/login`;
    for (const file of tree.files.filter((f) => f.startsWith(`/${from}/`))) {
      tree.create(file.replace(from, to), tree.readContent(file));
      tree.delete(file);
    }
    const result = await update({ all: true });
    expect(json(result, '/mimi.json').blocks['login-01'].path).toBe(from);
    expect(result.exists(`/${from}/login.ts`)).toBe(false);
    expect(warnings().join('\n')).toContain(
      `cambia "path" de blocks.login-01 en mimi.json por "${to}"`,
    );
  });
});
