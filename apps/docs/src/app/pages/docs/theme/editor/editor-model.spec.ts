import { mimiThemeToCss } from '@/components/ui/theme/provider';
import { readLib } from '../../../../code/component-tokens.testing';
import type { SitePreset } from '../../../../core/site-preset.service';
import { THEME_MODES, themeVars } from './css-text';
import { ratio, themeRgb } from './editor-color';
import {
  ACCENT_CONTROLS,
  COLOR_CONTROLS,
  CORNER_LEVELS,
  EASY_COLORS,
  EDITOR_FONTS,
  EDITOR_VARS,
  EFFECT_LEVELS,
  EFFECTS,
  SHADOW_SOURCES,
  type ShadowLevel,
  changeCount,
  current,
  edit,
  effectOn,
  forDark,
} from './editor-controls';
import {
  type EditorTheme,
  type LoadedTheme,
  changesCss,
  composePreset,
  editsFromCss,
  newTheme,
  presetChanges,
} from './editor-model';
import { libSource, loadThemes } from './editor.testing';
import { isKnownVar, safeValue } from './safe-value';

const IDS: readonly SitePreset[] = ['mimi', 'mono', 'simple', 'nube', 'tinta', 'pop'];
let themes: ReadonlyMap<SitePreset, LoadedTheme>;
beforeAll(async () => {
  themes = await loadThemes();
});
const get = (id: SitePreset) => themes.get(id)!;
const whole = (theme: EditorTheme, base: LoadedTheme) =>
  composePreset(base.preset, presetChanges(theme.edits, base));

/** Un tema con todo tocado, para las pruebas de ida y vuelta. */
function everything(id: SitePreset): EditorTheme {
  const base = get(id);
  const mimi = get('mimi');
  let theme = newTheme(id);
  theme = edit.primary(theme, base, { light: '#0e7490', dark: forDark('#0e7490') });
  theme = edit.corners(theme, base, 'round');
  theme = edit.corner(theme, base, 'button', '3px');
  theme = edit.space(theme, base, 'wide');
  theme = edit.text(theme, base, 'large');
  theme = edit.borders(theme, base, '2px');
  theme = edit.shadows(
    theme,
    base,
    get(id === 'pop' ? 'nube' : 'pop'),
    id === 'pop' ? 'color' : 'hard',
  );
  theme = edit.effects(theme, base, mimi, 'few');
  theme = edit.effect(theme, base, mimi, 'glow', true);
  theme = edit.textFont(theme, base, EDITOR_FONTS[1].stack);
  theme = edit.titleFont(theme, base, EDITOR_FONTS[3].stack);
  theme = edit.color(theme, base, '--mimi-card', 'light', '#fff7ed');
  theme = edit.color(theme, base, '--mimi-border', 'dark', '#445566');
  theme = edit.color(theme, base, '--mimi-destructive', 'light', '#aa0000');
  return theme;
}

describe('Editor de temas: el modelo', () => {
  it.each(IDS)(
    '%s: cada valor que se cambia es el que queda, y copiar y pegar da el mismo',
    (id) => {
      const base = get(id);
      const baseCss = readLib('theme/theme-base.css');
      const theme = everything(id);
      const preset = whole(theme, base);

      // El preset, entero, sobre la base.
      const typed = themeVars(baseCss, mimiThemeToCss(preset));
      // El CSS que se copia, encima del tema de partida.
      const css = changesCss(base.preset, preset, true);
      const copied = themeVars(baseCss, mimiThemeToCss(base.preset), css);
      for (const mode of THEME_MODES) {
        for (const [name, value] of base.vars[mode]) {
          const expected = theme.edits[mode][name] ?? value;
          // Los sólidos que siguen al color los pone el proveedor.
          if (/-solid(-foreground)?$/.test(name) && !(name in theme.edits[mode])) continue;
          expect(typed[mode].get(name), `preset ${mode} ${name}`).toBe(expected);
          expect(copied[mode].get(name), `css ${mode} ${name}`).toBe(expected);
        }
        for (const [name, value] of Object.entries(theme.edits[mode])) {
          expect(typed[mode].get(name), `${mode} ${name}`).toBe(value);
          expect(copied[mode].get(name), `${mode} ${name}`).toBe(value);
        }
      }

      const back = editsFromCss(css, base.vars);
      expect(back.unknown).toEqual([]);
      expect(back.edits).toEqual(theme.edits);
    },
  );

  it.each(IDS)('%s: sin cambios no hay nada que copiar', (id) => {
    const base = get(id);
    expect(changesCss(base.preset, whole(newTheme(id), base), true)).toBe('');
  });

  it('un cambio pequeño copia solo eso', () => {
    const base = get('nube');
    const theme = edit.corner(newTheme('nube'), base, 'button', '3px');
    expect(presetChanges(theme.edits, base)).toEqual({ components: { button: { radius: '3px' } } });
    expect(changesCss(base.preset, whole(theme, base), true)).toBe(
      ':root:root {\n  --mimi-button-radius: 3px;\n}\n',
    );
  });
});

