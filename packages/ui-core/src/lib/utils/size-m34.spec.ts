/**
 * M.34 (09/12/2026): coherencia del tamaño `sm`. En `sm`, la letra de Textarea y de los campos con
 * disparador baja como la de Input (`--mimi-size-text`), y la de Badge y Toggle Group, un paso.
 * En `md` y `lg` no cambia nada: la variable vale `initial` y cada componente usa su respaldo, que
 * es el valor de siempre. Las pruebas corren en Node: se leen el CSS y las fuentes con fs.
 */
export {}; // módulo, no script global (sin esto, `CSS` choca con el de lib.dom)

const m34Node = (
  globalThis as unknown as { process: { cwd(): string; getBuiltinModule(id: string): unknown } }
).process;
const m34Fs = m34Node.getBuiltinModule('node:fs') as {
  readFileSync(p: string, e: 'utf8'): string;
};
const LIB = `${m34Node.cwd()}/packages/ui-core/src/lib`;
const CSS = m34Fs.readFileSync(`${LIB}/theme/theme-base.css`, 'utf8');
const source = (path: string) => m34Fs.readFileSync(`${LIB}/components/${path}`, 'utf8');

function block(selector: string): string {
  const start = CSS.indexOf(`\n${selector} {`);
  expect(start, selector).toBeGreaterThan(-1);
  return CSS.slice(start, CSS.indexOf('\n}', start));
}
/** [sm, md, lg] */
const at = (name: string) =>
  ["[data-size='sm']", ":root,\n[data-size='md']", "[data-size='lg']"].map((selector) =>
    new RegExp(`--mimi-${name}:\\s*([^;]+);`).exec(block(selector))?.[1].trim(),
  );

const FIELD = 'text-[length:var(--mimi-field-text,0.875rem)]';

describe('M.34: el tamaño sm, coherente', () => {
  it('la escala: los campos siguen la letra de los controles; Badge y Toggle Group, solo en sm', () => {
    // Desde la 0.10.0 (13,5 / 14,5 / 16 px). En «Simple», las tres --mimi-control-text* valen
    // initial: sm baja a la de la escala y md y lg vuelven al respaldo de siempre.
    // Con el dedo, 16 px como mínimo (0.13.0): --mimi-touch-text solo existe con puntero grueso.
    const touch = 'var(--mimi-touch-text, 0rem)';
    const flat = (name: string) => at(name).map((v) => v?.replace(/\s+/g, ' '));
    expect(flat('field-text')).toEqual([
      'var(--mimi-input-text)',
      `max(${touch}, var(--mimi-control-text, 0.875rem))`,
      `max(${touch}, var(--mimi-control-text-lg, 0.875rem))`,
    ]);
    expect(flat('input-text')[0]).toBe(
      `max( ${touch}, var(--mimi-control-text-sm, var(--mimi-size-text)) )`,
    );
    for (const name of ['input-text', 'command-text'])
      for (const value of flat(name)) expect(value).toContain(touch);
    expect(CSS).toMatch(
      /@media \(pointer: coarse\) \{\s*:root \{[^}]*--mimi-touch-text: max\(1rem, 16px\);/,
    );
    // Badge 12 → 11 px y Toggle Group 13,5 → 12,5 px (como la píldora de Tabs en sm).
    expect(at('badge-text')).toEqual(['0.6875rem', 'initial', 'initial']);
    expect(at('toggle-group-text')).toEqual(['0.78125rem', 'initial', 'initial']);
  });

  // El token del tema va primero (revisor, 10/12/2026): un tema que fija --mimi-input-font-size,
  // --mimi-badge-font-size o --mimi-toggle-group-font-size lo ve también en sm, como en la 0.9.2;
  // la escala solo baja el valor por defecto. Lo comprueba en el navegador
  // apps/docs/e2e/size-user-tokens.spec.ts.
  it('Textarea: --mimi-input-font-size del tema, y si no, la letra de la escala', () => {
    const variants = source('textarea/textarea.variants.ts');
    expect(variants).toContain(
      'text-[length:max(var(--mimi-touch-text,0rem),var(--mimi-input-font-size,var(--mimi-field-text,0.875rem)))]',
    );
  });

  it.each([
    ['select/select.ts', 1],
    ['combobox/combobox.ts', 2],
    ['number-input/number-input.ts', 1],
    ['input-mask/input-mask.ts', 1],
    ['tags-input/tags-input.ts', 1],
    ['date-picker/date-picker.ts', 1], // también el de Date Range (MIMI_DATE_TRIGGER_CLASSES)
    ['color-picker/color-picker.ts', 1],
  ])('%s: el campo lee --mimi-field-text (respaldo 0.875rem, el text-sm de antes)', (path, n) => {
    expect(source(path).split(FIELD).length - 1).toBe(n);
    // text-sm también fijaba el alto de línea (20 px); sin él, se heredaría (revisor, H3).
    expect(source(path).split(`${FIELD} leading-5`).length - 1).toBe(n);
  });

  it('Badge y Toggle Group: su token del tema, y si no, la letra de la escala', () => {
    expect(source('badge/badge.variants.ts')).toContain(
      'text-[length:var(--mimi-badge-font-size,var(--mimi-badge-text,0.75rem))]',
    );
    expect(source('toggle-group/toggle-group.ts')).toContain(
      'text-[length:var(--mimi-toggle-group-font-size,var(--mimi-toggle-group-text,0.84375rem))]',
    );
  });
});
