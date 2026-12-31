import { chmodSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { UnitTestTree } from '@angular-devkit/schematics/testing';
import { format } from 'prettier';
import { afterEach, describe, expect, it, vi } from 'vitest';
import cliPackage from '../package.json';
import { findTailwindImport, insertAfterTailwind, insertAfterTheme } from './init/css';
import { createWorkspace, harness, json, snapshot } from './testing/harness';
import { lockPath, takeLock } from './utils/disk';
import { canReach, knownVersion } from './utils/versions';

/**
 * Windows y archivos difíciles (0.13.0-T3, tarea 2): finales de línea, codificaciones, CSS con
 * comentarios, versiones de un monorepo, comandos a la vez y varias aplicaciones.
 */

const APP = 'projects/app/src/app';
const UI = `${APP}/components/ui`;
const CSS = '/projects/app/src/styles.css';
const VERSION = cliPackage.version;
const OLD = '0.1.1';
const MANIFEST = '/.mimi/manifest.json';
const ALIAS = '@/components/ui/*';

async function project(components: string[] = [], apps?: string[]) {
  const h = harness();
  let tree = await createWorkspace(h.runner, apps);
  tree = await h.run('init', apps ? { project: apps[0] } : {}, tree);
  if (components.length > 0) tree = await h.run('mimi', { components }, tree);
  h.logs.length = 0;
  const update = (options: Record<string, unknown>, from = tree) => h.run('mimi', options, from);
  return { ...h, tree, update, text: () => h.logs.map((l) => l.message).join('\n') };
}

const save = (tree: UnitTestTree, path: string, value: unknown) =>
  tree.overwrite(path, `${JSON.stringify(value, null, 2)}\n`);
const edit = (tree: UnitTestTree, path: string, change: (value: any) => void) => {
  const value = json(tree, path);
  change(value);
  save(tree, path, value);
};
const crlf = (text: string) => text.replace(/\r?\n/g, '\r\n');
const BUTTON = `/${UI}/button/button.ts`;

/** Los archivos de Button como los de una versión anterior: una línea menos que hoy, sin tocar. */
function oldButton(tree: UnitTestTree) {
  edit(tree, MANIFEST, (manifest) => {
    for (const file of Object.keys(manifest.files).filter((f) => f.startsWith('button/'))) {
      const old = tree.readContent(`/${UI}/${file}`).replace(/export /, '/* antes */ export ');
      tree.overwrite(`/${UI}/${file}`, old);
      tree.overwrite(`/.mimi/base/${file}`, old);
      manifest.files[file] = OLD;
    }
  });
  edit(tree, '/mimi.json', (config) => (config.components.button.version = OLD));
}

describe('finales de línea y formato', () => {
  it('con todo en CRLF, actualiza lo que no tocaste y lo deja en CRLF', async () => {
    const { tree, update, warnings } = await project(['button']);
    const today = tree.readContent(BUTTON);
    oldButton(tree);
    for (const file of tree.files.filter((f) => f.startsWith(`/${UI}/`))) {
      tree.overwrite(file, crlf(tree.readContent(file)));
    }
    for (const file of ['/mimi.json', MANIFEST, CSS]) {
      tree.overwrite(file, crlf(tree.readContent(file)));
    }
    const result = await update({ components: ['button', 'dialog'] });
    expect(result.readContent(BUTTON)).toBe(crlf(today));
    expect(warnings().filter((w) => w.includes('modific'))).toEqual([]);
    for (const file of ['/mimi.json', MANIFEST, CSS]) {
      expect(result.readContent(file), file).toBe(crlf(result.readContent(file)));
    }
    // Lo que no cambia de contenido no se reescribe con otros finales.
    const utils = result.readContent(`/${UI}/utils/cn.ts`);
    expect(utils).toBe(crlf(utils));
  });

  it('tu Prettier, con .mimi/ en .prettierignore, no cuenta como un cambio; una palabra, sí', async () => {
    const { tree, update } = await project(['button']);
    const today = tree.readContent(BUTTON);
    oldButton(tree);
    const formatted = await format(tree.readContent(BUTTON), { filepath: 'a.ts', semi: false });
    expect(formatted).not.toBe(tree.readContent(BUTTON));
    tree.overwrite(BUTTON, formatted);
    const result = await update({ components: ['button'] });
    expect(result.readContent(BUTTON)).toBe(today);

    oldButton(tree);
    tree.overwrite(BUTTON, formatted.replace('/* antes */', '/* mío */'));
    tree.overwrite(`/${UI}/utils/size.ts`, '// viejo\n');
    tree.overwrite('/.mimi/base/utils/size.ts', '// viejo\n');
    edit(tree, MANIFEST, (manifest) => (manifest.files['utils/size.ts'] = OLD));
    await expect(update({ components: ['button'] })).rejects.toThrow('lo modificaste');
  });
});

describe('sin las copias originales (.mimi/ no estaba en git)', () => {
  const ours = (tree: UnitTestTree) =>
    Object.entries(snapshot(tree)).filter(([file]) => !file.startsWith('/.mimi/'));
  const withoutCopies = (tree: UnitTestTree) =>
    tree.files.filter((f) => f.startsWith('/.mimi/')).forEach((file) => tree.delete(file));

  it('no mezcla versiones en un componente: no lo toca y lo explica', async () => {
    const { tree, update, warnings } = await project(['button']);
    oldButton(tree);
    withoutCopies(tree);
    tree.delete(`/${UI}/button/index.ts`);
    const before = ours(tree);
    const result = await update({ components: ['button'] });
    expect(ours(result)).toEqual(before);
    expect(warnings().join('\n')).toMatch(/button no se actualizó.*falta la copia original/i);
  });

  it('si algo que usa sí cambiaría, se detiene; con --overwrite, se actualiza', async () => {
    const { tree, update } = await project(['button']);
    oldButton(tree);
    edit(tree, MANIFEST, (manifest) => {
      for (const file of Object.keys(manifest.files).filter((f) => f.startsWith('button/'))) {
        tree.delete(`/.mimi/base/${file}`);
      }
      manifest.files['utils/size.ts'] = OLD;
    });
    tree.overwrite(`/${UI}/utils/size.ts`, '// viejo\n');
    tree.overwrite('/.mimi/base/utils/size.ts', '// viejo\n');
    await expect(update({ components: ['button'] })).rejects.toThrow(
      'falta su copia original en .mimi/base/ y no se sabe si lo modificaste',
    );
    const fixed = await update({ components: ['button'], overwrite: true });
    expect(json(fixed, '/mimi.json').components.button.version).toBe(VERSION);
  });

  it('si lo que hay es lo de hoy, lo reconoce y vuelve a guardar la copia', async () => {
    const { tree, update, text } = await project(['button']);
    const files = snapshot(tree);
    withoutCopies(tree);
    const result = await update({ components: ['button'] });
    expect(snapshot(result)).toEqual(files);
    expect(text()).toContain('Nada que hacer');
  });
});

describe('archivos que no son UTF-8 o no son tuyos', () => {
  const LATIN = Buffer.from([0x3c, 0x70, 0x3e, 0xf1, 0x3c, 0x2f, 0x70, 0x3e]);
  const OLD_NAME = '.x { --mimi-btn-height: 1px }';

  it('no detienen una actualización, y lo generado no se mira', async () => {
    const { tree, update, text } = await project(['button']);
    oldButton(tree);
    tree.create(`/${APP}/viejo.html`, LATIN);
    tree.create('/coverage/informe.html', LATIN);
    tree.create('/projects/app/src/coverage/a.css', OLD_NAME);
    tree.create('/projects/app/src/assets/a.css', OLD_NAME);
    await update({ components: ['button'] });
    expect(text()).toContain('projects/app/src/assets/a.css:1');
    expect(text()).not.toContain('coverage/a.css');
  });

  it('un componente guardado con otra codificación es tuyo: no se pisa, y se guarda tal cual', async () => {
    const { tree, update } = await project(['button']);
    oldButton(tree);
    tree.overwrite(BUTTON, LATIN);
    tree.overwrite(`/${UI}/utils/size.ts`, '// viejo\n');
    tree.overwrite('/.mimi/base/utils/size.ts', '// viejo\n');
    edit(tree, MANIFEST, (manifest) => (manifest.files['utils/size.ts'] = OLD));
    await expect(update({ components: ['button'] })).rejects.toThrow('lo modificaste');
    const result = await update({ components: ['button'], overwrite: true });
    expect(result.read('/.mimi/base/button/button.ts.modificado')).toEqual(LATIN);
  });

  it('un CSS global en otra codificación: se dice qué agregar a mano', async () => {
    const { tree, update, text } = await project();
    tree.overwrite(CSS, LATIN);
    const result = await update({ components: ['dialog'] });
    expect(result.read(CSS)).toEqual(LATIN);
    expect(text()).toContain('Agrega a mano');
    const other = harness();
    const fresh = await createWorkspace(other.runner);
    fresh.overwrite(CSS, LATIN);
    await expect(other.run('init', {}, fresh)).rejects.toThrow('no está en UTF-8');
  });
});

describe('el CSS global', () => {
  const LINE = ['@source "x";'];

  it('un @import dentro de un comentario no cuenta', () => {
    expect(findTailwindImport('/*\n@import "tailwindcss";\n*/\n')).toBeNull();
    const css = '/* antes:\n@import "tailwindcss";\n*/\n@import "tailwindcss";\n';
    expect(insertAfterTailwind(css, LINE)).toBe(`${css}@source "x";\n`);
  });

  it('nunca inserta dentro de un comentario de varias líneas', () => {
    const css = '@import "tailwindcss"; /* el de\nsiempre */\n.a {}\n';
    expect(insertAfterTailwind(css, LINE)).toBe(
      '@import "tailwindcss"; /* el de\nsiempre */\n@source "x";\n.a {}\n',
    );
  });

  it('con CRLF, cada línea termina igual', () => {
    const css = crlf('@import "tailwindcss";\n@import "./theme/theme-base.css";\n.a {}\n');
    expect(insertAfterTheme(css, LINE)).toBe(
      crlf('@import "tailwindcss";\n@import "./theme/theme-base.css";\n@source "x";\n.a {}\n'),
    );
  });

  it('una ruta con /* no abre un comentario', () => {
    const css = '@source "./a/**/*.ts";\n@import "tailwindcss";\n/* fin */\n';
    expect(findTailwindImport(css)).not.toBeNull();
  });

  it('las piezas sueltas de Tailwind valen; el tema solo, no', () => {
    const parts =
      '@layer theme, utilities;\n@import "tailwindcss/theme.css" layer(theme);\n' +
      '@import "tailwindcss/utilities.css" layer(utilities);\n';
    expect(insertAfterTailwind(parts, LINE)).toBe(`${parts}@source "x";\n`);
    expect(findTailwindImport('@import "tailwindcss/theme.css";\n')).toBeNull();
  });

  it('con Sass, dice que hace falta un CSS aparte', async () => {
    const { runner, run } = harness();
    const tree = await createWorkspace(runner);
    tree.create('/projects/app/src/styles.scss', '@use "x";');
    edit(tree, '/angular.json', (workspace) => {
      workspace.projects.app.architect.build.options.styles = ['projects/app/src/styles.scss'];
    });
    await expect(run('init', {}, tree)).rejects.toThrow(/Sass.*src\/tailwind\.css/);
  });
});

describe('versiones: monorepos, rangos y BOM', () => {
  const install = (tree: UnitTestTree, name: string, version: string) =>
    tree.create(`/node_modules/${name}/package.json`, `\uFEFF${JSON.stringify({ version })}`);
  const declare = (tree: UnitTestTree, versions: Record<string, string>) =>
    edit(tree, '/package.json', (pkg) => {
      for (const [name, range] of Object.entries(versions)) {
        delete pkg.devDependencies[name];
        pkg.dependencies[name] = range;
      }
    });

  it.each(['catalog:', 'workspace:*', 'latest'])(
    'con "%s" manda lo instalado; sin instalar, lo explica',
    async (range) => {
      const { runner, run } = harness();
      const tree = await createWorkspace(runner);
      declare(tree, { '@angular/core': range, tailwindcss: range });
      await expect(run('init', {}, tree)).rejects.toThrow(
        `package.json declara @angular/core como "${range}" y no está en node_modules`,
      );
      install(tree, '@angular/core', '22.3.4');
      await expect(run('init', {}, tree)).rejects.toThrow('declara tailwindcss como');
      install(tree, 'tailwindcss', '4.3.3');
      const ready = await run('init', {}, tree);
      const result = await run('mimi', { components: ['select'] }, ready);
      const { dependencies } = json(result, '/package.json');
      expect(dependencies['@angular/cdk']).toBe('^22.3.4');
      expect(dependencies['@angular/aria']).toBe('^22.3.4');
    },
  );

  it('rangos con varias partes', () => {
    const reaches = (range: string) => canReach(range, [22, 3, 0]);
    expect(reaches('>=21 <23')).toBe(true);
    expect(reaches('>=21.0.0 <22.3.0')).toBe(false);
    expect(reaches('^21.0.0 || ^22.0.0')).toBe(true);
    expect(reaches('^20.0.0 || ^21.0.0')).toBe(false);
    expect(reaches('22.0.0 - 22.2.9')).toBe(false);
    expect(reaches('22.x')).toBe(true);
    expect(reaches('~22.2')).toBe(false);
    expect(reaches('*')).toBe(true);
  });

  it('un package.json con BOM', async () => {
    const { runner, run } = harness();
    const tree = await createWorkspace(runner);
    tree.overwrite('/package.json', `\uFEFF${tree.readContent('/package.json')}`);
    const result = await run('init', {}, tree);
    expect(result.exists('/mimi.json')).toBe(true);
    install(tree, 'x', '1.2.3');
    expect(knownVersion(tree, 'x', undefined)).toBe('1.2.3');
  });
});

describe('un manifiesto dañado', () => {
  it.each(['<<<<<<< HEAD\n{}', '{ "files": [1] }', '{ "files": { "a": 1 } }', '{}'])(
    '%s: se detiene sin cambiar nada',
    async (content) => {
      const { tree, update, run } = await project(['button']);
      tree.overwrite(MANIFEST, content);
      const before = snapshot(tree);
      await expect(update({ components: ['card'] })).rejects.toThrow('está dañado');
      await expect(run('init', {}, tree)).rejects.toThrow('está dañado');
      expect(snapshot(tree)).toEqual(before);
    },
  );
});

describe('en el disco: dos comandos a la vez y archivos de solo lectura', () => {
  let dir = '';
  afterEach(() => {
    vi.restoreAllMocks();
    if (!dir) return;
    if (existsSync(join(dir, 'mimi.json'))) chmodSync(join(dir, 'mimi.json'), 0o666);
    rmSync(lockPath(dir), { force: true });
    rmSync(dir, { recursive: true, force: true });
    dir = '';
  });

  /** El proyecto de la prueba, con su `angular.json` y su `mimi.json` también en el disco. */
  async function onDisk() {
    const h = await project();
    dir = mkdtempSync(join(tmpdir(), 'mimi-cli-'));
    for (const file of ['angular.json', 'mimi.json']) {
      writeFileSync(join(dir, file), h.tree.readContent(`/${file}`));
    }
    vi.spyOn(process, 'cwd').mockReturnValue(dir);
    return h;
  }

  it('si otro comando está escribiendo, este se detiene', async () => {
    const { update } = await onDisk();
    // El proceso que lanzó las pruebas: existe y no es este.
    writeFileSync(lockPath(dir), `${process.ppid} ${Date.now()}`);
    await expect(update({ components: ['card'] })).rejects.toThrow(
      'Otro comando de Mimi está escribiendo en este proyecto',
    );
  });

  it('el bloqueo de un comando que se cortó no cuenta', async () => {
    const { update } = await onDisk();
    writeFileSync(lockPath(dir), `${process.ppid} ${Date.now() - 2 * 60 * 60 * 1000}`);
    await expect(update({ components: ['card'] })).resolves.toBeDefined();
    expect(readFileSync(lockPath(dir), 'utf8')).toContain(`${process.pid} `);
  });

  it('se suelta', () => {
    dir = mkdtempSync(join(tmpdir(), 'mimi-cli-'));
    const release = takeLock(dir)!;
    expect(existsSync(lockPath(dir))).toBe(true);
    release();
    expect(existsSync(lockPath(dir))).toBe(false);
  });

  it('un archivo de solo lectura: lo dice antes de escribir nada', async () => {
    const { update, logs } = await onDisk();
    chmodSync(join(dir, 'mimi.json'), 0o444);
    await expect(update({ components: ['card'] })).rejects.toThrow(
      'No se puede escribir en mimi.json: es de solo lectura',
    );
    // Y sin haber dicho antes que lo agregó.
    expect(logs.map(({ message }) => message).join('\n')).not.toContain('Agregado');
  });
});

describe('varias aplicaciones en un workspace', () => {
  const ADMIN = '/projects/admin/src/styles.css';

  it('la segunda comparte los componentes, y se dice antes de escribir', async () => {
    const { tree, run, warnings } = await project(['dialog'], ['app', 'admin']);
    const result = await run('init', { project: 'admin' }, tree);
    expect(warnings()[0]).toContain(
      `"admin" va a usar los mismos componentes, los de ${UI}/, y no una copia propia`,
    );
    const css = result.readContent(ADMIN);
    expect(css).toContain('@import "../../app/src/app/components/ui/theme/theme-base.css";');
    // Dialog ya estaba: su CSS también hace falta aquí.
    expect(css).toContain('@import "@angular/cdk/overlay-prebuilt.css";');
  });

  it('lo que un componente nuevo necesita en el CSS va en las dos', async () => {
    const { tree, run, update } = await project([], ['app', 'admin']);
    const both = await run('init', { project: 'admin' }, tree);
    const result = await update({ components: ['dialog'] }, both);
    for (const file of [CSS, ADMIN]) {
      expect(result.readContent(file).match(/overlay-prebuilt\.css/g), file).toHaveLength(1);
    }
    // Una que no usa Mimi no se toca.
    const one = await project([], ['app', 'admin']);
    const before = one.tree.readContent(ADMIN);
    const alone = await one.update({ components: ['dialog'] });
    expect(alone.readContent(ADMIN)).toBe(before);
  });
});

describe('el alias en un tsconfig que hereda', () => {
  const paths = (tree: UnitTestTree, file: string) =>
    json(tree, file).compilerOptions?.paths?.[ALIAS];
  const APP_CONFIG = '/projects/app/tsconfig.app.json';

  async function withConfigs(configs: Record<string, unknown>) {
    const { runner, run } = harness();
    const tree = await createWorkspace(runner);
    for (const [file, value] of Object.entries(configs)) {
      if (tree.exists(file)) save(tree, file, value);
      else tree.create(file, JSON.stringify(value, null, 2));
    }
    return run('init', {}, tree);
  }

  it('los paths están en tsconfig.base.json: va ahí', async () => {
    const result = await withConfigs({
      '/tsconfig.base.json': { compilerOptions: { paths: { '@libs/*': ['./libs/*'] } } },
      '/tsconfig.json': { extends: './tsconfig.base.json', files: [] },
      [APP_CONFIG]: { extends: '../../tsconfig.base.json' },
    });
    expect(paths(result, '/tsconfig.base.json')).toEqual([`./${UI}/*`]);
    expect(paths(result, '/tsconfig.json')).toBeUndefined();
    expect(paths(result, APP_CONFIG)).toBeUndefined();
  });

  it('con baseUrl, la ruta es relativa a él', async () => {
    const result = await withConfigs({
      '/tsconfig.json': { compilerOptions: { baseUrl: './projects', paths: {} } },
    });
    expect(paths(result, '/tsconfig.json')).toEqual(['./app/src/app/components/ui/*']);
  });

  it('las pruebas con paths propios también lo reciben', async () => {
    const result = await withConfigs({
      '/tsconfig.json': { compilerOptions: { strict: true } },
      '/projects/app/tsconfig.spec.json': {
        extends: '../../tsconfig.json',
        compilerOptions: { paths: { '@mocks/*': ['./mocks/*'] } },
      },
    });
    expect(paths(result, '/projects/app/tsconfig.spec.json')).toEqual([
      './src/app/components/ui/*',
    ]);
    expect(paths(result, '/tsconfig.json')).toEqual([`./${UI}/*`]);
  });
});

describe('mimi.json mal escrito', () => {
  it.each([
    ['aliases', (config: any) => (config.aliases = 'src/app'), 'mimi.json → aliases'],
    [
      'una comilla',
      (config: any) => (config.aliases.components = 'a"b'),
      'un carácter que no vale',
    ],
    ['un salto', (config: any) => (config.aliases.blocks = 'a\nb'), 'un carácter que no vale'],
    ['espacios', (config: any) => (config.aliases.pages = ' src/x'), 'espacios al principio'],
    ['el CSS', (config: any) => (config.tailwind.css = '../x.css'), 'mimi.json → tailwind.css'],
    ['componentes', (config: any) => (config.components = []), 'mimi.json → components'],
  ])('%s: lo explica y no cambia nada', async (_, change, message) => {
    const { tree, update } = await project();
    edit(tree, '/mimi.json', change);
    const before = snapshot(tree);
    await expect(update({ components: ['card'] })).rejects.toThrow(message);
    expect(snapshot(tree)).toEqual(before);
  });

  it('aliases.theme de una versión anterior se acepta y se conserva', async () => {
    const { tree, update } = await project();
    expect(json(tree, '/mimi.json').aliases.theme).toBeUndefined();
    edit(tree, '/mimi.json', (config) => (config.aliases.theme = 'src/app/mimi.preset.ts'));
    const result = await update({ components: ['card'] });
    expect(json(result, '/mimi.json').aliases.theme).toBe('src/app/mimi.preset.ts');
  });
});

describe('páginas', () => {
  it('--name login01 genera una página que se llama así', async () => {
    const { update } = await project();
    const result = await update({ components: ['login-01'], name: 'login01' });
    const page = result.readContent(`/${APP}/pages/login01/login01.ts`);
    expect(page).toContain('export class Login01Page');
    expect(page).toContain("templateUrl: './login01.html'");
    expect(page).toContain("selector: 'app-login01-page'");
  });

  it('sin blocks.<ítem>.name, usa el nombre de sus archivos', async () => {
    const { tree, update } = await project(['login-01']);
    const before = tree.readContent(`/${APP}/pages/login/login.ts`);
    edit(tree, '/mimi.json', (config) => delete config.blocks['login-01'].name);
    const result = await update({ components: ['login-01'] });
    expect(result.readContent(`/${APP}/pages/login/login.ts`)).toBe(before);
    expect(json(result, '/mimi.json').blocks['login-01'].name).toBe('login');
  });

  it('el prefijo se lee también de un angular.json con comentarios', async () => {
    const { tree, update } = await project();
    const workspace = tree
      .readContent('/angular.json')
      .replace('"prefix": "app"', '"prefix": "yo"');
    tree.overwrite('/angular.json', `// del equipo\n${workspace}`);
    const result = await update({ components: ['login-01'] });
    expect(result.readContent(`/${APP}/pages/login/login.ts`)).toContain("'yo-login-page'");
  });
});

describe('avisos', () => {
  it('nombres de otras librerías', async () => {
    const { update } = await project();
    for (const [asked, name] of [
      ['date-range-picker', 'date-range'],
      ['modal', 'dialog'],
      ['drawer', 'sheet'],
    ]) {
      await expect(update({ components: [asked] })).rejects.toThrow(`¿Quisiste decir ${name}?`);
    }
  });

  it('--overwrite con un tema tuyo que no cambió en la versión nueva: lo reemplaza si lo pides', async () => {
    const { tree, run } = await project();
    const themed = await run('mimi-theme', { name: 'nube' }, tree);
    const file = `/${UI}/theme/nube.ts`;
    const today = themed.readContent(file);
    themed.overwrite(file, `${today}// mío\n`);
    edit(themed, MANIFEST, (manifest) => (manifest.files['theme/nube.ts'] = OLD));
    const result = await run('mimi-theme', { name: 'nube', overwrite: true }, themed);
    expect(result.readContent(file)).toBe(today);
    expect(result.readContent('/.mimi/base/theme/nube.ts.modificado')).toBe(`${today}// mío\n`);
  });

  it('ng add --overwrite dice dónde quedó tu versión', async () => {
    const { tree, run, text } = await project();
    tree.overwrite(`/${UI}/utils/cn.ts`, '// mío\n');
    await run('init', { overwrite: true }, tree);
    expect(text()).toContain('.mimi/base/utils/cn.ts.modificado');
  });

  it('un provideMimiTheme comentado no es un tema puesto', async () => {
    const { tree, run, text } = await project();
    const file = `/${APP}/app.config.ts`;
    tree.overwrite(file, `${tree.readContent(file)}\n// provideMimiTheme(MIMI_THEME_NUBE)\n`);
    await run('mimi-theme', { name: 'nube' }, tree);
    expect(text()).toContain('Para usar Nube, agrega a');
  });

  it('un tema tuyo sin copia original no cambia de versión en mimi.json', async () => {
    const { tree, run, update } = await project();
    const themed = await run('mimi-theme', { name: 'nube' }, tree);
    themed.overwrite(`/${UI}/theme/nube.ts`, '// mío\n');
    themed.delete('/.mimi/base/theme/nube.ts');
    edit(themed, '/mimi.json', (config) => (config.themes.nube.version = OLD));
    edit(themed, MANIFEST, (manifest) => delete manifest.files['theme/nube.ts']);
    const result = await update({ components: ['card'] }, themed);
    expect(json(result, '/mimi.json').themes.nube.version).toBe(OLD);
  });
});
