import type { SitePreset } from '../../../../core/site-preset.service';
import { edit } from './editor-controls';
import { type EditorTheme, type LoadedTheme, newTheme } from './editor-model';
import { EDITOR_TEXT } from './editor-text';
import { everything, loadThemes } from './editor.testing';
import { readObject } from './object-text';
import { cssCode, presetCode, readThemeCode, themeFonts } from './theme-code';

const IDS: readonly SitePreset[] = ['mimi', 'mono', 'simple', 'nube', 'tinta', 'pop'];
let themes: ReadonlyMap<SitePreset, LoadedTheme>;
beforeAll(async () => {
  themes = await loadThemes();
});
const get = (id: SitePreset) => themes.get(id)!;
const es = EDITOR_TEXT.es.code;
const sorted = ({ base, edits, own }: EditorTheme) => ({ base, edits, own: [...own].sort() });

describe('Editor de temas: copiar y pegar', () => {
  // Se pega sobre otro tema: lo copiado dice de cuál parte.
  const elsewhere = (id: SitePreset) => newTheme(id === 'pop' ? 'nube' : 'pop');

  it.each(IDS)(
    '%s: copiar y pegar da el mismo tema, en los dos formatos y los dos idiomas',
    (id) => {
      const theme = everything(id, themes);
      for (const { code } of [EDITOR_TEXT.es, EDITOR_TEXT.en]) {
        for (const write of [cssCode, presetCode]) {
          const text = write(theme, get(id), code);
          const back = readThemeCode(text, elsewhere(id), themes)!;
          expect(back.unknown, write.name).toEqual([]);
          expect(sorted(back.theme), write.name).toEqual(sorted(theme));
          // Y copiarlo otra vez da el mismo texto.
          expect(write(back.theme, get(id), code).split('\n').sort()).toEqual(
            text.split('\n').sort(),
          );
        }
      }
    },
  );

  it('dice qué agregar antes: el tema y sus letras', () => {
    const nube = edit.corner(newTheme('nube'), get('nube'), 'button', '3px');
    const css = cssCode(nube, get('nube'), es);
    expect(css).toContain('ng g mimi-theme nube');
    expect(css).toContain('@fontsource/poppins');
    expect(css).toContain('MIMI_THEME_NUBE');
    const mono = cssCode(
      edit.corner(newTheme('mono'), get('mono'), 'card', '3px'),
      get('mono'),
      es,
    );
    expect(mono).not.toContain('ng g');
    expect(mono).toContain('MIMI_THEME_MONO');
    expect(themeFonts(newTheme('pop'), get('pop'))).toEqual([
      '@fontsource/schibsted-grotesk',
      '@fontsource/unbounded',
      '@fontsource/jetbrains-mono',
    ]);
    expect(themeFonts(newTheme('mimi'), get('mimi'))).toEqual([]);
  });

  it('el preset lleva solo lo que cambia, encima del tema de partida', () => {
    const base = get('nube');
    let theme = edit.corner(newTheme('nube'), base, 'button', '3px');
    theme = edit.color(theme, base, '--mimi-card', 'dark', '#223344');
    const code = presetCode(theme, base, es);
    expect(code).toContain("import { MIMI_THEME_NUBE } from '@/components/ui/theme/nube';");
    expect(code).toContain('  ...MIMI_THEME_NUBE,\n');
    expect(code).toContain(
      "  darkColors: {\n    ...MIMI_THEME_NUBE.darkColors,\n    card: '#223344',\n",
    );
    expect(code).toContain("components?.button,\n      radius: '3px',\n    },\n");
    expect(code).not.toContain('  colors:');
  });
});

