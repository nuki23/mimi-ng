import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { UnitTestTree } from '@angular-devkit/schematics/testing';
import { describe, expect, it } from 'vitest';
import cliPackage from '../package.json';
import {
  COLD_START_TIMEOUT,
  UI_CORE_LIB,
  createWorkspace,
  harness,
  json,
  nodeTasks,
  snapshot,
} from './testing/harness';
import { sameCode } from './utils/format';

/** Pruebas de ui con SchematicTestRunner, sobre un workspace en memoria ya inicializado. */

const UI = 'projects/app/src/app/components/ui';
/** La versión de Mimi es la del package.json de la CLI (la que el build escribe en el registro). */
const registry = { version: cliPackage.version };
const template = (file: string) => readFileSync(join(UI_CORE_LIB, file), 'utf8');

async function initialized() {
  const h = harness();
  const tree = await h.run('init', {}, await createWorkspace(h.runner));
  h.logs.length = 0;
  return { ...h, tree };
}

const filesUnder = (tree: UnitTestTree, dir: string) =>
  tree.files
    .filter((f) => f.startsWith(`/${dir}/`))
    .map((f) => f.slice(dir.length + 2))
    .sort();

describe('mimi (alias ui)', () => {
  it(
    'agrega un componente con sus registryDependencies, idéntico a ui-core, y su base',
    async () => {
      const { run, tree } = await initialized();
      const result = await run('mimi', { components: ['button'] }, tree);

      for (const file of [
        'components/button/button.ts',
        'components/button/button.variants.ts',
        'components/button/index.ts',
      ]) {
        // En el proyecto, los componentes van sin "components/": @/components/ui/button.
        expect(result.readContent(`/${UI}/${file.replace('components/', '')}`), file).toBe(
          template(file),
        );
        // Copia original en .mimi/base, sin "components/".
        expect(result.readContent(`/.mimi/base/${file.replace('components/', '')}`), file).toBe(
          template(file),
        );
      }
      expect(result.exists(`/${UI}/components`)).toBe(false);
      // Button no arrastra field-state (ni @angular/forms).
      expect(result.exists(`/${UI}/utils/field-state.ts`)).toBe(false);
      expect(json(result, '/mimi.json').components).toEqual({
        button: { version: registry.version },
      });
    },
    COLD_START_TIMEOUT,
  );

  it('varios a la vez, con dependencias transitivas y sin duplicados', async () => {
    const { run, tree, logs } = await initialized();
    const result = await run(
      'mimi',
      { components: ['input', 'form-field', 'button', 'input'] },
      tree,
    );

    expect(filesUnder(result, UI)).toEqual(
      [
        'button/button.ts',
        'button/button.variants.ts',
        'button/index.ts',
        'form-field/error-messages.ts',
        'form-field/form-error.ts',
        'form-field/form-field.ts',
        'form-field/index.ts',
        'input/index.ts',
        'input/input.ts',
        'input/input.variants.ts',
        'theme/index.ts',
        'theme/neutral.ts',
        'theme/provider.ts',
        'theme/simple.ts',
        'theme/theme-base.css',
        'theme/types.ts',
        'utils/cn.ts',
        'utils/control-styles.ts',
        'utils/field-state.ts',
        'utils/field-styles.ts',
        'utils/light.ts',
        'utils/size.ts',
      ].sort(),
    );
    expect(result.readContent(`/${UI}/utils/field-state.ts`)).toBe(
      template('utils/field-state.ts'),
    );
    expect(Object.keys(json(result, '/mimi.json').components).sort()).toEqual([
      'button',
      'form-field',
      'input',
    ]);
    // Cada archivo se informa una sola vez.
    const added = logs.filter((l) => l.message.startsWith('  + ')).map((l) => l.message);
    expect(added.length).toBe(new Set(added).size);
  });

  it('con "style": "vivid" (mimi.json de la 0.1.0) lo cambia por "mimi" (M.28, 0.8.0)', async () => {
    const { run, tree, warnings } = await initialized();
    const config = json(tree, '/mimi.json');
    tree.overwrite('/mimi.json', `${JSON.stringify({ ...config, style: 'vivid' }, null, 2)}\n`);
    const result = await run('mimi', { components: ['button'] }, tree);
    expect(result.readContent(`/${UI}/button/button.ts`)).toBe(
      template('components/button/button.ts'),
    );
    expect(json(result, '/mimi.json').style).toBe('mimi');
    expect(json(result, '/mimi.json').components.button).toEqual({ version: registry.version });
    expect(warnings()).toEqual([]);
  });

  it('el alias ui ejecuta el mismo schematic (ng g ui y ng g @mimi-ng/cli:ui)', async () => {
    const { run, tree } = await initialized();
    const viaAlias = await run('ui', { components: ['badge'] }, tree);
    const { run: runAgain, tree: fresh } = await initialized();
    const viaName = await runAgain('mimi', { components: ['badge'] }, fresh);
    expect(snapshot(viaAlias)).toEqual(snapshot(viaName));
  });

  it('vuelve a copiar un archivo de init que el usuario borró', async () => {
    const { run, tree } = await initialized();
    tree.delete(`/${UI}/utils/cn.ts`);
    const result = await run('mimi', { components: ['card'] }, tree);
    expect(result.readContent(`/${UI}/utils/cn.ts`)).toBe(template('utils/cn.ts'));
  });

  it('sin mimi.json falla pidiendo ng add, sin cambios', async () => {
    const { runner, run } = harness();
    const tree = await createWorkspace(runner);
    const before = snapshot(tree);
    await expect(run('mimi', { components: ['button'] }, tree)).rejects.toThrow(
      'Mimi no está configurado en este proyecto (falta mimi.json). Ejecuta primero:\n  ng add @mimi-ng/cli',
    );
    expect(snapshot(tree)).toEqual(before);
  });

  it('nombre desconocido: lista los disponibles y sugiere el parecido', async () => {
    const { run, tree } = await initialized();
    const before = snapshot(tree);
    const error = run('mimi', { components: ['buton', 'zzz'] }, tree);
    await expect(error).rejects.toThrow(
      '"buton" no es un componente ni un Block de Mimi. ¿Quisiste decir button?',
    );
    await expect(run('mimi', { components: ['zzz'] }, tree)).rejects.toThrow(
      /"zzz" no es un componente ni un Block de Mimi\.\nDisponibles: accordion, avatar, badge, button, button-group, calendar, card/,
    );
    await expect(run('mimi', { components: ['form'] }, tree)).rejects.toThrow(
      '¿Quisiste decir form-field?',
    );
    expect(snapshot(tree)).toEqual(before);
  });

  it('sin nombres (y sin terminal para preguntar) explica cómo usarlo', async () => {
    const { run, tree } = await initialized();
    await expect(run('mimi', {}, tree)).rejects.toThrow(
      'Indica qué componentes agregar, por ejemplo: ng g mimi button',
    );
  });

  it('archivo modificado: se omite con aviso y no cambia su base ni su versión', async () => {
    const { run, tree, warnings } = await initialized();
    const first = await run('mimi', { components: ['badge'] }, tree);
    const file = `/${UI}/badge/badge.ts`;
    first.overwrite(file, '// mi versión\n');
    // La base de una versión anterior de Mimi: debe quedar tal cual.
    first.overwrite('/.mimi/base/badge/badge.ts', '// base de la 0.0.9\n');
    const config = json(first, '/mimi.json');
    config.components.badge.version = '0.0.9';
    first.overwrite('/mimi.json', JSON.stringify(config, null, 2));

    const second = await run('mimi', { components: ['badge'] }, first);
    expect(second.readContent(file)).toBe('// mi versión\n');
    expect(second.readContent('/.mimi/base/badge/badge.ts')).toBe('// base de la 0.0.9\n');
    expect(json(second, '/mimi.json').components.badge.version).toBe('0.0.9');
    expect(warnings()).toContain(
      `Omitido: ${UI}/badge/badge.ts ya existe con otro contenido (usa --overwrite para reemplazarlo).`,
    );
  });

  it('--overwrite reemplaza el archivo y actualiza su base y su versión', async () => {
    const { run, tree } = await initialized();
    const first = await run('mimi', { components: ['badge'] }, tree);
    const file = `/${UI}/badge/badge.ts`;
    first.overwrite(file, '// mi versión\n');
    first.overwrite('/.mimi/base/badge/badge.ts', '// base vieja\n');
    const config = json(first, '/mimi.json');
    config.components.badge.version = '0.0.9';
    first.overwrite('/mimi.json', JSON.stringify(config, null, 2));

    const result = await run('mimi', { components: ['badge'], overwrite: true }, first);
    expect(result.readContent(file)).toBe(template('components/badge/badge.ts'));
    expect(result.readContent('/.mimi/base/badge/badge.ts')).toBe(
      template('components/badge/badge.ts'),
    );
    expect(json(result, '/mimi.json').components.badge.version).toBe(registry.version);
  });

  it('es idempotente: ui button dos veces no cambia nada ni reinstala', async () => {
    const { runner, run, tree, logs } = await initialized();
    const first = await run('mimi', { components: ['button'] }, tree);
    const after = snapshot(first);
    const second = await run('mimi', { components: ['button'] }, first);
    expect(snapshot(second)).toEqual(after);
    expect(nodeTasks(runner)).toBe(0);
    expect(logs.map((l) => l.message)).toContain('Nada que hacer: los archivos ya están al día.');
  });

  it('dependencias de npm con la versión del registro, instaladas una sola vez', async () => {
    const { runner, run, tree } = await initialized();
    const pkg = json(tree, '/package.json');
    delete pkg.dependencies['class-variance-authority'];
    tree.overwrite('/package.json', JSON.stringify(pkg, null, 2));

    const result = await run('mimi', { components: ['button'] }, tree);
    expect(json(result, '/package.json').dependencies['class-variance-authority']).toBe('^0.7.1');
    expect(nodeTasks(runner)).toBe(1);
  });

  it('peerDependencies: @angular/forms solo si falta, con el rango de @angular/core', async () => {
    // El proyecto generado ya trae @angular/forms: no se toca.
    const { run, tree } = await initialized();
    const withForms = json(tree, '/package.json').dependencies['@angular/forms'];
    const kept = await run('mimi', { components: ['switch'] }, tree);
    expect(json(kept, '/package.json').dependencies['@angular/forms']).toBe(withForms);

    // Sin @angular/forms: se agrega con el rango de @angular/core.
    const h = await initialized();
    const pkg = json(h.tree, '/package.json');
    delete pkg.dependencies['@angular/forms'];
    h.tree.overwrite('/package.json', JSON.stringify(pkg, null, 2));
    const added = await h.run('mimi', { components: ['switch'] }, h.tree);
    const deps = json(added, '/package.json').dependencies;
    expect(deps['@angular/forms']).toBe(deps['@angular/core']);
    expect(h.logs.map((l) => l.message)).toContain(`  @angular/forms@${deps['@angular/core']}`);
  });

  it('popover: @angular/cdk con el rango de @angular/core, solo si falta', async () => {
    const { run, tree, logs } = await initialized();
    expect(json(tree, '/package.json').dependencies['@angular/cdk']).toBeUndefined();
    const result = await run('mimi', { components: ['popover'] }, tree);
    const deps = json(result, '/package.json').dependencies;
    expect(deps['@angular/cdk']).toBe(deps['@angular/core']);
    expect(logs.map((l) => l.message)).toContain(`  @angular/cdk@${deps['@angular/core']}`);
    expect(result.exists(`/${UI}/popover/popover.ts`)).toBe(true);
  });

  it('popover: agrega el @import de overlay-prebuilt.css una sola vez, después del tema', async () => {
    const { run, tree, logs } = await initialized();
    const cssPath = json(tree, '/mimi.json').tailwind.css as string;
    const first = await run('mimi', { components: ['popover'] }, tree);
    const css = first.readContent(`/${cssPath}`);
    const lines = css.split(/\r?\n/);
    const theme = lines.findIndex((l) => l.includes('theme-base.css'));
    expect(lines[theme + 1]).toBe('@import "@angular/cdk/overlay-prebuilt.css";');
    expect(logs.map((l) => l.message)).toContain(`Agregado a ${cssPath}:`);

    // Otra vez (y con otro ítem): no se duplica.
    const second = await run('mimi', { components: ['popover', 'button'] }, first);
    const again = second.readContent(`/${cssPath}`);
    expect(again.match(/overlay-prebuilt\.css/g)).toHaveLength(1);
  });

  it('popover: respeta un @import que ya estaba (con comillas simples)', async () => {
    const { run, tree } = await initialized();
    const cssPath = json(tree, '/mimi.json').tailwind.css as string;
    const original = `${tree.readContent(`/${cssPath}`)}\n@import '@angular/cdk/overlay-prebuilt.css';\n`;
    tree.overwrite(`/${cssPath}`, original);
    const result = await run('mimi', { components: ['popover'] }, tree);
    expect(result.readContent(`/${cssPath}`)).toBe(original);
  });

  it('popover: sin el tema en el CSS, va después del @import de Tailwind', async () => {
    const { run, tree } = await initialized();
    const cssPath = json(tree, '/mimi.json').tailwind.css as string;
    tree.overwrite(`/${cssPath}`, '@import "tailwindcss";\n\n.mia { color: red; }\n');
    const result = await run('mimi', { components: ['popover'] }, tree);
    expect(result.readContent(`/${cssPath}`)).toBe(
      '@import "tailwindcss";\n@import "@angular/cdk/overlay-prebuilt.css";\n\n.mia { color: red; }\n',
    );
  });

  it('popover: si no encuentra el CSS global, explica qué agregar a mano', async () => {
    const { run, tree, warnings } = await initialized();
    const cssPath = json(tree, '/mimi.json').tailwind.css as string;
    tree.delete(`/${cssPath}`);
    await run('mimi', { components: ['popover'] }, tree);
    expect(warnings().join('\n')).toContain('@import "@angular/cdk/overlay-prebuilt.css";');
  });

  it('tooltip: copia utils/overlay, instala @angular/cdk y agrega el @import una vez', async () => {
    const { run, tree } = await initialized();
    const cssPath = json(tree, '/mimi.json').tailwind.css as string;
    const result = await run('mimi', { components: ['tooltip', 'popover'] }, tree);
    expect(result.exists(`/${UI}/tooltip/tooltip.ts`)).toBe(true);
    expect(result.readContent(`/${UI}/utils/overlay.ts`)).toBe(template('utils/overlay.ts'));
    const deps = json(result, '/package.json').dependencies;
    expect(deps['@angular/cdk']).toBe(deps['@angular/core']);
    expect(result.readContent(`/${cssPath}`).match(/overlay-prebuilt\.css/g)).toHaveLength(1);
  });

  it('dropdown-menu: sin cdk, instala @angular/aria y @angular/cdk con el rango de @angular/core', async () => {
    const { run, tree, logs } = await initialized();
    const cssPath = json(tree, '/mimi.json').tailwind.css as string;
    const result = await run('mimi', { components: ['dropdown-menu', 'popover'] }, tree);
    for (const file of [
      'dropdown-menu/dropdown-menu.ts',
      'dropdown-menu/index.ts',
      'menu/menu.ts',
    ]) {
      expect(result.readContent(`/${UI}/${file}`)).toBe(template(`components/${file}`));
    }
    expect(result.exists(`/${UI}/utils/overlay.ts`)).toBe(true);
    const deps = json(result, '/package.json').dependencies;
    expect(deps['@angular/aria']).toBe(deps['@angular/core']);
    expect(deps['@angular/cdk']).toBe(deps['@angular/core']);
    expect(logs.map((l) => l.message)).toContain(`  @angular/aria@${deps['@angular/core']}`);
    expect(result.readContent(`/${cssPath}`).match(/overlay-prebuilt\.css/g)).toHaveLength(1);
  });

  it('context-menu: copia menu (con su base) y no dropdown-menu; menu no cuenta como componente', async () => {
    const { run, tree } = await initialized();
    const result = await run('mimi', { components: ['context-menu'] }, tree);
    for (const file of [
      'context-menu/context-menu.ts',
      'context-menu/index.ts',
      'menu/menu.ts',
      'menu/index.ts',
    ]) {
      expect(result.readContent(`/${UI}/${file}`), file).toBe(template(`components/${file}`));
    }
    expect(result.readContent('/.mimi/base/menu/menu.ts')).toBe(
      template('components/menu/menu.ts'),
    );
    expect(json(result, '/.mimi/manifest.json').files['menu/menu.ts']).toBeDefined();
    expect(result.exists(`/${UI}/dropdown-menu/dropdown-menu.ts`)).toBe(false);
    expect(json(result, '/mimi.json').components).toEqual({
      'context-menu': { version: registry.version },
    });
    const deps = json(result, '/package.json').dependencies;
    expect(deps['@angular/aria']).toBe(deps['@angular/core']);
    expect(deps['@angular/cdk']).toBe(deps['@angular/core']);
  });

  it('select: copia sus tres archivos y sus utils, e instala aria, cdk y forms', async () => {
    const { run, tree } = await initialized();
    const cssPath = json(tree, '/mimi.json').tailwind.css as string;
    const result = await run('mimi', { components: ['select'] }, tree);
    for (const file of ['select/select.ts', 'select/select-texts.ts', 'select/index.ts']) {
      expect(result.readContent(`/${UI}/${file}`), file).toBe(template(`components/${file}`));
    }
    for (const util of ['cn', 'control-styles', 'field-state', 'overlay']) {
      expect(result.exists(`/${UI}/utils/${util}.ts`), util).toBe(true);
    }
    // No trae los menús ni FormField: no los importa.
    expect(result.exists(`/${UI}/menu/menu.ts`)).toBe(false);
    expect(result.exists(`/${UI}/form-field/form-field.ts`)).toBe(false);
    expect(json(result, '/mimi.json').components).toEqual({
      select: { version: registry.version },
    });
    const deps = json(result, '/package.json').dependencies;
    expect(deps['@angular/aria']).toBe(deps['@angular/core']);
    expect(deps['@angular/cdk']).toBe(deps['@angular/core']);
    expect(deps['@angular/forms']).toBe(deps['@angular/core']);
    expect(result.readContent(`/${cssPath}`).match(/overlay-prebuilt\.css/g)).toHaveLength(1);
  });

  it('dialog: copia sus tres archivos y sus utils, instala solo @angular/cdk y agrega su CSS', async () => {
    const { run, tree } = await initialized();
    const cssPath = json(tree, '/mimi.json').tailwind.css as string;
    const result = await run('mimi', { components: ['dialog'] }, tree);
    for (const file of ['dialog/dialog.ts', 'dialog/dialog-texts.ts', 'dialog/index.ts']) {
      expect(result.readContent(`/${UI}/${file}`), file).toBe(template(`components/${file}`));
    }
    for (const util of ['cn', 'control-styles', 'overlay']) {
      expect(result.exists(`/${UI}/utils/${util}.ts`), util).toBe(true);
    }
    // No trae Button ni aria: no los importa.
    expect(result.exists(`/${UI}/button/button.ts`)).toBe(false);
    const deps = json(result, '/package.json').dependencies;
    expect(deps['@angular/cdk']).toBe(deps['@angular/core']);
    expect(deps['@angular/aria']).toBeUndefined();
    expect(result.readContent(`/${cssPath}`).match(/overlay-prebuilt\.css/g)).toHaveLength(1);
  });

  it('confirm: trae dialog y button con sus utils, @angular/cdk y el CSS del overlay', async () => {
    const { run, tree } = await initialized();
    const cssPath = json(tree, '/mimi.json').tailwind.css as string;
    const result = await run('mimi', { components: ['confirm'] }, tree);
    for (const file of [
      'confirm/confirm.ts',
      'confirm/confirm-texts.ts',
      'confirm/index.ts',
      'dialog/dialog.ts',
      'dialog/dialog-texts.ts',
      'button/button.ts',
      'button/button.variants.ts',
    ]) {
      expect(result.readContent(`/${UI}/${file}`), file).toBe(template(`components/${file}`));
    }
    for (const util of ['cn', 'control-styles', 'overlay']) {
      expect(result.exists(`/${UI}/utils/${util}.ts`), util).toBe(true);
    }
    expect(json(result, '/mimi.json').components).toEqual({
      confirm: { version: registry.version },
      dialog: { version: registry.version },
      button: { version: registry.version },
    });
    const deps = json(result, '/package.json').dependencies;
    expect(deps['@angular/cdk']).toBe(deps['@angular/core']);
    expect(deps['@angular/aria']).toBeUndefined();
    expect(deps['class-variance-authority']).toBeDefined();
    expect(result.readContent(`/${cssPath}`).match(/overlay-prebuilt\.css/g)).toHaveLength(1);
  });

  it('toast: sus cuatro archivos, Button y sus utils; @angular/cdk sin el CSS del overlay', async () => {
    const { run, tree } = await initialized();
    const cssPath = json(tree, '/mimi.json').tailwind.css as string;
    const result = await run('mimi', { components: ['toast'] }, tree);
    for (const file of [
      'toast/toast.ts',
      'toast/toast-config.ts',
      'toast/toast-texts.ts',
      'toast/index.ts',
      'button/button.ts',
    ]) {
      expect(result.readContent(`/${UI}/${file}`), file).toBe(template(`components/${file}`));
    }
    for (const util of ['cn', 'control-styles', 'overlay']) {
      expect(result.exists(`/${UI}/utils/${util}.ts`), util).toBe(true);
    }
    expect(json(result, '/mimi.json').components).toEqual({
      toast: { version: registry.version },
      button: { version: registry.version },
    });
    const deps = json(result, '/package.json').dependencies;
    expect(deps['@angular/cdk']).toBe(deps['@angular/core']);
    expect(deps['@angular/aria']).toBeUndefined();
    expect(deps['class-variance-authority']).toBeDefined();
    // No usa el CDK Overlay: no agrega su CSS.
    expect(result.readContent(`/${cssPath}`)).not.toContain('overlay-prebuilt.css');
  });

  it('menu no se puede pedir: no es un componente', async () => {
    const { run, tree } = await initialized();
    await expect(run('mimi', { components: ['menu'] }, tree)).rejects.toThrow(
      /no es un componente ni un Block de Mimi/,
    );
  });

  it('dropdown-menu: con @angular/cdk instalado, @angular/aria en su versión exacta', async () => {
    const { run, tree } = await initialized();
    const pkg = json(tree, '/package.json');
    pkg.dependencies['@angular/cdk'] = '^22.0.0';
    tree.overwrite('/package.json', JSON.stringify(pkg, null, 2));
    tree.create('/node_modules/@angular/cdk/package.json', JSON.stringify({ version: '22.1.7' }));
    const result = await run('mimi', { components: ['dropdown-menu'] }, tree);
    const deps = json(result, '/package.json').dependencies;
    expect(deps['@angular/aria']).toBe('22.1.7');
    expect(deps['@angular/cdk']).toBe('^22.0.0');
  });

  it('dropdown-menu: con @angular/cdk declarado pero sin instalar, @angular/aria con su rango', async () => {
    const { run, tree } = await initialized();
    const pkg = json(tree, '/package.json');
    pkg.dependencies['@angular/cdk'] = '~22.1.0';
    tree.overwrite('/package.json', JSON.stringify(pkg, null, 2));
    const result = await run('mimi', { components: ['dropdown-menu'] }, tree);
    const deps = json(result, '/package.json').dependencies;
    expect(deps['@angular/aria']).toBe('~22.1.0');
    expect(deps['@angular/cdk']).toBe('~22.1.0');
  });

  // Tanda 3C (14/12/2026): con un Angular de prueba («ng next · npm» de cli-clean-projects.yml),
  // `^22.4.0-next.0` dejaba que npm eligiera un aria y un cdk de otra next.N, y aria next.N exige
  // el cdk en su misma versión exacta: ERESOLVE. Con una versión de prueba, la versión exacta.
  describe('con un @angular/core de prueba (lleva «-»), aria y cdk en su versión exacta', () => {
    it('la de node_modules, si @angular/core está instalado', async () => {
      const { run, tree } = await initialized();
      const pkg = json(tree, '/package.json');
      pkg.dependencies['@angular/core'] = '^22.4.0-next.0';
      tree.overwrite('/package.json', JSON.stringify(pkg, null, 2));
      tree.create(
        '/node_modules/@angular/core/package.json',
        JSON.stringify({ version: '22.4.0-next.2' }),
      );
      const result = await run('mimi', { components: ['dropdown-menu'] }, tree);
      const deps = json(result, '/package.json').dependencies;
      expect(deps['@angular/aria']).toBe('22.4.0-next.2');
      expect(deps['@angular/cdk']).toBe('22.4.0-next.2');
      expect(deps['@angular/core']).toBe('^22.4.0-next.0');
    });

    it('la del rango sin ^ ni ~, si aún no está instalado', async () => {
      const { run, tree } = await initialized();
      const pkg = json(tree, '/package.json');
      pkg.dependencies['@angular/core'] = '^22.4.0-next.0';
      tree.overwrite('/package.json', JSON.stringify(pkg, null, 2));
      const result = await run('mimi', { components: ['dropdown-menu'] }, tree);
      const deps = json(result, '/package.json').dependencies;
      expect(deps['@angular/aria']).toBe('22.4.0-next.0');
      expect(deps['@angular/cdk']).toBe('22.4.0-next.0');
    });

    it('con una versión estable, nada cambia: el rango de @angular/core, con su ^', async () => {
      const { run, tree } = await initialized();
      const pkg = json(tree, '/package.json');
      pkg.dependencies['@angular/core'] = '^22.1.0';
      tree.overwrite('/package.json', JSON.stringify(pkg, null, 2));
      tree.create(
        '/node_modules/@angular/core/package.json',
        JSON.stringify({ version: '22.1.7' }),
      );
      const result = await run('mimi', { components: ['dropdown-menu'] }, tree);
      const deps = json(result, '/package.json').dependencies;
      expect(deps['@angular/aria']).toBe('^22.1.0');
      expect(deps['@angular/cdk']).toBe('^22.1.0');
    });
  });

  describe('aviso con Angular anterior al mínimo (22.3)', () => {
    const angularWarning = (warnings: string[]) =>
      warnings.find((w) => w.startsWith('Mimi necesita Angular'));

    it('dice qué versión hay y cuál hace falta, y copia el componente igual', async () => {
      const { run, tree, warnings } = await initialized();
      tree.create(
        '/node_modules/@angular/core/package.json',
        JSON.stringify({ version: '22.2.4' }),
      );
      const result = await run('mimi', { components: ['button'] }, tree);
      expect(angularWarning(warnings())).toContain(
        'Mimi necesita Angular 22.3 o superior; este proyecto usa Angular 22.2.4. Actualízalo con "ng update',
      );
      expect(result.exists(`/${UI}/button/button.ts`)).toBe(true);
    });

    it('con la 22.3.0 no avisa', async () => {
      const { run, tree, warnings } = await initialized();
      tree.create(
        '/node_modules/@angular/core/package.json',
        JSON.stringify({ version: '22.3.0' }),
      );
      await run('mimi', { components: ['button'] }, tree);
      expect(angularWarning(warnings())).toBeUndefined();
    });
  });

  describe('M.4: aviso con cdk o aria anteriores al mínimo del registro (22.3.2)', () => {
    const outdatedWarning = (warnings: string[]) =>
      warnings.find((w) => w.startsWith('Mimi necesita @angular/cdk y @angular/aria'));

    it('combobox con cdk 22.2.3 instalado: avisa, nombra cdk y aria, y no cambia el cdk', async () => {
      const { run, tree, warnings } = await initialized();
      const pkg = json(tree, '/package.json');
      pkg.dependencies['@angular/cdk'] = '^22.2.0';
      tree.overwrite('/package.json', JSON.stringify(pkg, null, 2));
      tree.create('/node_modules/@angular/cdk/package.json', JSON.stringify({ version: '22.2.3' }));
      const result = await run('mimi', { components: ['combobox'] }, tree);
      const deps = json(result, '/package.json').dependencies;
      // Solo avisa: el cdk del usuario queda igual y aria, igual que el cdk (la pide exacta).
      expect(deps['@angular/cdk']).toBe('^22.2.0');
      expect(deps['@angular/aria']).toBe('22.2.3');
      expect(outdatedWarning(warnings())).toBe(
        'Mimi necesita @angular/cdk y @angular/aria 22.3.2 o posterior (las anteriores tienen ' +
          'errores conocidos con sus componentes) y tu proyecto tiene:\n' +
          '  @angular/aria: "22.2.3", que se agrega ahora\n' +
          '  @angular/cdk: 22.2.3 instalada\n' +
          'Actualízalos con:\n' +
          '  ng update @angular/cdk @angular/aria',
      );
    });

    it('con cdk y aria 22.3.2 instalados no avisa', async () => {
      const { run, tree, warnings } = await initialized();
      const pkg = json(tree, '/package.json');
      pkg.dependencies['@angular/cdk'] = '^22.2.0';
      pkg.dependencies['@angular/aria'] = '^22.2.0';
      tree.overwrite('/package.json', JSON.stringify(pkg, null, 2));
      for (const name of ['cdk', 'aria']) {
        tree.create(
          `/node_modules/@angular/${name}/package.json`,
          JSON.stringify({ version: '22.3.2' }),
        );
      }
      await run('mimi', { components: ['select'] }, tree);
      expect(outdatedWarning(warnings())).toBeUndefined();
    });

    it('instalado manda sobre el rango: 22.2.0 fijo con 22.3.5 en disco no avisa', async () => {
      const { run, tree, warnings } = await initialized();
      const pkg = json(tree, '/package.json');
      pkg.dependencies['@angular/cdk'] = '22.2.0';
      tree.overwrite('/package.json', JSON.stringify(pkg, null, 2));
      tree.create('/node_modules/@angular/cdk/package.json', JSON.stringify({ version: '22.3.5' }));
      await run('mimi', { components: ['popover'] }, tree);
      expect(outdatedWarning(warnings())).toBeUndefined();
    });

    // Un caso por prueba: cada uno corre init en un workspace nuevo.
    it.each<[string, boolean]>([
      ['22.3.1', true],
      ['~22.2.0', true],
      ['^21.0.0', true],
      ['^22.0.0', false],
      ['~22.3.0', false],
      ['22.3.2', false],
      ['^23.0.0', false],
      ['latest', false],
    ])('sin instalar, cdk "%s" en package.json: avisa = %s', async (range, warns) => {
      const h = await initialized();
      const pkg = json(h.tree, '/package.json');
      pkg.dependencies['@angular/cdk'] = range;
      h.tree.overwrite('/package.json', JSON.stringify(pkg, null, 2));
      await h.run('mimi', { components: ['dialog'] }, h.tree);
      const warning = outdatedWarning(h.warnings());
      expect(Boolean(warning)).toBe(warns);
      if (warns) {
        expect(warning).toContain(`  @angular/cdk: "${range}" en package.json`);
        // Dialog no usa aria: el comando no la nombra.
        expect(warning).toMatch(/ng update @angular\/cdk$/);
      }
    });

    it('lo que agrega Mimi con un @angular/core fijo en 22.2.3 también avisa', async () => {
      const { run, tree, warnings } = await initialized();
      const pkg = json(tree, '/package.json');
      pkg.dependencies['@angular/core'] = '22.2.3';
      tree.overwrite('/package.json', JSON.stringify(pkg, null, 2));
      const result = await run('mimi', { components: ['tabs'] }, tree);
      const deps = json(result, '/package.json').dependencies;
      expect(deps['@angular/aria']).toBe('22.2.3');
      expect(deps['@angular/cdk']).toBe('22.2.3');
      const warning = outdatedWarning(warnings());
      expect(warning).toContain('  @angular/aria: "22.2.3", que se agrega ahora');
      expect(warning).toContain('  @angular/cdk: "22.2.3", que se agrega ahora');
    });

    it('un componente sin cdk ni aria no avisa aunque el cdk sea viejo', async () => {
      const { run, tree, warnings } = await initialized();
      const pkg = json(tree, '/package.json');
      pkg.dependencies['@angular/cdk'] = '22.1.0';
      tree.overwrite('/package.json', JSON.stringify(pkg, null, 2));
      await run('mimi', { components: ['button'] }, tree);
      expect(outdatedWarning(warnings())).toBeUndefined();
    });
  });

  it('tabs: solo importa aria, pero instala también @angular/cdk (aria lo necesita)', async () => {
    const { run, tree, logs } = await initialized();
    const cssPath = json(tree, '/mimi.json').tailwind.css as string;
    const before = tree.readContent(`/${cssPath}`);
    const result = await run('mimi', { components: ['tabs'] }, tree);
    for (const file of ['tabs/tabs.ts', 'tabs/index.ts']) {
      expect(result.readContent(`/${UI}/${file}`), file).toBe(template(`components/${file}`));
    }
    for (const util of ['cn', 'control-styles']) {
      expect(result.exists(`/${UI}/utils/${util}.ts`), util).toBe(true);
    }
    expect(result.exists(`/${UI}/utils/overlay.ts`)).toBe(false);
    const deps = json(result, '/package.json').dependencies;
    expect(deps['@angular/aria']).toBe(deps['@angular/core']);
    expect(deps['@angular/cdk']).toBe(deps['@angular/core']);
    expect(deps['class-variance-authority']).toBeDefined();
    expect(logs.map((l) => l.message)).toContain(`  @angular/cdk@${deps['@angular/core']}`);
    // Sin CDK Overlay: no toca el CSS global.
    expect(result.readContent(`/${cssPath}`)).toBe(before);
  });

  it('tabs: con @angular/cdk instalado, aria en su versión exacta y el cdk sin tocar', async () => {
    const { run, tree } = await initialized();
    const pkg = json(tree, '/package.json');
    pkg.dependencies['@angular/cdk'] = '^22.0.0';
    tree.overwrite('/package.json', JSON.stringify(pkg, null, 2));
    tree.create('/node_modules/@angular/cdk/package.json', JSON.stringify({ version: '22.1.7' }));
    const result = await run('mimi', { components: ['tabs'] }, tree);
    const deps = json(result, '/package.json').dependencies;
    expect(deps['@angular/aria']).toBe('22.1.7');
    expect(deps['@angular/cdk']).toBe('^22.0.0');
  });

  it('toolbar: solo @angular/cdk (FocusKeyManager), sin @angular/aria ni CSS del overlay', async () => {
    const { run, tree } = await initialized();
    const cssPath = json(tree, '/mimi.json').tailwind.css as string;
    const before = tree.readContent(`/${cssPath}`);
    const result = await run('mimi', { components: ['toolbar'] }, tree);
    for (const file of ['toolbar/toolbar.ts', 'toolbar/index.ts']) {
      expect(result.readContent(`/${UI}/${file}`), file).toBe(template(`components/${file}`));
    }
    for (const util of ['cn', 'control-styles']) {
      expect(result.exists(`/${UI}/utils/${util}.ts`), util).toBe(true);
    }
    const deps = json(result, '/package.json').dependencies;
    expect(deps['@angular/cdk']).toBe(deps['@angular/core']);
    expect(deps['@angular/aria']).toBeUndefined();
    expect(deps['class-variance-authority']).toBeDefined();
    expect(result.readContent(`/${cssPath}`)).toBe(before);
  });

  it('pagination: copia Button, Input y Select (con aria, el cdk y el CSS del overlay)', async () => {
    const { run, tree } = await initialized();
    const cssPath = json(tree, '/mimi.json').tailwind.css as string;
    const result = await run('mimi', { components: ['pagination'] }, tree);
    for (const file of [
      'pagination/pagination.ts',
      'pagination/pagination-page-size.ts',
      'pagination/pagination-texts.ts',
      'pagination/index.ts',
    ]) {
      expect(result.readContent(`/${UI}/${file}`), file).toBe(template(`components/${file}`));
    }
    for (const dir of ['button', 'input', 'select']) {
      expect(result.exists(`/${UI}/${dir}/index.ts`), dir).toBe(true);
    }
    const deps = json(result, '/package.json').dependencies;
    expect(deps['@angular/cdk']).toBe(deps['@angular/core']);
    expect(deps['@angular/aria']).toBe(deps['@angular/core']);
    expect(result.readContent(`/${cssPath}`)).toContain('@angular/cdk/overlay-prebuilt.css');
  });

  it('los componentes sin cssImports no tocan el CSS global', async () => {
    const { run, tree } = await initialized();
    const cssPath = json(tree, '/mimi.json').tailwind.css as string;
    const before = tree.readContent(`/${cssPath}`);
    const result = await run('mimi', { components: ['button', 'switch'] }, tree);
    expect(result.readContent(`/${cssPath}`)).toBe(before);
  });

  it('el mensaje final recuerda guardar .mimi/ en git', async () => {
    const { run, tree, logs } = await initialized();
    await run('mimi', { components: ['card'] }, tree);
    expect(logs.map((l) => l.message)).toContain(
      'Guarda la carpeta .mimi/ en git: Mimi la usa para actualizar tus componentes sin perder tus cambios.',
    );
  });

  it('usa la carpeta de mimi.json', async () => {
    const h = harness();
    const workspace = await createWorkspace(h.runner);
    workspace.create(
      '/mimi.json',
      JSON.stringify({ aliases: { components: 'projects/app/src/shared/ui' }, components: {} }),
    );
    const tree = await h.run('init', {}, workspace);
    const result = await h.run('mimi', { components: ['skeleton'] }, tree);
    expect(result.exists('/projects/app/src/shared/ui/skeleton/skeleton.ts')).toBe(true);
  });
});

