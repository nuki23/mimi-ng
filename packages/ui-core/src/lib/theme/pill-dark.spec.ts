import { MIMI_THEME_SIMPLE } from './simple';

/**
 * R.10: el indicador de Tabs (píldora) y el de Toggle Group, en oscuro, con el tema «Simple».
 *
 * Diagnóstico (Chrome sin ventana, 09/11/2026): con `card` como fondo (más oscuro que `muted`) y
 * `shadow-neutral` (una sombra de 4px de desplazamiento y 10px de desenfoque), la píldora se veía
 * hundida y su sombra salía por el borde del contenedor, que solo deja 3 a 4px de margen.
 *
 * El tema Mimi no tiene ese problema: su píldora es un violeta suave con el borde por dentro, el
 * mismo en claro y oscuro (`--mimi-selected-bg` y `--mimi-selected-shadow`).
 *
 * Las pruebas corren en Node: se lee el CSS con fs (ver imports.spec.ts).
 */
const pillNode = (
  globalThis as unknown as { process: { cwd(): string; getBuiltinModule(id: string): unknown } }
).process;
const pillFs = pillNode.getBuiltinModule('node:fs') as {
  readFileSync(p: string, e: 'utf8'): string;
};
const read = (path: string) =>
  pillFs.readFileSync(`${pillNode.cwd()}/packages/ui-core/src/lib/${path}`, 'utf8');

const DARK = MIMI_THEME_SIMPLE.darkVariables as Record<string, string>;

describe('indicador de píldora (R.10)', () => {
  it('«Simple» en oscuro: el fondo se mezcla con foreground sobre muted, más claro que el contenedor', () => {
    expect(DARK['--mimi-tabs-pill-active']).toMatch(
      /^color-mix\(in oklab, var\(--mimi-foreground\) \d+%, var\(--mimi-muted\)\)$/,
    );
    expect(DARK['--mimi-toggle-group-indicator']).toBe('var(--mimi-tabs-pill-active)');
  });

  it('«Simple» en oscuro: la sombra no sale del margen (desplazamiento + desenfoque ≤ 3px)', () => {
    for (const layer of DARK['--mimi-tabs-pill-shadow'].split(/,(?![^(]*\))/)) {
      if (layer.trim().startsWith('inset')) continue;
      const m = /^\s*-?\d+(?:px)?\s+(-?\d+)px\s+(-?\d+)px/.exec(layer)!;
      expect(Math.abs(Number(m[1])) + Number(m[2])).toBeLessThanOrEqual(3);
    }
    expect(DARK['--mimi-toggle-group-indicator-shadow']).toBe('var(--mimi-tabs-pill-shadow)');
  });

  it('Mimi: el borde de la píldora va por dentro y no lo pisa el tema en oscuro', () => {
    const css = read('theme/theme-base.css');
    expect(css).toContain('--mimi-selected-shadow: inset 0 0 0 1px var(--mimi-selected-border);');
    expect(css).not.toMatch(/--mimi-tabs-pill-(active|shadow):/);
    expect(css).not.toMatch(/--mimi-toggle-group-indicator(-shadow)?:/);
    const shadow = (token: string) =>
      `shadow-[shadow:var(${token},var(--mimi-selected-shadow,var(--mimi-shadow-neutral)))]`;
    expect(read('components/tabs/tabs.ts')).toContain(shadow('--mimi-tabs-pill-shadow'));
    expect(read('components/toggle-group/toggle-group.ts')).toContain(
      shadow('--mimi-toggle-group-indicator-shadow'),
    );
  });
});
