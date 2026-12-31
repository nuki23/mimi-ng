/**
 * Regla de importaciones de ui-core (CLAUDE.md, regla 9): los archivos se importan entre sí con
 * el alias y el archivo concreto (`@/components/ui/utils/cn`), nunca con el índice de utils o de
 * theme: en una app con `isolatedModules` (lo que pone `ng new`), importar un índice trae todas las
 * clases de Angular que exporta, se usen o no.
 *
 * Las pruebas corren en Node (Vitest), así que leemos los archivos con fs sin importarlo: el
 * builder empaqueta la prueba para el navegador y no resolvería `node:fs`. Tampoco hay
 * @types/node: se declaran solo los tipos que se usan.
 */
interface Dirent {
  name: string;
  isDirectory(): boolean;
}
interface NodeFs {
  readdirSync(path: string, options: { withFileTypes: true }): Dirent[];
  readFileSync(path: string, encoding: 'utf8'): string;
}
interface NodePath {
  join(...parts: string[]): string;
  relative(from: string, to: string): string;
}
declare const process: { cwd(): string; getBuiltinModule(id: string): unknown };

const fs = process.getBuiltinModule('node:fs') as NodeFs;
const path = process.getBuiltinModule('node:path') as NodePath;

const ROOT = path.join(process.cwd(), 'packages', 'ui-core', 'src', 'lib');

// Se arma por partes para que este archivo no se detecte a sí mismo.
const BARREL = new RegExp(String.raw`from\s+['"]@/components/ui/` + String.raw`(utils|theme)['"]`);
const RELATIVE_OUTSIDE = /from\s+['"]\.\.\//;

function tsFiles(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return tsFiles(full);
    return entry.name.endsWith('.ts') ? [full] : [];
  });
}

