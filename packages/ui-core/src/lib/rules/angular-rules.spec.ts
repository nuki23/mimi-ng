/**
 * Las reglas de Angular de CLAUDE.md, leídas en el código con el compilador de TypeScript (0.13.0,
 * F 10.10): en ui-core, los Blocks y las apps del repo. No hay linter, y así no hace falta otra
 * dependencia. La regla 7 (el estado de Reactive Forms no es un signal) no se puede ver en el
 * texto: la cubre el contrato de los controles. La 9 (importaciones), imports.spec.ts.
 */
import type * as TS from 'typescript';

interface RulesFs {
  readdirSync(path: string, o: { withFileTypes: true }): { name: string; isDirectory(): boolean }[];
  readFileSync(path: string, encoding: 'utf8'): string;
}
const rulesNode = (
  globalThis as unknown as { process: { cwd(): string; getBuiltinModule(id: string): unknown } }
).process;
const rulesFs = rulesNode.getBuiltinModule('node:fs') as RulesFs;
const { createRequire } = rulesNode.getBuiltinModule('node:module') as {
  createRequire(from: string): (id: string) => unknown;
};
const ts = createRequire(`${rulesNode.cwd()}/package.json`)('typescript') as typeof TS;

const SIGNAL_INSTEAD = [
  'Input',
  'Output',
  'ViewChild',
  'ViewChildren',
  'ContentChild',
  'ContentChildren',
  'HostBinding',
  'HostListener',
];
const OLD_TEMPLATE = /\*ng(If|For|SwitchCase|SwitchDefault)\b|\[ngSwitch\]/;

/** El decorador de Angular de una clase o de un miembro: su nombre y su objeto. */
function decoratorsOf(node: TS.Node) {
  return (ts.canHaveDecorators(node) ? (ts.getDecorators(node) ?? []) : []).flatMap((one) => {
    if (!ts.isCallExpression(one.expression)) return [];
    const [options] = one.expression.arguments;
    return {
      name: one.expression.expression.getText(),
      options: options && ts.isObjectLiteralExpression(options) ? options : undefined,
    };
  });
}

const optionOf = (options: TS.ObjectLiteralExpression | undefined, name: string) =>
  options?.properties.find(
    (property): property is TS.PropertyAssignment =>
      ts.isPropertyAssignment(property) && property.name.getText() === name,
  )?.initializer;

/** Lo que un archivo incumple, con su línea. */
function broken(file: string, code: string): string[] {
  const source = ts.createSourceFile(file, code, ts.ScriptTarget.Latest, true);
  const found: string[] = [];
  const add = (node: TS.Node, what: string) => {
    const { line } = source.getLineAndCharacterOfPosition(node.getStart());
    found.push(`${file}:${line + 1}: ${what}`);
  };
  const visit = (node: TS.Node): void => {
    if (ts.isImportDeclaration(node) && /zone\.js/.test(node.moduleSpecifier.getText())) {
      add(node, 'depende de Zone.js (regla 1)');
    }
    if (ts.isIdentifier(node) && /^(ControlValueAccessor|NG_VALUE_ACCESSOR)$/.test(node.text)) {
      add(node, `${node.text}: los controles implementan FormValueControl (regla 10)`);
    }
    for (const { name } of ts.isClassElement(node) ? decoratorsOf(node) : []) {
      if (SIGNAL_INSTEAD.includes(name)) add(node, `@${name}: usa la función o «host» (regla 2)`);
    }
    if (ts.isClassDeclaration(node)) {
      for (const { name, options } of decoratorsOf(node)) {
        if (!['Component', 'Directive', 'Injectable', 'Pipe'].includes(name)) continue;
        if (
          name === 'Component' &&
          optionOf(options, 'changeDetection')?.getText() !== 'ChangeDetectionStrategy.OnPush'
        ) {
          add(node, 'falta ChangeDetectionStrategy.OnPush (regla 1)');
        }
        if (optionOf(options, 'standalone')) add(node, 'sobra «standalone» (regla 5)');
        const template = optionOf(options, 'template')?.getText() ?? '';
        if (OLD_TEMPLATE.test(template)) add(node, 'usa @if, @for y @switch (regla 3)');
        const injected = node.members.find(ts.isConstructorDeclaration)?.parameters.length;
        if (injected) add(node, 'usa inject(), no el constructor (regla 4)');
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  return found;
}

function filesIn(dir: string, extension: string): string[] {
  return rulesFs.readdirSync(`${rulesNode.cwd()}/${dir}`, { withFileTypes: true }).flatMap((e) => {
    const path = `${dir}/${e.name}`;
    if (e.isDirectory()) return filesIn(path, extension);
    return e.name.endsWith(extension) && !e.name.endsWith('.spec.ts') ? [path] : [];
  });
}
const SOURCES = ['packages/ui-core/src', 'apps/docs/src', 'apps/bench/src', 'apps/ssr/src'];
const readRepo = (file: string) => rulesFs.readFileSync(`${rulesNode.cwd()}/${file}`, 'utf8');

describe('las reglas de Angular de CLAUDE.md', () => {
  it('se cumplen en ui-core, los Blocks y las apps del repo', { timeout: 60_000 }, () => {
    const files = SOURCES.flatMap((dir) => filesIn(dir, '.ts'));
    expect(files.length).toBeGreaterThan(500);
    expect(files.flatMap((file) => broken(file, readRepo(file)))).toEqual([]);
    const templates = SOURCES.flatMap((dir) => filesIn(dir, '.html'));
    expect(templates.filter((file) => OLD_TEMPLATE.test(readRepo(file)))).toEqual([]);
  });

  it('cada regla se nota', () => {
    const bad = `import 'zone.js';
import { Component, HostListener, Input } from '@angular/core';
@Component({ selector: 'x-y', standalone: true, template: '<p *ngIf="a"></p>' })
class A implements ControlValueAccessor {
  @Input() a = 1;
  @HostListener('click') b() {}
  constructor(private readonly c: C) {}
}`;
    const rules = broken('a.ts', bad).map((text) => /regla (\d+)/.exec(text)![1]);
    expect(rules.sort()).toEqual(['1', '1', '10', '2', '2', '3', '4', '5']);
  });

  it('no confunde lo que está bien', () => {
    const good = `import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
@Component({
  selector: 'x-y',
  template: '@if (a()) { <p></p> }',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class A {
  readonly a = input(1);
  private readonly b = inject(B);
}
class Plain { constructor(readonly value: number) {} }`;
    expect(broken('a.ts', good)).toEqual([]);
  });
});