/**
 * La CLI de Angular pasa el Prettier del proyecto por lo que escriben los schematics: el archivo
 * y su base quedan con el mismo formato, distinto de la plantilla. Se simula reformateando los
 * dos igual (comillas dobles).
 */
const prettierLike = (content: string) => content.replace(/'/g, '"');
const BUTTON = ['button.ts', 'button.variants.ts', 'index.ts'];

async function withButtonFormatted() {
  const h = await initialized();
  const tree = await h.run('mimi', { components: ['button'] }, h.tree);
  for (const name of BUTTON) {
    const formatted = prettierLike(tree.readContent(`/${UI}/button/${name}`));
    tree.overwrite(`/${UI}/button/${name}`, formatted);
    tree.overwrite(`/.mimi/base/button/${name}`, formatted);
  }
  h.logs.length = 0;
  return { ...h, tree };
}

describe('ui: modificados según .mimi/base (no según la plantilla)', () => {
  it('guarda en .mimi/manifest.json la versión de cada base', async () => {
    const { run, tree } = await initialized();
    const result = await run('mimi', { components: ['button'] }, tree);
    const manifest = json(result, '/.mimi/manifest.json').files;
    for (const name of BUTTON) expect(manifest[`button/${name}`]).toBe(registry.version);
    expect(manifest['utils/cn.ts']).toBe(registry.version);
  });

  it('formateado por Prettier y de la misma versión: no lo toca ni avisa', async () => {
    const { run, tree, warnings, logs } = await withButtonFormatted();
    const before = snapshot(tree);
    const result = await run('mimi', { components: ['button'] }, tree);
    expect(snapshot(result)).toEqual(before);
    expect(warnings()).toEqual([]);
    expect(logs.map((l) => l.message)).toContain('Nada que hacer: los archivos ya están al día.');
  });

  it('M.11: con --overwrite, reemplaza también lo de la misma versión (distinto de la plantilla)', async () => {
    const { run, tree, logs } = await withButtonFormatted();
    const result = await run('mimi', { components: ['button'], overwrite: true }, tree);
    for (const name of BUTTON) {
      const original = template(`components/button/${name}`);
      expect(result.readContent(`/${UI}/button/${name}`)).toBe(original);
      expect(result.readContent(`/.mimi/base/button/${name}`)).toBe(original);
    }
    expect(logs.map((l) => l.message)).toContain('Reemplazado (--overwrite):');
  });

  it('igual a su base pero de una versión anterior: lo actualiza y lo dice', async () => {
    const { run, tree, warnings, logs } = await withButtonFormatted();
    const manifest = json(tree, '/.mimi/manifest.json');
    for (const name of BUTTON) manifest.files[`button/${name}`] = '0.0.9';
    tree.overwrite('/.mimi/manifest.json', JSON.stringify(manifest, null, 2));
    const config = json(tree, '/mimi.json');
    config.components.button.version = '0.0.9';
    tree.overwrite('/mimi.json', JSON.stringify(config, null, 2));

    const result = await run('mimi', { components: ['button'] }, tree);
    for (const name of BUTTON) {
      expect(result.readContent(`/${UI}/button/${name}`)).toBe(
        template(`components/button/${name}`),
      );
      expect(result.readContent(`/.mimi/base/button/${name}`)).toBe(
        template(`components/button/${name}`),
      );
      expect(json(result, '/.mimi/manifest.json').files[`button/${name}`]).toBe(registry.version);
    }
    expect(json(result, '/mimi.json').components.button.version).toBe(registry.version);
    expect(logs.map((l) => l.message)).toContain(
      `button actualizado de 0.0.9 a ${registry.version}`,
    );
    expect(warnings()).toEqual([]);
  });

  it('distinto de su base (cambio del usuario sobre el formateado): se omite', async () => {
    const { run, tree, warnings } = await withButtonFormatted();
    const file = `/${UI}/button/button.ts`;
    tree.overwrite(file, `${tree.readContent(file)}// cambio propio\n`);
    const result = await run('mimi', { components: ['button'] }, tree);
    expect(result.readContent(file)).toContain('// cambio propio');
    expect(warnings()).toEqual([
      `Omitido: ${UI}/button/button.ts ya existe con otro contenido (usa --overwrite para reemplazarlo).`,
    ]);
  });

  it('sin base (archivo del usuario que ya estaba): se omite', async () => {
    const { run, tree, warnings } = await initialized();
    tree.create(`/${UI}/badge/badge.ts`, '// badge propio\n');
    const result = await run('mimi', { components: ['badge'] }, tree);
    expect(result.readContent(`/${UI}/badge/badge.ts`)).toBe('// badge propio\n');
    expect(result.exists('/.mimi/base/badge/badge.ts')).toBe(false);
    expect(warnings()).toHaveLength(1);
  });
});

/**
 * Simula archivos instalados con una versión anterior de Mimi: el archivo y su base con el
 * contenido «viejo» y el manifiesto con esa versión. Los de `modified` además tienen un cambio
 * del usuario (distintos de su base).
 */
const OLD = '0.1.1';
const oldContent = (file: string) => `// ${file} de la ${OLD}\n`;
function makeOld(tree: UnitTestTree, files: string[], modified: string[] = []) {
  const manifest = json(tree, '/.mimi/manifest.json');
  for (const file of files) {
    const old = oldContent(file);
    tree.overwrite(`/${UI}/${file}`, modified.includes(file) ? `${old}// cambio propio\n` : old);
    tree.overwrite(`/.mimi/base/${file}`, old);
    manifest.files[file] = OLD;
  }
  tree.overwrite('/.mimi/manifest.json', JSON.stringify(manifest, null, 2));
  const config = json(tree, '/mimi.json');
  for (const name of Object.keys(config.components ?? {})) {
    if (files.some((file) => file.startsWith(`${name}/`))) config.components[name].version = OLD;
  }
  tree.overwrite('/mimi.json', JSON.stringify(config, null, 2));
}

const THEME = [
  'theme/theme-base.css',
  'theme/types.ts',
  'theme/provider.ts',
  'theme/neutral.ts',
  'theme/simple.ts',
  'theme/index.ts',
];
const CONFIRM = ['confirm/confirm.ts', 'confirm/confirm-texts.ts', 'confirm/index.ts'];
const DIALOG = ['dialog/dialog.ts', 'dialog/dialog-texts.ts', 'dialog/index.ts'];
const BUTTON_FILES = BUTTON.map((name) => `button/${name}`);
const templateOf = (file: string) =>
  template(file.startsWith('theme/') || file.startsWith('utils/') ? file : `components/${file}`);

describe('ng g mimi: el tema y lo que copia init', () => {
  it('tema de una versión anterior sin modificar: se actualiza aunque no se pida', async () => {
    const { run, tree, warnings, logs } = await initialized();
    makeOld(tree, THEME);
    const result = await run('mimi', { components: ['card'] }, tree);
    for (const file of THEME) {
      expect(result.readContent(`/${UI}/${file}`), file).toBe(templateOf(file));
      expect(result.readContent(`/.mimi/base/${file}`), file).toBe(templateOf(file));
      expect(json(result, '/.mimi/manifest.json').files[file]).toBe(registry.version);
    }
    expect(logs.map((l) => l.message)).toContain(
      `theme actualizado de ${OLD} a ${registry.version}`,
    );
    expect(warnings()).toEqual([]);
    // El tema no es un componente: no va a mimi.json.
    expect(Object.keys(json(result, '/mimi.json').components)).toEqual(['card']);
  });

  it('tema de una versión anterior modificado, con --partial: no se toca, se avisa y el componente sí se agrega', async () => {
    // Sin --partial, la actualización se detiene («transaccional», puerta H2).
    const { run, tree, warnings } = await initialized();
    makeOld(tree, THEME, ['theme/theme-base.css']);
    const result = await run('mimi', { components: ['card'], partial: true }, tree);
    // Ningún archivo del tema cambia: tampoco los que el usuario no tocó.
    for (const file of THEME) {
      expect(result.readContent(`/.mimi/base/${file}`), file).toBe(oldContent(file));
      expect(json(result, '/.mimi/manifest.json').files[file]).toBe(OLD);
    }
    expect(result.readContent(`/${UI}/theme/theme-base.css`)).toContain('// cambio propio');
    expect(result.readContent(`/${UI}/theme/types.ts`)).toBe(oldContent('theme/types.ts'));
    expect(result.readContent(`/${UI}/card/card.ts`)).toBe(template('components/card/card.ts'));
    expect(warnings()).toEqual([
      `El tema no se actualizó a ${registry.version} porque modificaste ${UI}/theme/theme-base.css. ` +
        'No se cambió ninguno de sus archivos, para no mezclar versiones. ' +
        `Los componentes de la ${registry.version} usan tokens nuevos del tema: sin ellos, algunos estilos no se generan. ` +
        'Para actualizarlo: guarda tus cambios (por ejemplo, en git), vuelve a ejecutar el comando con ' +
        '--overwrite y aplícalos de nuevo. La versión de Mimi que modificaste está en .mimi/base/theme/, para comparar.',
    ]);
  });

  it('tema de una versión anterior modificado, con --overwrite: se reemplaza y se dice', async () => {
    const { run, tree, logs } = await initialized();
    makeOld(tree, THEME, ['theme/theme-base.css']);
    const result = await run('mimi', { components: ['card'], overwrite: true }, tree);
    for (const file of THEME) {
      expect(result.readContent(`/${UI}/${file}`), file).toBe(templateOf(file));
    }
    const messages = logs.map((l) => l.message);
    expect(messages).toContain('Reemplazado (--overwrite):');
    expect(messages).toContain(`  ~ ${UI}/theme/theme-base.css`);
  });

  /**
   * El tema es de una versión anterior, modificado en `theme-base.css`, y esa hoja no cambió en la
   * nueva. `format` simula el Prettier del proyecto sobre el archivo y su base.
   */
  async function sameThemeEdited(format: (text: string) => string = (text) => text) {
    const project = await initialized();
    const { tree } = project;
    const file = 'theme/theme-base.css';
    const base = format(templateOf(file));
    tree.overwrite(`/.mimi/base/${file}`, base);
    tree.overwrite(`/${UI}/${file}`, `${base}/* mis colores */\n`);
    const manifest = json(tree, '/.mimi/manifest.json');
    for (const name of THEME) manifest.files[name] = OLD;
    tree.overwrite('/.mimi/manifest.json', JSON.stringify(manifest, null, 2));
    return { ...project, file };
  }
  const KEPT =
    `El tema sigue con tus cambios (${UI}/theme/theme-base.css): ese archivo es el mismo en la ` +
    `${registry.version}, así que no tienes que hacer nada con él.`;

  it('tema modificado que no cambia en la versión nueva: sigue, lo dice y conserva tus cambios', async () => {
    const { run, tree, file, warnings, logs } = await sameThemeEdited();
    const result = await run('mimi', { components: ['card'] }, tree);
    expect(result.readContent(`/${UI}/card/card.ts`)).toBe(template('components/card/card.ts'));
    expect(result.readContent(`/${UI}/${file}`)).toContain('/* mis colores */');
    expect(logs.map((l) => l.message)).toContain(KEPT);
    expect(warnings()).toEqual([]);
    // Queda anotado con la versión nueva: la próxima vez no hay nada que decir.
    expect(json(result, '/.mimi/manifest.json').files[file]).toBe(registry.version);
    logs.length = 0;
    await run('mimi', { components: ['badge'] }, result);
    expect(logs.map((l) => l.message)).not.toContain(KEPT);
  });

  it('lo mismo si el Prettier del proyecto le dio otro formato a la base', async () => {
    const { run, tree, file, logs } = await sameThemeEdited((text) =>
      text.replace(/"/g, "'").replace(/\n {2,}/g, '\n\t'),
    );
    expect(tree.readContent(`/.mimi/base/${file}`)).not.toBe(templateOf(file));
    const result = await run('mimi', { components: ['card'] }, tree);
    expect(result.readContent(`/${UI}/${file}`)).toContain('/* mis colores */');
    expect(logs.map((l) => l.message)).toContain(KEPT);
  });

  it('el formato no cuenta, pero un espacio que cambia el selector o el valor sí', () => {
    expect(sameCode(".a {\n  font: 'x',\n    b;\n}", '.a { font: "x", b; }')).toBe(true);
    expect(sameCode('f({\n  a: 1,\n});', 'f({ a: 1 });')).toBe(true);
    expect(sameCode('.dark .x { a: b }', '.dark.x { a: b }')).toBe(false);
    expect(sameCode('.x { padding: 0 1px }', '.x { padding: 01px }')).toBe(false);
  });

  it('con tu hoja igual en la versión nueva, los demás archivos del tema se actualizan', async () => {
    const { run, tree, file, logs } = await sameThemeEdited();
    for (const path of [`/${UI}/theme/types.ts`, '/.mimi/base/theme/types.ts'])
      tree.overwrite(path, oldContent('theme/types.ts'));
    const result = await run('mimi', { components: ['card'] }, tree);
    expect(result.readContent(`/${UI}/theme/types.ts`)).toBe(templateOf('theme/types.ts'));
    expect(result.readContent(`/${UI}/${file}`)).toContain('/* mis colores */');
    expect(logs.map((l) => l.message)).toContain(KEPT);
  });

  it('si modificaste otro archivo del tema que sí cambia, se detiene como siempre', async () => {
    const { run, tree } = await sameThemeEdited();
    tree.overwrite('/.mimi/base/theme/types.ts', oldContent('theme/types.ts'));
    tree.overwrite(`/${UI}/theme/types.ts`, `${oldContent('theme/types.ts')}// cambio propio\n`);
    await expect(run('mimi', { components: ['card'] }, tree)).rejects.toThrow(
      'el tema se quedaría en la',
    );
  });

  it('tema modificado que no cambia, con --overwrite: no hay nada que reemplazar', async () => {
    const { run, tree, file } = await sameThemeEdited();
    const result = await run('mimi', { components: ['card'], overwrite: true }, tree);
    expect(result.readContent(`/${UI}/${file}`)).toContain('/* mis colores */');
  });

  it('tema modificado sobre la versión actual: se respeta en silencio, también con --overwrite', async () => {
    const { run, tree, warnings } = await initialized();
    const file = `/${UI}/theme/theme-base.css`;
    tree.overwrite(file, `${tree.readContent(file)}/* mis colores */\n`);
    const edited = tree.readContent(file);
    const plain = await run('mimi', { components: ['card'] }, tree);
    expect(plain.readContent(file)).toBe(edited);
    const forced = await run('mimi', { components: ['card'], overwrite: true }, plain);
    expect(forced.readContent(file)).toBe(edited);
    expect(warnings()).toEqual([]);
  });
});

describe('ng g mimi: todo o nada por componente', () => {
  it('button modificado de una versión anterior: no cambia ninguno de sus archivos ni su versión', async () => {
    const { run, tree, warnings, logs } = await initialized();
    const installed = await run('mimi', { components: ['button'] }, tree);
    makeOld(installed, BUTTON_FILES, ['button/button.ts']);
    logs.length = 0;
    const result = await run('mimi', { components: ['button'] }, installed);

    expect(result.readContent(`/${UI}/button/button.ts`)).toBe(
      `${oldContent('button/button.ts')}// cambio propio\n`,
    );
    for (const file of ['button/button.variants.ts', 'button/index.ts']) {
      expect(result.readContent(`/${UI}/${file}`), file).toBe(oldContent(file));
    }
    for (const file of BUTTON_FILES) {
      expect(result.readContent(`/.mimi/base/${file}`), file).toBe(oldContent(file));
      expect(json(result, '/.mimi/manifest.json').files[file], file).toBe(OLD);
    }
    expect(json(result, '/mimi.json').components.button.version).toBe(OLD);
    const messages = logs.map((l) => l.message);
    expect(messages.some((m) => m.includes('actualizado de'))).toBe(false);
    expect(messages).not.toContain('Nada que hacer: los archivos ya están al día.');
    expect(warnings()).toEqual([
      `button no se actualizó a ${registry.version} porque modificaste ${UI}/button/button.ts. ` +
        'No se cambió ninguno de sus archivos, para no mezclar versiones. ' +
        'Para actualizarlo: guarda tus cambios (por ejemplo, en git), vuelve a ejecutar el comando con ' +
        '--overwrite y aplícalos de nuevo. La versión de Mimi que modificaste está en .mimi/base/button/, para comparar.',
    ]);
  });

  it('button modificado y utils/size nuevo: se actualiza la utilidad y avisa con las dos salidas (16/11/2026)', async () => {
    // El escenario 4 del .tgz (R.P7): tu Button de la 0.6.0 se queda, pero utils/size (que no
    // tocaste) se actualiza; si tu copia usa algo que cambió, deja de compilar. No se bloquea la
    // utilidad: se avisa.
    const { run, tree, warnings } = await initialized();
    const installed = await run('mimi', { components: ['button'] }, tree);
    // Solo button.ts es de la versión anterior: sus otros archivos son iguales a la plantilla (como
    // un index.ts que no cambió entre versiones); la versión del aviso es la de button.ts, no
    // «versión anterior» (escenario 4 del .tgz, 16/11/2026).
    makeOld(installed, ['button/button.ts', 'utils/size.ts'], ['button/button.ts']);
    // Con --partial, lo de hasta la 0.8.0 (sin él, no cambia nada: «transaccional», abajo).
    const result = await run('mimi', { components: ['button'], partial: true }, installed);

    expect(result.readContent(`/${UI}/utils/size.ts`)).toBe(templateOf('utils/size.ts'));
    expect(result.readContent(`/${UI}/button/button.ts`)).toBe(
      `${oldContent('button/button.ts')}// cambio propio\n`,
    );
    const warning = warnings().find((w) => w.includes('utils/size') && w.startsWith('Tu button'));
    expect(warning).toBe(
      `Tu button se quedó en la ${OLD} (lo modificaste), pero usa utils/size, que sí se ` +
        `actualizó a ${registry.version}: si tu copia usa algo que cambió, dejará de compilar. ` +
        `Dos salidas: (1) adapta tu copia a utils/size ${registry.version} (compara ` +
        `.mimi/base/button/ con la versión nueva y lee el CHANGELOG); o (2) guarda tus cambios, ` +
        'vuelve a ejecutar el comando con --overwrite y aplícalos de nuevo.',
    );
  });

  it('pagination bloqueado por button y utils/size nuevo: también avisa (y nombra a button)', async () => {
    const { run, tree, warnings } = await initialized();
    const installed = await run('mimi', { components: ['pagination'] }, tree);
    const pagination = [
      'components/pagination/pagination.ts',
      'components/pagination/pagination-page-size.ts',
      'components/pagination/pagination-texts.ts',
      'components/pagination/index.ts',
    ].map((f) => f.replace(/^components\//, ''));
    makeOld(installed, [...BUTTON_FILES, ...pagination, 'utils/size.ts'], ['button/button.ts']);
    const result = await run('mimi', { components: ['pagination'], partial: true }, installed);

    expect(result.readContent(`/${UI}/utils/size.ts`)).toBe(templateOf('utils/size.ts'));
    expect(warnings()).toContain(
      `Tu pagination se quedó en la ${OLD} (necesita button, que no se actualizó), pero usa ` +
        `utils/size, que sí se actualizó a ${registry.version}: si tu copia usa algo que cambió, ` +
        `dejará de compilar. Dos salidas: (1) adapta tu copia a utils/size ${registry.version} ` +
        `(compara .mimi/base/pagination/ con la versión nueva y lee el CHANGELOG); o (2) guarda ` +
        'tus cambios de button, vuelve a ejecutar el comando con --overwrite y aplícalos de nuevo.',
    );
  });

  it('confirm instalado y button modificado: confirm tampoco se actualiza; dialog sí', async () => {
    const { run, tree, warnings, logs } = await initialized();
    const installed = await run('mimi', { components: ['confirm'] }, tree);
    makeOld(installed, [...BUTTON_FILES, ...CONFIRM, ...DIALOG], ['button/button.ts']);
    logs.length = 0;
    const result = await run('mimi', { components: ['confirm'], partial: true }, installed);

    for (const file of CONFIRM) {
      expect(result.readContent(`/${UI}/${file}`), file).toBe(oldContent(file));
      expect(json(result, '/.mimi/manifest.json').files[file], file).toBe(OLD);
    }
    for (const file of DIALOG) {
      expect(result.readContent(`/${UI}/${file}`), file).toBe(templateOf(file));
    }
    const config = json(result, '/mimi.json').components;
    expect(config.confirm.version).toBe(OLD);
    expect(config.button.version).toBe(OLD);
    expect(config.dialog.version).toBe(registry.version);
    const messages = logs.map((l) => l.message);
    expect(messages).toContain(`dialog actualizado de ${OLD} a ${registry.version}`);
    expect(messages.some((m) => /^(button|confirm) actualizado/.test(m))).toBe(false);
    expect(warnings()).toContain(
      `confirm no se actualizó a ${registry.version}: necesita button ${registry.version}, ` +
        'que no se actualizó (ver el aviso de button).',
    );
    expect(warnings()).toHaveLength(2);
  });

  describe('actualización transaccional (decidido por el usuario el 02/12/2026)', () => {
    const PAGINATION = [
      'pagination/pagination.ts',
      'pagination/pagination-page-size.ts',
      'pagination/pagination-texts.ts',
      'pagination/index.ts',
    ];
    /** El escenario del .tgz: tu Button modificado, Pagination y utils/size de antes. */
    async function stuck() {
      const h = await initialized();
      const installed = await h.run('mimi', { components: ['pagination'] }, h.tree);
      makeOld(installed, [...BUTTON_FILES, ...PAGINATION, 'utils/size.ts'], ['button/button.ts']);
      h.logs.length = 0;
      return { ...h, installed };
    }

    it('por defecto no escribe nada y explica el plan, con las salidas', async () => {
      const { run, installed } = await stuck();
      const before = snapshot(installed);
      await expect(run('mimi', { components: ['pagination'] }, installed)).rejects.toThrow(
        [
          'No se cambió nada: actualizar ahora dejaría tu proyecto con piezas de versiones que no encajan, y podría no compilar.',
          `  - button se quedaría en la ${OLD} (lo modificaste), pero utils/size pasaría a la ${registry.version}.`,
          `  - pagination se quedaría en la ${OLD} (necesita button, que modificaste), pero utils/size pasaría a la ${registry.version}.`,
          'Si sigues, se actualizarían: utils/size.',
          'Salidas:',
          `  1. ng g mimi button --overwrite: reemplaza tu copia por la ${registry.version}; tu versión queda en .mimi/base/ (<archivo>.modificado) para comparar y volver a aplicar tus cambios. Después, vuelve a ejecutar: ng g mimi pagination`,
          `  2. Adapta tu copia a mano a la ${registry.version} (compara .mimi/base/ con la versión nueva, que está en node_modules/@mimi-ng/cli/dist/templates/, y lee el CHANGELOG) y dilo con: ng g mimi button --adapted. No toca tu copia. Después, vuelve a ejecutar: ng g mimi pagination`,
          '  3. ng g mimi pagination --partial: aplica lo posible, como hasta la 0.8.0; lo que modificaste se queda en su versión y el proyecto puede no compilar hasta que lo adaptes.',
          'Para ver qué haría el modo parcial sin cambiar nada: ng g mimi pagination --partial --dry-run.',
        ].join('\n'),
      );
      expect(snapshot(installed)).toEqual(before);
    });

    it('--overwrite del componente modificado: lo reemplaza, guarda tu versión y después todo se actualiza', async () => {
      const { run, installed, warnings } = await stuck();
      const mine = installed.readContent(`/${UI}/button/button.ts`);
      const fixed = await run('mimi', { components: ['button'], overwrite: true }, installed);
      expect(fixed.readContent(`/${UI}/button/button.ts`)).toBe(templateOf('button/button.ts'));
      expect(fixed.readContent('/.mimi/base/button/button.ts.modificado')).toBe(mine);
      const result = await run('mimi', { components: ['pagination'] }, fixed);
      for (const file of [...PAGINATION, 'utils/size.ts']) {
        expect(result.readContent(`/${UI}/${file}`), file).toBe(templateOf(file));
      }
      expect(warnings().filter((w) => w.startsWith('Tu '))).toEqual([]);
    });

    const THEME = [
      'theme/theme-base.css',
      'theme/types.ts',
      'theme/provider.ts',
      'theme/neutral.ts',
      'theme/simple.ts',
      'theme/index.ts',
    ];

    it('puerta H1: con el tema modificado, la salida 1 es un comando que la CLI acepta y que lo arregla', async () => {
      const { run, tree } = await initialized();
      const installed = await run('mimi', { components: ['button'] }, tree);
      makeOld(installed, [...BUTTON_FILES, ...THEME], ['theme/theme-base.css']);
      const error = await run('mimi', { components: ['button'] }, installed).catch((e) => e);
      expect(String(error)).toContain('  1. ng g mimi button --overwrite: reemplaza tu copia');
      expect(String(error)).not.toContain('ng g mimi theme');
      // La salida 1, tal cual: no lanza y deja el tema como la plantilla.
      const fixed = await run('mimi', { components: ['button'], overwrite: true }, installed);
      expect(fixed.readContent(`/${UI}/theme/theme-base.css`)).toBe(
        templateOf('theme/theme-base.css'),
      );
      await expect(run('mimi', { components: ['button'] }, fixed)).resolves.toBeDefined();
    });

    it('puerta H2: un componente modificado que no pediste también detiene el cambio del tema', async () => {
      const { run, tree } = await initialized();
      const installed = await run('mimi', { components: ['button'] }, tree);
      makeOld(installed, [...BUTTON_FILES, ...THEME], ['button/button.ts']);
      const before = snapshot(installed);
      await expect(run('mimi', { components: ['card'] }, installed)).rejects.toThrow(
        `  - button se quedaría en la ${OLD} (lo modificaste), pero el tema pasaría a la ${registry.version}.`,
      );
      expect(snapshot(installed)).toEqual(before);
    });

    it('puerta H2: con el tema modificado, un componente nuevo no se agrega junto a él', async () => {
      const { run, tree } = await initialized();
      makeOld(tree, THEME, ['theme/theme-base.css']);
      await expect(run('mimi', { components: ['card'] }, tree)).rejects.toThrow(
        'el tema se quedaría en la',
      );
    });

    it('puerta H5: lo que ya está al día no sale en el plan como «se quedaría»', async () => {
      const { run, tree } = await initialized();
      const installed = await run('mimi', { components: ['pagination'] }, tree);
      makeOld(
        installed,
        [...BUTTON_FILES, ...PAGINATION, ...THEME, 'utils/size.ts'],
        ['utils/size.ts'],
      );
      const error = String(
        await run('mimi', { components: ['pagination'] }, installed).catch((e) => e),
      );
      expect(error).toContain('  - button se quedaría');
      // Input y Select están bloqueados por utils/size, pero ya al día: no se «quedan».
      expect(error).not.toMatch(/ {2}- (input|select) se quedaría/);
      // H1: la salida 1 con una utilidad es el mismo comando con --overwrite.
      expect(error).toContain('  1. ng g mimi pagination --overwrite');
    });

    it('--partial: aplica lo posible, como hasta la 0.8.0, con un aviso explícito', async () => {
      const { run, installed, warnings } = await stuck();
      const result = await run('mimi', { components: ['pagination'], partial: true }, installed);
      expect(result.readContent(`/${UI}/utils/size.ts`)).toBe(templateOf('utils/size.ts'));
      expect(result.readContent(`/${UI}/pagination/pagination.ts`)).toBe(
        oldContent('pagination/pagination.ts'),
      );
      expect(warnings()).toContain(
        'Modo parcial (--partial): se aplicó lo posible y quedan piezas de versiones distintas. ' +
          'El proyecto puede no compilar hasta que adaptes lo que se quedó en su versión (los ' +
          'avisos de arriba). Sin --partial, la CLI no habría cambiado nada.',
      );
    });
  });

  it('confirm sin instalar y button modificado: confirm no se agrega y se explica', async () => {
    const { run, tree, warnings } = await initialized();
    const installed = await run('mimi', { components: ['button'] }, tree);
    makeOld(installed, BUTTON_FILES, ['button/button.ts']);
    const result = await run('mimi', { components: ['confirm'] }, installed);

    for (const file of CONFIRM) expect(result.exists(`/${UI}/${file}`), file).toBe(false);
    expect(json(result, '/mimi.json').components.confirm).toBeUndefined();
    // M.8 (todo o nada también al agregar): Dialog no depende de button, pero solo lo pedía
    // Confirm, que no se agrega; tampoco el cdk ni el @import del overlay (spec 5, antes «Límites
    // conocidos de la 0.2.0»).
    expect(result.exists(`/${UI}/dialog/dialog.ts`)).toBe(false);
    expect(result.readContent('/package.json')).toBe(installed.readContent('/package.json'));
    expect(result.readContent('/projects/app/src/styles.css')).not.toContain('@angular/cdk');
    expect(warnings()).toContain(
      `confirm no se agregó: necesita button ${registry.version}, que no se actualizó (ver el aviso de button).`,
    );
    expect(warnings()).toContain(
      'dialog no se agregó: solo lo necesita confirm, que no se escribió (ver el aviso de ' +
        'confirm). Así no quedan copiadas a medias las piezas de confirm.',
    );
  });

  it('--overwrite reemplaza todo (button y confirm) y lo dice', async () => {
    const { run, tree, warnings, logs } = await initialized();
    const installed = await run('mimi', { components: ['confirm'] }, tree);
    makeOld(installed, [...BUTTON_FILES, ...CONFIRM], ['button/button.ts']);
    logs.length = 0;
    const result = await run('mimi', { components: ['confirm'], overwrite: true }, installed);

    for (const file of [...BUTTON_FILES, ...CONFIRM]) {
      expect(result.readContent(`/${UI}/${file}`), file).toBe(templateOf(file));
      expect(json(result, '/.mimi/manifest.json').files[file], file).toBe(registry.version);
    }
    const config = json(result, '/mimi.json').components;
    expect(config.button.version).toBe(registry.version);
    expect(config.confirm.version).toBe(registry.version);
    const messages = logs.map((l) => l.message);
    expect(messages).toContain('Reemplazado (--overwrite):');
    expect(messages).toContain(`  ~ ${UI}/button/button.ts`);
    expect(warnings()).toEqual([]);
  });

  it('versión anterior sin cambios del usuario: actualiza el componente completo', async () => {
    const { run, tree, warnings, logs } = await initialized();
    const installed = await run('mimi', { components: ['button'] }, tree);
    makeOld(installed, BUTTON_FILES);
    logs.length = 0;
    const result = await run('mimi', { components: ['button'] }, installed);
    for (const file of BUTTON_FILES) {
      expect(result.readContent(`/${UI}/${file}`), file).toBe(templateOf(file));
    }
    expect(logs.map((l) => l.message)).toContain(
      `button actualizado de ${OLD} a ${registry.version}`,
    );
    expect(warnings()).toEqual([]);
  });
});

describe('ng g mimi: aviso si Tailwind escanea .mimi/', () => {
  const CSS = '/projects/app/src/styles.css';
  const LINE = '@source not "../../../.mimi";';
  const exclusionWarning = (warnings: string[]) =>
    warnings.find((w) => w.startsWith('Tailwind escanea .mimi/base/'));

  /** Un proyecto de la 0.3.0 o anterior: init no escribió la exclusión. */
  async function withoutExclusion(tailwind?: string, installedTailwind?: string) {
    const h = await initialized();
    h.tree.overwrite(CSS, h.tree.readContent(CSS).replace(/@source not[^\n]*\n/, ''));
    if (tailwind) {
      const pkg = json(h.tree, '/package.json');
      pkg.devDependencies.tailwindcss = tailwind;
      h.tree.overwrite('/package.json', JSON.stringify(pkg, null, 2));
    }
    if (installedTailwind) {
      h.tree.create(
        '/node_modules/tailwindcss/package.json',
        JSON.stringify({ version: installedTailwind }),
      );
    }
    return h;
  }

  it('sin la línea: avisa con la línea exacta y no cambia el CSS', async () => {
    const { run, tree, warnings } = await withoutExclusion();
    const before = tree.readContent(CSS);
    expect(before).not.toContain('@source');
    const result = await run('mimi', { components: ['button'] }, tree);
    expect(exclusionWarning(warnings())).toBe(
      'Tailwind escanea .mimi/base/ (las copias originales de Mimi) y genera CSS de clases que ' +
        `quizá ya no usas. Agrega a projects/app/src/styles.css, después de @import "tailwindcss":\n  ${LINE}`,
    );
    expect(result.readContent(CSS)).toBe(before);
  });

  it('con la línea (de init o escrita a mano con comillas simples): no avisa', async () => {
    const { run, tree, warnings } = await initialized();
    expect(tree.readContent(CSS)).toContain(LINE);
    await run('mimi', { components: ['button'] }, tree);
    expect(exclusionWarning(warnings())).toBeUndefined();

    const manual = await withoutExclusion();
    manual.tree.overwrite(
      CSS,
      manual.tree
        .readContent(CSS)
        .replace(/(@import ['"]tailwindcss['"];)/, "$1\n@source not '../../../.mimi';"),
    );
    await manual.run('mimi', { components: ['button'] }, manual.tree);
    expect(exclusionWarning(manual.warnings())).toBeUndefined();
  });

  it('con source(none): no avisa (Tailwind no escanea nada por su cuenta)', async () => {
    const { run, tree, warnings } = await withoutExclusion();
    tree.overwrite(
      CSS,
      tree
        .readContent(CSS)
        .replace(/@import (['"])tailwindcss\1;/, "@import 'tailwindcss' source(none);"),
    );
    await run('mimi', { components: ['button'] }, tree);
    expect(exclusionWarning(warnings())).toBeUndefined();
  });

  it.each([
    ['~4.0.17', undefined, false],
    ['4.0.5', undefined, false],
    ['^4.0.17', '4.0.9', false],
    ['^4.0.17', undefined, true],
    ['^4.1.12', undefined, true],
    ['~4.0.17', '4.1.0', true],
  ])('Tailwind %s (instalado: %s): avisa = %s', async (range, installedTw, expected) => {
    const { run, tree, warnings } = await withoutExclusion(range, installedTw);
    await run('mimi', { components: ['button'] }, tree);
    expect(exclusionWarning(warnings()) !== undefined).toBe(expected);
  });
});
