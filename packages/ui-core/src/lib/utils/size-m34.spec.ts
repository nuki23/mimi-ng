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
  it('la escala: solo sm baja la letra; md y lg valen initial (el respaldo de siempre)', () => {
    expect(at('field-text')).toEqual(['var(--mimi-size-text)', 'initial', 'initial']);
    // Badge 12 → 11 px y Toggle Group 13,5 → 12,5 px (como la píldora de Tabs en sm).
    expect(at('badge-text')).toEqual(['0.6875rem', 'initial', 'initial']);
    expect(at('toggle-group-text')).toEqual(['0.78125rem', 'initial', 'initial']);
  });

  it('Textarea: la letra de la escala, con el respaldo de siempre (--mimi-input-font-size)', () => {
    const variants = source('textarea/textarea.variants.ts');
    expect(variants).toContain(
      'text-[length:var(--mimi-field-text,var(--mimi-input-font-size,0.875rem))]',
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
  });

  it('Badge y Toggle Group: la letra de la escala, con su token de siempre de respaldo', () => {
    expect(source('badge/badge.variants.ts')).toContain(
      'text-[length:var(--mimi-badge-text,var(--mimi-badge-font-size,0.75rem))]',
    );
    expect(source('toggle-group/toggle-group.ts')).toContain(
      'text-[length:var(--mimi-toggle-group-text,var(--mimi-toggle-group-font-size,0.84375rem))]',
    );
  });
});
