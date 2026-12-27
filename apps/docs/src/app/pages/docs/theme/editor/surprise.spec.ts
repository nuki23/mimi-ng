import type { SitePreset } from '../../../../core/site-preset.service';
import type { ContrastCheck } from './contrast';
import { THEME_MODES } from './css-text';
import { WHITE, ratio, toRgb } from './editor-color';
import { cornerPx, current, edit } from './editor-controls';
import { type LoadedTheme, effectiveValue, newTheme } from './editor-model';
import { loadThemes } from './editor.testing';
import { safeValue } from './safe-value';
import { surprise } from './surprise';

const IDS: readonly SitePreset[] = ['mimi', 'mono', 'simple', 'nube', 'tinta', 'pop'];
let themes: ReadonlyMap<SitePreset, LoadedTheme>;
beforeAll(async () => {
  themes = await loadThemes();
});
const get = (id: SitePreset) => themes.get(id)!;

/** Al azar, pero siempre igual. */
function seeded(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state * 1103515245 + 12345) % 2147483648;
    return state / 2147483648;
  };
}
const check = (ok: boolean): ContrastCheck[] => [{ id: 'x', mode: 'dark', ratio: 4, min: 4.5, ok }];

describe('Editor de temas: «Sorpréndeme»', () => {
  it.each(IDS)('%s: el texto del botón se lee, y todo se puede compartir', (id) => {
    for (let seed = 1; seed < 40; seed++) {
      const theme = surprise(get(id), themes, () => null, seeded(seed));
      const { base, edits } = theme;
      expect(base).toBe(id);
      for (const mode of THEME_MODES) {
        const at = (name: string) => toRgb(effectiveValue(theme, get(id).vars, mode, name)!)!;
        expect(
          ratio(at('--mimi-primary-foreground'), at('--mimi-primary')),
          `${id} ${mode} ${seed}`,
        ).toBeGreaterThan(4.5);
        for (const [name, value] of Object.entries(edits[mode])) {
          expect(safeValue(name, value), name).toBe(value);
        }
      }
      expect(ratio(WHITE, toRgb(edits.light['--mimi-primary'])!)).toBeGreaterThan(4.5);
    }
  });

  it('prueba otra vez cuando la medida no pasa, y si nunca pasa vuelve al tema de partida', () => {
    let tries = 0;
    const second = surprise(get('nube'), themes, () => check(++tries === 3), seeded(7));
    expect(tries).toBe(3);
    expect(second).not.toEqual(newTheme('nube'));
    expect(surprise(get('nube'), themes, () => check(false), seeded(7))).toEqual(newTheme('nube'));
  });
});

describe('Editor de temas: las esquinas escritas a mano', () => {
  it('dice cuánto miden las de cada tema', () => {
    const at = (id: SitePreset) =>
      (['button', 'field', 'card', 'badge'] as const).map((part) =>
        cornerPx(newTheme(id), get(id), part),
      );
    expect(at('mimi')).toEqual([22, 22, 26, 999]);
    expect(at('simple').slice(0, 3)).toEqual([12, 12, 16]);
    expect(at('nube').slice(0, 2)).toEqual([14, 14]);
    expect(at('tinta')).toEqual([0, 0, 0, 0]);
    expect(at('pop')).toEqual([4, 4, 6, 4]);
  });

  it('van a las cuatro partes, con su tope, y vaciarlas vuelve al tema', () => {
    const base = get('mimi');
    const theme = edit.allCorners(newTheme('mimi'), base, '60px');
    expect(theme.edits.light).toMatchObject({
      '--mimi-button-radius': '60px',
      '--mimi-input-radius': '28px',
      '--mimi-radius-card': '48px',
      '--mimi-badge-radius': '60px',
      '--mimi-radius': '16px',
    });
    expect(current.corners(theme, base)).toBeNull();
    expect(current.allCorners(theme, base)).toBe('60px');
    expect(current.allCorners(edit.corner(theme, base, 'card', '4px'), base)).toBeNull();
    expect(edit.allCorners(theme, base, null)).toEqual(newTheme('mimi'));
  });
});