describe('Editor de temas: los controles', () => {
  it('cada variable la lee algún componente o el tema, y se puede compartir', () => {
    const code = libSource();
    expect(code.length).toBeGreaterThan(100_000);
    const unread = EDITOR_VARS.filter(
      (name) => !new RegExp(`(?:var|--theme)\\(\\s*${name}\\b(?!-)|[-[(]${name}\\)`).test(code),
    );
    expect(unread).toEqual([]);
    expect(EDITOR_VARS.filter((name) => !isKnownVar(name))).toEqual([]);
  });

  it.each(IDS)('%s: lo que escribe cada control pasa la comprobación', (id) => {
    const base = get(id);
    let start = newTheme(id);
    // Los colores que arrastran a otros (la sombra del foco, el borde de los campos).
    for (const { name } of [...COLOR_CONTROLS, ...ACCENT_CONTROLS]) {
      for (const mode of THEME_MODES) start = edit.color(start, base, name, mode, '#807060');
    }
    const themesToShare = [
      start,
      ...CORNER_LEVELS.map((level) => edit.corners(newTheme(id), base, level)),
      ...(Object.keys(SHADOW_SOURCES) as ShadowLevel[]).map((level) =>
        edit.shadows(newTheme(id), base, get(SHADOW_SOURCES[level]), level),
      ),
    ];
    const refused = themesToShare.flatMap(({ edits }) =>
      THEME_MODES.flatMap((mode) =>
        Object.entries(edits[mode]).filter(([name, value]) => safeValue(name, value) !== value),
      ),
    );
    expect(refused).toEqual([]);
  });

  it.each(IDS)('%s: abre en lo que es, y cada opción queda marcada al elegirla', (id) => {
    const base = get(id);
    const mimi = get('mimi');
    const start = newTheme(id);
    expect(current.space(start, base)).toBe('normal');
    expect(current.text(start, base)).toBe('normal');
    expect(current.effects(start, base)).toBe(
      // Simple, Nube y Pop tienen unos sí y otros no, sin ser «Pocos»: ninguno va marcado.
      { mimi: 'all', mono: 'all', simple: null, nube: null, tinta: 'none', pop: null }[id],
    );
    for (const level of CORNER_LEVELS) {
      expect(current.corners(edit.corners(start, base, level), base)).toBe(level);
    }
    for (const level of EFFECT_LEVELS) {
      expect(current.effects(edit.effects(start, base, mimi, level), base)).toBe(level);
    }
    for (const level of Object.keys(SHADOW_SOURCES) as ShadowLevel[]) {
      const next = edit.shadows(start, base, get(SHADOW_SOURCES[level]), level);
      expect(current.shadows(next, base, themes)).toBe(level);
    }
    for (const effect of EFFECTS) {
      for (const on of [true, false]) {
        expect(effectOn(edit.effect(start, base, mimi, effect, on), base.vars, effect)).toBe(on);
      }
    }
  });

  it.each(IDS)('%s: volver al valor del tema deja el tema como estaba', (id) => {
    const base = get(id);
    let theme = newTheme(id);
    theme = edit.primary(theme, base, { light: '#c2410c', dark: '#ffa07a' });
    theme = edit.color(theme, base, '--mimi-card', 'dark', '#223344');
    theme = edit.corners(theme, base, 'soft');
    expect(changeCount(theme)).toBe(3);
    theme = edit.primary(theme, base, { light: null, dark: null });
    theme = edit.color(theme, base, '--mimi-card', 'dark', null);
    theme = edit.corners(theme, base, null);
    expect(theme).toEqual(newTheme(id));
    expect(changeCount(theme)).toBe(0);
  });

  it('un color cambiado a mano no lo mueve después el principal', () => {
    const base = get('mimi');
    let theme = edit.color(newTheme('mimi'), base, '--mimi-ring', 'light', '#aa5500');
    theme = edit.primary(theme, base, { light: '#0e7490' });
    expect(theme.edits.light['--mimi-ring']).toBe('#aa5500');
    expect(theme.edits.light['--mimi-primary']).toBe('#0e7490');
  });

  it.each(IDS)('%s: con las siete muestras, el texto y el foco se siguen leyendo', (id) => {
    const base = get(id);
    for (const { hex } of EASY_COLORS) {
      const theme = edit.primary(newTheme(id), base, { light: hex, dark: forDark(hex) });
      const vars = themeVars(readLib('theme/theme-base.css'), mimiThemeToCss(whole(theme, base)));
      for (const mode of THEME_MODES) {
        const at = (name: string) => themeRgb(vars, mode, name)!;
        const label = `${id} ${mode} ${hex}`;
        expect(ratio(at('--mimi-primary-foreground'), at('--mimi-primary')), label).toBeGreaterThan(
          4.5,
        );
        for (const back of ['--mimi-background', '--mimi-card']) {
          expect(ratio(at('--mimi-brand-text'), at(back)), label).toBeGreaterThan(4.5);
          expect(ratio(at('--mimi-ring'), at(back)), label).toBeGreaterThan(3);
        }
      }
    }
  });
});

