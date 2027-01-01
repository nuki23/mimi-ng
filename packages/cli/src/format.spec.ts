import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { type Options, format } from 'prettier';
import { describe, expect, it } from 'vitest';
import { UI_CORE_LIB } from './testing/harness';
import { eolOf, sameFormat, withEolOf } from './utils/format';

/**
 * Un cambio solo de formato no es un cambio del usuario (0.13.0-T3; F 1.5, F 7.2, N 6). Se prueba
 * con el Prettier de verdad sobre lo que copia la CLI: con lo que hace hay que acertar, y ante la
 * duda la respuesta es «modificado».
 */
const files = readdirSync(UI_CORE_LIB, { recursive: true, encoding: 'utf8' })
  .map((file) => file.replaceAll('\\', '/'))
  .filter((file) => /\.(ts|css|html)$/.test(file) && !file.endsWith('.spec.ts'));
const read = (file: string) => readFileSync(join(UI_CORE_LIB, file), 'utf8');

const PRETTIER: Record<string, Options> = {
  'comillas dobles y tabuladores': { printWidth: 100, useTabs: true },
  'sin punto y coma ni comas finales': { printWidth: 100, semi: false, trailingComma: 'none' },
  'paréntesis solo si hacen falta': { printWidth: 100, arrowParens: 'avoid' },
  'a 80 columnas (la opción por defecto)': {},
};

describe('el formato no cuenta como cambio', () => {
  it('con los saltos de línea de Windows, ningún archivo cambia', () => {
    for (const file of files) {
      const source = read(file);
      expect(sameFormat(file, source, source.replace(/\n/g, '\r\n')), file).toBe(true);
    }
  });

  // Una prueba por archivo: todos en una sola pasaban de los 20 s con la máquina ocupada.
  it.each(files)('con otro Prettier se reconoce %s', async (file) => {
    const source = read(file);
    for (const [name, options] of Object.entries(PRETTIER)) {
      const formatted = await format(source, {
        ...options,
        filepath: file,
        ...(file.endsWith('.html') && { parser: 'angular' }),
      });
      expect(sameFormat(file, source, formatted), name).toBe(true);
    }
  });
});

it('la coma final de un objeto de la plantilla es formato; la de una clase, no', () => {
  expect(
    sameFormat('a.html', '<p [x]="{ a: 1, b: 2 }"></p>', '<p [x]="{ a: 1, b: 2, }"></p>'),
  ).toBe(true);
  expect(sameFormat('a.html', '<p class="a-[f(1,)]"></p>', '<p class="a-[f(1)]"></p>')).toBe(false);
  expect(sameFormat('a.html', '<p class="a-[1,]"></p>', '<p class="a-[1]"></p>')).toBe(false);
  // En una expresión regular, la coma es del usuario.
  expect(sameFormat('a.html', '<i [p]="/[a-z,]/"></i>', '<i [p]="/[a-z]/"></i>')).toBe(false);
});

