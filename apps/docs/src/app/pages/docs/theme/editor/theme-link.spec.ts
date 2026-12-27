import type { SitePreset } from '../../../../core/site-preset.service';
import { edit } from './editor-controls';
import {
  type LoadedTheme,
  changesCss,
  composePreset,
  newTheme,
  presetChanges,
} from './editor-model';
import { everything, loadThemes } from './editor.testing';
import { safeValue } from './safe-value';
import {
  EDITOR_STORAGE_KEY,
  packTheme,
  saveTheme,
  storedTheme,
  themeInHash,
  unpackTheme,
} from './theme-link';

const IDS: readonly SitePreset[] = ['mimi', 'mono', 'simple', 'nube', 'tinta', 'pop'];
let themes: ReadonlyMap<SitePreset, LoadedTheme>;
beforeAll(async () => {
  themes = await loadThemes();
});

/** Un texto de dirección con lo que se quiera, como lo haría un atacante. */
const forge = (data: unknown) =>
  btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(data))))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');

describe('Editor de temas: la dirección', () => {
  it.each(IDS)('%s: ida y vuelta, con todo tocado', (id) => {
    const theme = everything(id, themes);
    const text = packTheme(theme);
    expect(text).toMatch(/^[\w-]+$/);
    expect(text.length).toBeLessThan(10_000);
    expect(unpackTheme(text, themes)).toEqual(theme);
  });

  it('Mimi sin cambios no ensucia la dirección; otro tema sin cambios sí se comparte', () => {
    expect(packTheme(newTheme('mimi'))).toBe('');
    expect(unpackTheme(packTheme(newTheme('pop')), themes)).toEqual(newTheme('pop'));
  });

  it('lo que no es un tema se ignora', () => {
    const texts = [
      '',
      '%%%',
      'abc',
      btoa('hola'),
      forge(null),
      forge(7),
      forge([]),
      forge({ b: 'otro', l: {} }),
      forge({ b: '__proto__', l: {} }),
      forge({ l: { primary: '#fff' } }),
      'A'.repeat(60_001),
    ];
    for (const text of texts) expect(unpackTheme(text, themes), text.slice(0, 40)).toBeNull();
    for (const values of [null, 7, 'x', ['#fff'], { primary: null }, { primary: { a: 1 } }]) {
      expect(unpackTheme(forge({ b: 'mimi', l: values, d: values, o: values }), themes)).toEqual(
        newTheme('mimi'),
      );
    }
  });

  it('valores maliciosos: solo quedan variables conocidas con un valor de su tipo', () => {
    const bad = [
      'url(https://malo.test/x.png)',
      'URL(//malo.test)',
      'image-set("https://malo.test/x.png" 1x)',
      '#fff; } body { display: none',
      '#fff}</style><script>window.pwned = 1</script>',
      'red;--mimi-card:url(x)',
      'expression(alert(1))',
      'javascript:alert(1)',
      'var(--otra)',
      'var(--mimi-card, url(x))',
      'env(x)',
      'attr(data-x)',
      '\\75 rl(x)',
      '/**/url(x)',
      '#fff /*',
      '@import "x"',
      '#fff !important',
      '-moz-element(#x)',
      '1e999px',
      'calc(1px * url(x))',
      '\u0000#fff',
      '#fff\n}',
    ];
    const names = [
      'primary',
      'radius',
      'font-sans',
      'shadow-card',
      'brand-gradient',
      'press-scale',
    ];
    for (const value of bad) {
      const values = Object.fromEntries(names.map((name) => [name, value]));
      const theme = unpackTheme(forge({ b: 'mimi', l: values, d: values }), themes)!;
      expect(theme.edits, value).toEqual({ light: {}, dark: {} });
    }
    const unknown = {
      inventada: '#fff',
      __proto__: '#fff',
      'x;}body{color': 'red',
      'primary: red; --x': '#fff',
      ring: '#aa5500',
    };
    const theme = unpackTheme(
      forge({ b: 'mimi', l: unknown, d: {}, o: ['ring', 'radius', '__proto__', 5, 'x"><b>'] }),
      themes,
    )!;
    expect(theme.edits.light).toEqual({ '--mimi-ring': '#aa5500' });
    expect(theme.own).toEqual(['--mimi-ring']);

    const { preset } = themes.get('mimi')!;
    const css = changesCss(
      preset,
      composePreset(preset, presetChanges(theme.edits, themes.get('mimi')!)),
    );
    expect(css.match(/--[\w-]+/g)).toEqual(['--mimi-ring']);
  });

  it('un valor hecho para colgar la página se descarta en el acto', () => {
    const digits = '1'.repeat(80);
    const start = performance.now();
    expect(safeValue('--mimi-primary', `rgb(${`${digits} `.repeat(4)}x)`)).toBeNull();
    expect(performance.now() - start).toBeLessThan(200);
    for (const color of ['rgb(1 2 3)', 'oklch(0.5 .2 292 / 40%)', 'hsl(12.5deg, 40%, 50.%)']) {
      expect(safeValue('--mimi-primary', color), color).toBe(color);
    }
  });

  it('una lista de colores aparte con otra cosa dentro no se lleva lo demás', () => {
    const own = [{ toString: 1, valueOf: 1 }, null, 'ring'];
    const theme = unpackTheme(forge({ b: 'mimi', l: { ring: '#aa5500' }, d: {}, o: own }), themes)!;
    expect(theme.edits.light).toEqual({ '--mimi-ring': '#aa5500' });
    expect(theme.own).toEqual(['--mimi-ring']);
  });

  it('se guarda en el navegador y en la dirección, sin tocar otras anclas ni el historial', () => {
    const steps = window.history.length;
    const theme = edit.corner(newTheme('mimi'), themes.get('mimi')!, 'button', '3px');
    saveTheme(window, theme);
    expect(themeInHash(window.location.hash)).toBe(packTheme(theme));
    expect(storedTheme(window)).toBe(packTheme(theme));
    saveTheme(window, newTheme('mimi'));
    expect(window.location.hash).toBe('');
    expect(window.localStorage.getItem(EDITOR_STORAGE_KEY)).toBeNull();
    window.history.replaceState(null, '', '#otra');
    saveTheme(window, newTheme('mimi'));
    expect(window.location.hash).toBe('#otra');
    expect(window.history.length).toBe(steps);
    window.history.replaceState(null, '', window.location.pathname);
  });
});