describe('importaciones de ui-core', () => {
  const files = tsFiles(ROOT);

  it('encuentra los archivos de ui-core', () => {
    expect(files.some((f) => f.endsWith(path.join('components', 'button', 'button.ts')))).toBe(
      true,
    );
  });

  it('ningún archivo importa el índice de utils o de theme', () => {
    const offenders = files
      .filter((file) => BARREL.test(fs.readFileSync(file, 'utf8')))
      .map((file) => path.relative(ROOT, file));
    expect(offenders).toEqual([]);
  });

  it('ningún archivo usa rutas relativas que salgan de su carpeta', () => {
    const offenders = files
      .filter((file) => RELATIVE_OUTSIDE.test(fs.readFileSync(file, 'utf8')))
      .map((file) => path.relative(ROOT, file));
    expect(offenders).toEqual([]);
  });

  it('nadie carga un componente ajeno solo por una constante o una función suya (0.13.0-T4)', () => {
    // Tree cargaba Checkbox por unas clases (17 kB); lo compartido va en utils o en un archivo aparte.
    const read = (file: string) => fs.readFileSync(file, 'utf8');
    const known = new Set(files);
    const targets = (spec: string): string[] => {
      const base = path.join(ROOT, ...`components/${spec}`.split('/'));
      if (known.has(`${base}.ts`)) return [`${base}.ts`];
      const index = path.join(base, 'index.ts');
      if (!known.has(index)) return [];
      return [...read(index).matchAll(/from\s+'\.\/([\w.-]+)'/g)].map(([, name]) =>
        path.join(base, `${name}.ts`),
      );
    };
    const statement =
      /import\s*\{([^}]*)\}\s*from\s*'@\/components\/ui\/((?!utils\/|theme\/)[^']+)'/g;
    const found: string[] = [];
    let checked = 0;
    for (const file of files.filter((name) => !name.endsWith('.spec.ts'))) {
      const imports = [...read(file).matchAll(statement)].map(([, names, spec]) => ({
        spec,
        values: names
          .split(',')
          .map((name) => name.trim())
          .filter((name) => name && !name.startsWith('type ')),
      }));
      // Con una clase (`MimiButton`) o un `Mimi…Imports`, el componente se usa de verdad.
      const used = new Set(
        imports
          .filter(({ values }) => values.some((name) => /^[A-Z][a-z]/.test(name)))
          .map(({ spec }) => spec.split('/')[0]),
      );
      for (const { spec, values } of imports) {
        if (!values.length || used.has(spec.split('/')[0])) continue;
        checked++;
        if (targets(spec).some((target) => /^@(Component|Directive)\(/m.test(read(target)))) {
          found.push(`${path.relative(ROOT, file)}: ${values.join(', ')} de ${spec}`);
        }
      }
    }
    expect(found).toEqual([]);
    expect(checked).toBeGreaterThan(3);
  });

  it('field-state no carga Signal Forms: usa el token FORM_FIELD, no la clase FormField', () => {
    const code = fs.readFileSync(path.join(ROOT, 'utils', 'field-state.ts'), 'utf8');
    const [, names] = /import\s*\{([^}]*)\}\s*from\s*'@angular\/forms\/signals'/.exec(code) ?? [];
    expect(names).toContain('FORM_FIELD');
    expect(names).not.toMatch(/(^|,)\s*FormField\b/);
  });

  it('las plantillas se pintan con utils/outlet: ni una salida por componente ni @angular/common', () => {
    // Hubo 14 salidas iguales (0.13.0-T4). NgTemplateOutlet suma 1,7 kB a una app que no lo usa.
    const own = /\.createEmbeddedView\(/;
    const read = (file: string) => fs.readFileSync(file, 'utf8');
    const sources = files.filter((file) => !file.endsWith('.spec.ts'));
    const names = (list: string[]) =>
      list.map((file) => path.relative(ROOT, file).replaceAll('\\', '/')).sort();
    expect(names(sources.filter((file) => own.test(read(file))))).toEqual([
      // Pinta también un componente, con sus entradas y el inyector del diálogo.
      'components/dialog/dialog.ts',
      'utils/outlet.ts',
      // MimiSheetOutlet: sin uso en Mimi, para las copias modificadas que la importan.
      'utils/sheet.ts',
    ]);
    const common = /from\s+['"]@angular\/common['"]/;
    expect(names(sources.filter((file) => common.test(read(file))))).toEqual([]);
  });

  it('el índice de utils no reexporta archivos que dependan de cdk, aria ni forms', () => {
    const index = fs.readFileSync(path.join(ROOT, 'utils', 'index.ts'), 'utf8');
    const heavy = /from\s+['"]@angular\/(cdk|aria|forms)(\/[^'"]*)?['"]/;
    const offenders = [...index.matchAll(/from\s+['"]\.\/([\w-]+)['"]/g)]
      .map(([, name]) => name)
      .filter((name) =>
        heavy.test(fs.readFileSync(path.join(ROOT, 'utils', `${name}.ts`), 'utf8')),
      );
    expect(offenders).toEqual([]);
    // Y los que sí dependen existen (si no, la regla no estaría probando nada).
    for (const name of ['field-state', 'overlay']) {
      expect(heavy.test(fs.readFileSync(path.join(ROOT, 'utils', `${name}.ts`), 'utf8'))).toBe(
        true,
      );
    }
  });

  it('Blocks (B.1): nadie importa un Block, y un Block solo importa componentes con el alias', () => {
    // Se arma por partes para que este archivo no se detecte a sí mismo.
    const blockImport = new RegExp(String.raw`from\s+['"]@/` + String.raw`blocks`);
    const blocksDir = path.join(ROOT, 'blocks');
    const offenders = files
      .filter((file) => blockImport.test(fs.readFileSync(file, 'utf8')))
      .map((file) => path.relative(ROOT, file));
    expect(offenders).toEqual([]);
    // Un Block importa sus componentes con @/components/ui/<x> (archivo concreto, regla 9) y sus
    // archivos entre sí con rutas relativas dentro de su carpeta (la otra prueba).
    const aliased = /from\s+['"](@\/[^'"]+)['"]/g;
    const wrong = files
      .filter((file) => file.startsWith(blocksDir))
      .flatMap((file) =>
        [...fs.readFileSync(file, 'utf8').matchAll(aliased)]
          .map(([, spec]) => spec)
          .filter((spec) => !spec.startsWith('@/components/ui/'))
          .map((spec) => `${path.relative(ROOT, file)}: ${spec}`),
      );
    expect(wrong).toEqual([]);
  });

  it('ningún Block pone <main> (va en el layout de la app)', () => {
    const blocksDir = path.join(ROOT, 'blocks');
    const templates = fs
      .readdirSync(blocksDir, { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .flatMap((entry) =>
        fs
          .readdirSync(path.join(blocksDir, entry.name), { withFileTypes: true })
          .filter((file) => file.name.endsWith('.html'))
          .map((file) => path.join(blocksDir, entry.name, file.name)),
      );
    expect(templates.length).toBeGreaterThanOrEqual(6);
    // Se arma por partes para que este archivo no se detecte a sí mismo.
    const main = new RegExp('<' + 'main[\\s>]');
    expect(templates.filter((file) => main.test(fs.readFileSync(file, 'utf8')))).toEqual([]);
  });

  it('nada privado de @angular/aria ni @angular/cdk (decisión 4.3)', () => {
    const offenders = files.flatMap((file) =>
      privateAngularImports(fs.readFileSync(file, 'utf8')).map(
        (found) => `${path.relative(ROOT, file)}: ${found}`,
      ),
    );
    expect(offenders).toEqual([]);
  });

  it('un miembro interno de aria solo se toca en option-list (spec, 1)', () => {
    // Leerlo (`popup._x`) o nombrarlo (`Pick<ComboboxPopup, '_x'>`).
    const member = /\._[a-z]\w*|'_(?!blank)[a-z]\w*'/;
    const users = files
      .filter((file) => !file.endsWith('.spec.ts'))
      .filter((file) => {
        const code = fs.readFileSync(file, 'utf8');
        return /from '@angular\//.test(code) && member.test(code);
      })
      .map((file) => path.relative(ROOT, file).replaceAll('\\', '/'));
    expect(users).toEqual(['components/option-list/option-list.ts']);
  });

  it('la regla detecta entry points y símbolos privados', () => {
    const from = (spec: string) => ` from '@angular/${spec}';`;
    expect(privateAngularImports(`import { X }${from('cdk/private')}`)).toEqual(['cdk/private']);
    expect(privateAngularImports(`import { X }${from('aria/private')}`)).toEqual(['aria/private']);
    expect(privateAngularImports(`import { _Loader }${from('cdk/overlay')}`)).toEqual([
      'cdk/overlay: _Loader',
    ]);
    expect(privateAngularImports(`import { a, ɵb as c }${from('aria/menu')}`)).toEqual([
      'aria/menu: ɵb',
    ]);
    expect(privateAngularImports(`export { _x }${from('cdk/a11y')}`)).toEqual(['cdk/a11y: _x']);
    expect(privateAngularImports(`import { X }${from('cdk/fesm2022/overlay.mjs')}`)).toEqual([
      'cdk/fesm2022/overlay.mjs',
    ]);
    expect(
      privateAngularImports(
        `import { CdkConnectedOverlay, type ConnectedPosition }${from('cdk/overlay')}`,
      ),
    ).toEqual([]);
  });
});

/**
 * Importaciones de @angular/aria y @angular/cdk que no son API pública: el entry point `private`
 * (o una ruta interna como `fesm2022/…`) y los símbolos que empiezan por `_` o `ɵ`.
 */
function privateAngularImports(code: string): string[] {
  const found: string[] = [];
  // Se arma por partes para que este archivo no se detecte a sí mismo.
  const statement = new RegExp(
    String.raw`(?:import|export)\s*(?:type\s+)?(?:\{([^}]*)\}|[\w$*\s]+)\s*from\s*['"]@angular/` +
      String.raw`((?:aria|cdk)(?:/[^'"]*)?)['"]`,
    'g',
  );
  for (const [, names, entry] of code.matchAll(statement)) {
    const sub = entry.split('/').slice(1);
    if (sub.includes('private') || sub.some((part) => /^fesm|\.m?js$/.test(part))) {
      found.push(entry);
      continue;
    }
    for (const name of (names ?? '').split(',')) {
      const imported = name
        .trim()
        .replace(/^type\s+/, '')
        .split(/\s+as\s+/)[0];
      if (/^[_ɵ]/.test(imported)) found.push(`${entry}: ${imported}`);
    }
  }
  return found;
}