describe('Editor de temas: pegar lo de fuera', () => {
  const now = () => edit.corner(newTheme('mimi'), get('mimi'), 'button', '3px');

  it('las variables sueltas se suman a lo que hay', () => {
    const { theme, read, unknown } = readThemeCode('--mimi-ring: #aa5500;', now(), themes)!;
    expect(unknown).toEqual([]);
    expect(read).toBe(1);
    expect(theme.edits.light).toMatchObject({
      '--mimi-ring': '#aa5500',
      '--mimi-button-radius': '3px',
    });
    expect(theme.edits.dark['--mimi-ring']).toBe('#aa5500');
  });

  it('un preset escrito a mano, con comentarios y comillas de las tres clases', () => {
    const code = `
      import { provideMimiTheme } from '@/components/ui/theme';
      // Mi tema
      providers: [provideMimiTheme({
        radius: "10px", /* todo */
        colors: { primary: '#0e7490', 'ring': \`#aa5500\` },
        effects: { glow: false, press: 0.98, },
        fonts: { sans: "'Inter', sans-serif" },
      })]`;
    const { theme, unknown, read } = readThemeCode(code, now(), themes)!;
    expect(unknown).toEqual([]);
    expect(read).toBe(6);
    expect(theme.base).toBe('mimi');
    expect(theme.edits.light).toMatchObject({
      '--mimi-radius': '10px',
      '--mimi-primary': '#0e7490',
      '--mimi-ring': '#aa5500',
      '--mimi-glow-strength': '0',
      '--mimi-press-scale': '0.98',
      '--mimi-font-sans': "'Inter', sans-serif",
    });
    expect(theme.edits.light['--mimi-button-radius']).toBeUndefined();
  });

  it('dice qué no entendió, y usa lo demás', () => {
    const css = readThemeCode(
      ':root { --mimi-ring: #aa5500; --otra: 1px; color: red; --mimi-card: url(x); }\n.caja { --mimi-ring: #fff; }',
      newTheme('mimi'),
      themes,
    )!;
    expect(css.unknown).toEqual(['--otra: 1px', 'color: red', '--mimi-card: url(x)', '.caja']);
    expect(css.theme.edits.light).toEqual({ '--mimi-ring': '#aa5500' });

    const preset = readThemeCode(
      `export const X: MimiThemePreset = {
        ...OTRO,
        radius: '4px',
        colors: { primary: elegir('#fff'), ring: '#aa5500', nada: '#fff' },
        inventado: { a: 1 },
      };`,
      newTheme('mimi'),
      themes,
    )!;
    expect([...preset.unknown].sort()).toEqual(
      ['...OTRO', "primary: elegir('#fff')", 'colors.nada: #fff', 'inventado.a: 1'].sort(),
    );
    expect(preset.theme.edits.light).toMatchObject({
      '--mimi-radius': '4px',
      '--mimi-ring': '#aa5500',
    });
  });

  it('nada de lo pegado se ejecuta ni llega al tema', () => {
    const bad = globalThis as unknown as Record<string, unknown>;
    const attacks = [
      '{ radius: (globalThis.pwned = 1), colors: { primary: `${globalThis.pwned = 1}` } }',
      '{ get radius() { globalThis.pwned = 1; return "4px" } }',
      '{ [(globalThis.pwned = 1)]: "x" }',
      '{ __proto__: { pwned: 1 }, constructor: { prototype: { pwned: 1 } } }',
      "{ variables: { '--mimi-primary': 'red;} body { display: none' } }",
      "{ variables: { '--mimi-ring': '#fff}</style><script>globalThis.pwned=1</script>' } }",
      ':root { --mimi-ring: url(javascript:alert(1)); --mimi-card: #fff}</style><img src=x> }',
      '@import url(https://x.test/a.css); :root { --mimi-font-sans: url(x) }',
      '/* sin cerrar :root { --mimi-ring: #fff',
      '{'.repeat(5000),
      `{ radius: '${'x'.repeat(5000)}' }`,
    ];
    for (const text of attacks) {
      const pasted = readThemeCode(text, newTheme('mimi'), themes);
      const { edits } = pasted?.theme ?? newTheme('mimi');
      const values = [...Object.values(edits.light), ...Object.values(edits.dark)];
      expect(
        values.filter((value) => !/^#[\da-f]{3,8}$/i.test(value)),
        text,
      ).toEqual([]);
    }
    expect(bad['pwned']).toBeUndefined();
    expect(({} as Record<string, unknown>)['pwned']).toBeUndefined();
  });

  it('un texto hecho para colgar la página se lee en el acto', () => {
    const texts = [
      `{${'\n'.repeat(190_000)}`,
      `=${' '.repeat(190_000)}`,
      '/*'.repeat(95_000),
      `{ a: 1 }${'import\n'.repeat(27_000)}`,
    ];
    const time = (text: string) => {
      const start = performance.now();
      readThemeCode(text, newTheme('mimi'), themes);
      return performance.now() - start;
    };
    // La mejor de tres: una pausa de la máquina no es del texto (434 y 862 ms con todo ocupado).
    for (const text of texts)
      expect(Math.min(time(text), time(text), time(text)), text.slice(0, 12)).toBeLessThan(400);
  });

  it('un comentario que habla de Mimi no borra los cambios: las variables sueltas se suman', () => {
    const start = edit.color(newTheme('mimi'), get('mimi'), '--mimi-ring', 'light', '#aa5500');
    const text = '/* tokens de Mimi: mi app usa Mimi */ :root { --mimi-radius: 4px; }';
    const { theme } = readThemeCode(text, start, themes)!;
    expect(theme.edits.light).toMatchObject({ '--mimi-ring': '#aa5500', '--mimi-radius': '4px' });
  });

  it('un efecto sin número no entra: el código copiado nunca dice NaN', () => {
    const effects = ['glow-strength', 'glow-rest', 'press-scale', 'motion-scale'];
    const css = `:root { ${effects.map((name) => `--mimi-${name}: initial;`).join(' ')} }`;
    const { theme, unknown } = readThemeCode(css, newTheme('simple'), themes)!;
    expect(unknown).toHaveLength(effects.length);
    for (const write of [cssCode, presetCode]) {
      expect(write(theme, get('simple'), es)).not.toContain('NaN');
    }
  });

  it('sin nada que leer, no cambia nada', () => {
    for (const text of ['', '   ', '/* hola */', '{}']) {
      expect(readThemeCode(text, now(), themes), text).toBeNull();
    }
    expect(readObject('sin llaves')).toBeNull();
  });
});