describe('Editor de temas: lo que viene de fuera', () => {
  it.each([
    ['--mimi-primary', 'red;background:url(https://x.test)'],
    ['--mimi-primary', 'url(https://x.test/a.png)'],
    ['--mimi-primary', 'var(--mimi-primary, url(x))'],
    ['--mimi-primary', 'var(--otra)'],
    ['--mimi-primary', '#fff}</style><script>alert(1)</script>'],
    ['--mimi-primary', 'expression(alert(1))'],
    ['--mimi-primary', 'image-set("x" 1x)'],
    ['--mimi-primary', 'color-mix(in srgb, url(x) 10%, red)'],
    ['--mimi-primary', '\\75rl(x)'],
    ['--mimi-font-sans', "'x'; @import 'y'"],
    ['--mimi-font-sans', "url('x')"],
    ['--mimi-radius', 'calc(1px * infinity)'],
    ['--mimi-radius', '99999px'],
    ['--mimi-radius', '1vw'],
    ['--mimi-brand-gradient', 'linear-gradient(90deg, url(x), #fff)'],
    ['--mimi-shadow-card', '0 0 0 9px url(x)'],
    ['--mimi-shadow-card', '/* */ none'],
    ['--mimi-control-height', '{}'],
    ['--otra', '#ffffff'],
    ['background', '#ffffff'],
    ['__proto__', '#ffffff'],
  ])('ignora %s: %s', (name, value) => {
    expect(safeValue(name, value)).toBeNull();
  });

  it('ignora lo que no es texto ni número, y lo demasiado largo', () => {
    for (const value of [null, undefined, {}, [], true, () => '#fff']) {
      expect(safeValue('--mimi-primary', value)).toBeNull();
    }
    expect(safeValue('--mimi-shadow-card', Array(200).fill('0 0 #fff').join(','))).toBeNull();
  });
});
