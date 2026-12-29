/**
 * La escala de tamaños vive UNA vez en el tema (R.1, R.8): variables por `[data-size]`.
 * Las pruebas corren en Node: se lee el CSS con fs (ver imports.spec.ts).
 */
const scaleNode = (
  globalThis as unknown as { process: { cwd(): string; getBuiltinModule(id: string): unknown } }
).process;
const scaleFs = scaleNode.getBuiltinModule('node:fs') as {
  readFileSync(p: string, e: 'utf8'): string;
};
const SCALE_CSS = scaleFs.readFileSync(
  `${scaleNode.cwd()}/packages/ui-core/src/lib/theme/theme-base.css`,
  'utf8',
);

/** El cuerpo de un bloque de la escala (`:root, [data-size='md']`, `[data-size='sm']`…). */
function scaleBlock(selector: string): string {
  const start = SCALE_CSS.indexOf(`\n${selector} {`);
  expect(start, selector).toBeGreaterThan(-1);
  return SCALE_CSS.slice(start, SCALE_CSS.indexOf('\n}', start));
}
const scaleVar = (block: string, name: string) =>
  new RegExp(`--mimi-${name}:\\s*([^;]+);`).exec(block)?.[1].trim();

describe('escala de tamaños en el tema ([data-size])', () => {
  const sm = scaleBlock("[data-size='sm']");
  const md = scaleBlock(":root,\n[data-size='md']");
  const lg = scaleBlock("[data-size='lg']");

  it('cada tamaño define alto, relleno, texto, ícono y hueco; md es el de :root', () => {
    for (const block of [sm, md, lg]) {
      for (const name of ['size-height', 'size-px', 'size-text', 'size-icon', 'size-gap']) {
        expect(scaleVar(block, name), name).toBeTruthy();
      }
    }
    expect(scaleVar(sm, 'size-height')).toContain('--mimi-control-height-sm');
    expect(scaleVar(md, 'size-height')).toContain('--mimi-control-height');
    expect(scaleVar(lg, 'size-height')).toContain('--mimi-control-height-lg');
    // En rem (22/11/2026): 13 / 14 / 15 px con el tamaño de letra normal, y crecen con el suyo.
    expect([sm, md, lg].map((b) => scaleVar(b, 'size-text'))).toEqual([
      '0.8125rem',
      '0.875rem',
      '0.9375rem',
    ]);
    expect([sm, md, lg].map((b) => scaleVar(b, 'size-px'))).toEqual(['0.75rem', '1rem', '1.5rem']);
  });

  it('Switch y Checkbox: 18 / 22 / 26 px de alto; los respaldos son los de la 0.9.8', () => {
    expect([sm, md, lg].map((b) => scaleVar(b, 'switch-w'))).toEqual([
      'var(--mimi-choice-switch-width-sm, 2rem)',
      'var(--mimi-switch-width, var(--mimi-choice-switch-width, 2.25rem))',
      'var(--mimi-choice-switch-width-lg, 2.75rem)',
    ]);
    expect([sm, md, lg].map((b) => scaleVar(b, 'switch-h'))).toEqual([
      'var(--mimi-choice-size-sm, 1.125rem)',
      'var(--mimi-switch-height, var(--mimi-choice-size, 1.25rem))',
      'var(--mimi-choice-size-lg, 1.5rem)',
    ]);
    expect([sm, md, lg].map((b) => scaleVar(b, 'checkbox-s'))).toEqual([
      'var(--mimi-choice-size-sm, 0.875rem)',
      'var(--mimi-checkbox-size, var(--mimi-choice-size, 1rem))',
      'var(--mimi-choice-size-lg, 1.25rem)',
    ]);
    const root = scaleBlock(':root');
    expect(['-sm', '', '-lg'].map((s) => scaleVar(root, `choice-size${s}`))).toEqual([
      '1.125rem',
      '1.375rem',
      '1.625rem',
    ]);
  });

  it('Toast: alto mínimo, relleno, texto, ícono y ancho por tamaño; md es el de siempre', () => {
    const at = (name: string) => [sm, md, lg].map((b) => scaleVar(b, name));
    expect(at('toast-min-h')).toEqual(['48px', '68px', '84px']);
    expect(at('toast-py')).toEqual(['0.5rem', '0.75rem', '1rem']);
    expect(at('toast-pl')).toEqual(['0.75rem', '0.875rem', '1.125rem']);
    expect(at('toast-title')).toEqual(['0.8125rem', '0.875rem', '0.9375rem']);
    expect(at('toast-desc')).toEqual(['0.75rem', '0.78125rem', '0.875rem']);
    expect(at('toast-icon')).toEqual(['16px', '18px', '20px']);
    expect(at('toast-circle')).toEqual(['28px', '34px', '40px']);
    expect(at('toast-w')).toEqual(['288px', 'var(--mimi-toast-width, 340px)', '400px']);
  });

  it('Tabs, Toggle Group y Badge: alto, relleno y texto por tamaño; md es el de siempre', () => {
    const at = (name: string) => [sm, md, lg].map((b) => scaleVar(b, name));
    // Con el tema Mimi, el alto de un campo (34 / 44 / 50); el respaldo es el de «Simple». En rem
    // desde la 0.13.0, para que crezcan con la letra del navegador (36 / 44 / 52 y 30 / 34 / 40 px).
    expect(at('tabs-h-u')).toEqual([
      'var(--mimi-group-line-h, 2.25rem)',
      'var(--mimi-tabs-height, var(--mimi-group-line-h, 2.75rem))',
      'var(--mimi-group-line-h, 3.25rem)',
    ]);
    expect(at('tabs-h-p')).toEqual([
      'var(--mimi-group-piece-h, 1.875rem)',
      'var(--mimi-group-piece-h, 2.125rem)',
      'var(--mimi-group-piece-h, 2.5rem)',
    ]);
    expect(at('tabs-text-p')).toEqual(['0.78125rem', '0.84375rem', '0.9375rem']);
    expect(at('toggle-group-h').map((v) => v?.replace(/\s+/g, ' '))).toEqual([
      'var(--mimi-group-piece-h, 1.75rem)',
      'var( --mimi-toggle-group-item-height, var(--mimi-group-item-height, var(--mimi-group-piece-h, 2rem)) )',
      'var(--mimi-group-piece-h, 2.5rem)',
    ]);
    expect(at('toggle-group-px')).toEqual([
      '10px',
      'var(--mimi-toggle-group-item-px, 12px)',
      '16px',
    ]);
    expect(at('badge-h')).toEqual(['1.125rem', 'var(--mimi-badge-height, 1.375rem)', '1.625rem']);
    expect(at('badge-px-s')).toEqual(['0.5rem', 'var(--mimi-badge-px, 0.625rem)', '0.75rem']);
  });

  it('los tokens por tamaño de siempre (button, input y avatar) se resuelven en su bloque, sin filtrarse', () => {
    expect(scaleVar(sm, 'button-h')).toBe('var(--mimi-button-height-sm, var(--mimi-size-height))');
    expect(scaleVar(md, 'button-h')).toBe('var(--mimi-button-height, var(--mimi-size-height))');
    expect(scaleVar(lg, 'button-h')).toBe('var(--mimi-button-height-lg, var(--mimi-size-height))');
    expect(scaleVar(sm, 'input-h')).toContain('--mimi-input-height-sm');
    expect(scaleVar(lg, 'avatar-s')).toContain('--mimi-avatar-size-lg');
    // Un md dentro de un sm no hereda el alto del sm: md vuelve a declarar cada variable.
    for (const name of ['button-h', 'input-h', 'avatar-s', 'size-height']) {
      expect(scaleVar(md, name), name).toBeTruthy();
    }
  });
});