describe('un cambio del usuario sí cuenta', () => {
  const ts = "const a = f(1, 'x y'); // nota\n";
  it.each([
    ['otro valor', ts.replace('1', '2')],
    ['un espacio dentro de una cadena', ts.replace('x y', 'x  y')],
    ['otra palabra', ts.replace('const', 'let')],
    ['un comentario', ts.replace('nota', 'otra nota')],
    ['un comentario de menos', ts.replace(' // nota', '')],
    ['código de más', `${ts}export {};\n`],
    ['algo que no se entiende', ts.replace(')', '')],
  ])('%s', (_, changed) => expect(sameFormat('a.ts', ts, changed)).toBe(false));

  it('los paréntesis y las comas que cambian el resultado', () => {
    expect(sameFormat('a.ts', 'x = (a + b) * c;', 'x = a + b * c;')).toBe(false);
    expect(sameFormat('a.ts', 'x = [1, , 2];', 'x = [1, 2];')).toBe(false);
    expect(sameFormat('a.ts', 'x = [,];', 'x = [];')).toBe(false);
    expect(sameFormat('a.ts', 'return_\n(a)', 'return_;\n(a)')).toBe(false);
  });

  const component = (template: string) => `@Component({ template: \`${template}\` }) class A {}`;
  it.each([
    ['una clase', '<p class="a b">Hola</p>', '<p class="a c">Hola</p>'],
    ['un espacio que se ve', '<b>a</b> y <b>b</b>', '<b>a</b> y<b>b</b>'],
    ['un atributo', '<p title="a b">x</p>', '<p title="a  b">x</p>'],
    ['otra condición', '@if (a) { <p>x</p> }', '@if (b) { <p>x</p> }'],
    ['texto preformateado', '<pre>a\n b</pre>', '<pre>a\nb</pre>'],
    ['una cadena', "<p>{{ a ? 'x  y' : '' }}</p>", "<p>{{ a ? 'x y' : '' }}</p>"],
    ['un espacio de no separación', '<p>10 €</p>', '<p>10\u00a0€</p>'],
    ['uno al empezar', '<p>a</p>', '<p>\u00a0a</p>'],
    ['uno entre dos etiquetas', '<b>a</b><b>b</b>', '<b>a</b>\u00a0<b>b</b>'],
    ['uno en una clase', '<p class="a b">x</p>', '<p class="a\u00a0b">x</p>'],
    ['un paréntesis en una cadena', "<p>{{ '( a' }}</p>", "<p>{{ '(a' }}</p>"],
    ['una llave en una cadena', "<p>{{ x + ' {' }}</p>", "<p>{{ x + '{' }}</p>"],
    ['una cadena en un @if', "@if (a === ' (x') { b }", "@if (a === ' ( x') { b }"],
    ['una cadena en un atributo', '<p [a]="b(\' x\')"></p>', '<p [a]="b(\'x\')"></p>'],
    ['una cadena entre acentos graves', '<p>{{ \\`a  b\\` }}</p>', '<p>{{ \\`a b\\` }}</p>'],
    [
      'un espacio que el CSS muestra',
      '<p class="whitespace-pre"> a</p>',
      '<p class="whitespace-pre">a</p>',
    ],
    ['uno en un bloque en línea', 'x<p class="md:inline"> a</p>', 'x<p class="md:inline">a</p>'],
    ['un texto antes de un plural', 'a {n, plural, other {x}}', 'a{n, plural, other {x}}'],
    ['algo suelto en una etiqueta', '<p "a">x</p>', '<p "b">x</p>'],
  ])('en una plantilla: %s', (_, a, b) => {
    expect(sameFormat('a.html', a, b)).toBe(false);
    expect(sameFormat('a.ts', component(a), component(b))).toBe(false);
  });

  it('en el CSS: el selector, el valor o una cadena', () => {
    const same = (a: string, b: string) => sameFormat('a.css', a, b);
    expect(same('.a [x] { b: c }', '.a[x] { b: c }')).toBe(false);
    expect(same('.a { b: "x  y" }', '.a { b: "x y" }')).toBe(false);
    expect(same('.a { b: var(--y,) }', '.a { b: var(--y) }')).toBe(false);
    expect(same('.a { b: c d }', '.a { b: c\u00a0d }')).toBe(false);
    expect(same(".a { b: 'x' } /* it's */", '.a { b: "x" }\n/* it\'s */')).toBe(true);
  });

  it('un archivo de otro tipo, solo si es el mismo', () => {
    expect(sameFormat('a.json', '{ }', '{}')).toBe(false);
    expect(sameFormat('a.json', '{}\r\n', '{}\n')).toBe(true);
  });
});

describe('finales de línea', () => {
  it('se escribe con los del archivo que ya estaba', () => {
    expect(eolOf('a\r\nb\r\n')).toBe('\r\n');
    expect(eolOf('a\nb\n')).toBe('\n');
    expect(eolOf('a')).toBe('\n');
    expect(withEolOf('x\ny\n', 'a\r\nb\r\n')).toBe('x\r\ny\r\n');
    expect(withEolOf('x\r\ny\n', 'a\nb')).toBe('x\ny\n');
  });
});
