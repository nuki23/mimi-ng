import { CSP_NONCE, DOCUMENT } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  MIMI_THEME,
  MIMI_THEME_STYLE_ID,
  applyMimiTheme,
  mimiThemeToCss,
  provideMimiTheme,
} from './provider';
import { MIMI_THEME_MONO, MIMI_THEME_NEUTRAL } from './neutral';
import { MIMI_THEME_POP } from './pop';
import { MIMI_THEME_SIMPLE } from './simple';
import type { MimiCardTokens, MimiThemePreset } from './types';

// Política de rupturas (16/11/2026): los tokens de relleno por pieza de Card (sin efecto desde la
// R.19) se quitaron en la 0.7.0, sin obsoleto de transición. Si vuelven, esto no compila.
// @ts-expect-error `paddingHeader` se quitó en la 0.7.0.
export const OLD_CARD_TOKENS: MimiCardTokens = { paddingHeader: '1rem' };

/** Lo que se añade cuando un preset cambia el color de un tono y no el de su botón sólido. */
const FOLLOW = (tone: string) =>
  `  --mimi-${tone}-solid: var(--mimi-${tone});\n` +
  `  --mimi-${tone}-solid-foreground: var(--mimi-${tone}-foreground);\n`;

const themeNode = (
  globalThis as unknown as { process: { cwd(): string; getBuiltinModule(id: string): unknown } }
).process;
const themeBaseCss = (
  themeNode.getBuiltinModule('node:fs') as { readFileSync(p: string, e: 'utf8'): string }
).readFileSync(`${themeNode.cwd()}/packages/ui-core/src/lib/theme/theme-base.css`, 'utf8');

describe('mimiThemeToCss', () => {
  it('devuelve cadena vacía con un preset vacío', () => {
    expect(mimiThemeToCss({})).toBe('');
    expect(mimiThemeToCss({ name: 'Solo nombre', colors: {}, components: { button: {} } })).toBe(
      '',
    );
  });

  it('pone los colores claros en :root:not(.dark)', () => {
    expect(
      mimiThemeToCss({ colors: { primary: 'oklch(0.5 0.2 290)', primaryForeground: 'white' } }),
    ).toBe(
      ':root:not(.dark) {\n' +
        '  --mimi-primary: oklch(0.5 0.2 290);\n' +
        '  --mimi-primary-foreground: white;\n' +
        FOLLOW('primary') +
        '}\n',
    );
  });

  it('un preset que cambia el color de un tono cambia también su botón sólido (0.10.0)', () => {
    const css = mimiThemeToCss({ darkColors: { warning: 'gold' } });
    expect(css).toBe(`.dark {\n  --mimi-warning: gold;\n${FOLLOW('warning')}}\n`);
    // Con su propio color de botón, manda ese.
    expect(mimiThemeToCss({ colors: { warning: 'gold', warningSolid: 'brown' } })).toBe(
      ':root:not(.dark) {\n  --mimi-warning: gold;\n  --mimi-warning-solid: brown;\n}\n',
    );
  });

  it('variables sueltas: a :root y a .dark, y las propiedades del preset les ganan', () => {
    const css = mimiThemeToCss({
      variables: { '--mimi-rim': 'initial', '--mimi-radius': '1px' },
      darkVariables: { '--mimi-rim': 'red' },
      radius: '2px',
    });
    expect(css).toBe(
      ':root {\n  --mimi-rim: initial;\n  --mimi-radius: 1px;\n  --mimi-radius: 2px;\n}\n' +
        '.dark {\n  --mimi-rim: red;\n}\n',
    );
  });

  it('effects: luz, píldora, hundido y movimiento, apagados o con su valor', () => {
    const REDUCED = '@media (prefers-reduced-motion: reduce) {\n  :root {\n';
    expect(
      mimiThemeToCss({
        effects: { glow: false, highlightSlide: false, press: false, motion: false },
      }),
    ).toBe(
      ':root {\n  --mimi-glow-strength: 0;\n  --mimi-highlight-motion: 0s;\n' +
        '  --mimi-press-scale: 1;\n  --mimi-motion-scale: 0;\n}\n' +
        `${REDUCED}    --mimi-press-scale: 1;\n    --mimi-press-scale-sm: 1;\n    --mimi-lift: 0;\n` +
        '    --mimi-highlight-motion: 0s;\n    --mimi-motion-scale: 0;\n  }\n}\n',
    );
    // La luz no va en ese bloque (0.12.0): la de un botón sólido se ve quieta.
    expect(mimiThemeToCss({ effects: { glow: 0.5 } })).toBe(
      ':root {\n  --mimi-glow-strength: 0.5;\n}\n',
    );
    const on = mimiThemeToCss({
      effects: { glow: 0.5, highlightSlide: '0.2s', press: 0.95, motion: true },
    });
    for (const line of [
      '  --mimi-glow-strength: 0.5;',
      '  --mimi-highlight-motion: 0.2s;',
      '  --mimi-press-scale: 0.95;',
      '  --mimi-motion-scale: 1;',
    ]) {
      expect(on).toContain(line);
    }
    // «Reducir movimiento» gana siempre: su bloque va al final.
    expect(on.trimEnd().endsWith('    --mimi-motion-scale: 0;\n  }\n}')).toBe(true);
    expect(mimiThemeToCss({ effects: { glow: 0.5 } })).not.toContain('--mimi-press-scale');
  });

  it('Simple: sin luz ni deslizamiento, y con los radios y los altos de la 0.9.8', () => {
    const css = mimiThemeToCss(MIMI_THEME_SIMPLE);
    for (const line of [
      '--mimi-glow-strength: 0;',
      '--mimi-highlight-motion: 0s;',
      '--mimi-radius: 0.75rem;',
      '--mimi-control-height: var(--mimi-control-height-touch, 2.5rem);',
      '--mimi-control-height-sm: 2rem;',
      '--mimi-control-height-lg: 3rem;',
      '--mimi-focus-offset: 2px;',
      '--mimi-input: oklch(0.65 0.014 292);',
    ]) {
      expect(css).toContain(line);
    }
    // Todo lo que apaga existe en el tema base (si se renombra una variable, falla aquí).
    for (const name of [
      ...Object.keys(MIMI_THEME_SIMPLE.variables ?? {}),
      ...Object.keys(MIMI_THEME_SIMPLE.darkVariables ?? {}),
    ]) {
      // Las de la píldora son del componente: el tema Mimi no las define (`pill-dark.spec.ts`).
      if (/^--mimi-(tabs-pill|toggle-group-indicator)/.test(name)) continue;
      expect(themeBaseCss, name).toContain(`${name}:`);
    }
  });

  it('Simple: partir de él con otros grupos no trae de vuelta el estilo Mimi', () => {
    const css = mimiThemeToCss({
      ...MIMI_THEME_SIMPLE,
      colors: { primary: 'red' },
      controls: { height: '2.25rem' },
      effects: { overlayBlur: '4px' },
    });
    for (const line of [
      '--mimi-input: oklch(0.65 0.014 292);',
      '--mimi-control-height-sm: 2rem;',
      '--mimi-control-height-lg: 3rem;',
      '--mimi-focus-offset: 2px;',
      '--mimi-glow-strength: 0;',
      '--mimi-highlight-motion: 0s;',
    ]) {
      expect(css).toContain(line);
    }
    // Lo que pone el preset va después: gana.
    expect(css.indexOf('--mimi-control-height: 2.25rem;')).toBeGreaterThan(
      css.indexOf('--mimi-control-height: var(--mimi-control-height-touch, 2.5rem);'),
    );
    // El borde de los campos en oscuro es el del tema base, que no cambió.
    const dark = /\.dark \{[\s\S]*?--mimi-input: ([^;]+);/;
    expect(dark.exec(css)?.[1]).toBe(dark.exec(themeBaseCss)?.[1]);
  });

  it('pone darkColors en .dark, después del modo claro', () => {
    const css = mimiThemeToCss({
      colors: { primary: 'red', inputBackground: 'white' },
      darkColors: { primary: 'pink' },
    });
    expect(css).toContain(
      `:root:not(.dark) {\n  --mimi-primary: red;\n  --mimi-input-background: white;\n${FOLLOW('primary')}}`,
    );
    expect(css).toContain(`.dark {\n  --mimi-primary: pink;\n${FOLLOW('primary')}}`);
    expect(css.indexOf(':root:not(.dark)')).toBeLessThan(css.indexOf('.dark {'));
  });

  it('convierte controles, componentes, radios, fuentes y sombras con el mapa de nombres', () => {
    const css = mimiThemeToCss({
      radius: '4px',
      radii: { sm: '2px', card: '8px' },
      fonts: { sans: 'Inter, sans-serif' },
      controls: { height: '36px', heightSm: '28px', heightLg: '44px' },
      components: {
        badge: { radius: '4px' },
        button: { fontWeight: 600, px: '1rem' },
        input: { px: '0.5rem' },
        card: { padding: '1.5rem' },
      },
      shadows: { primaryHover: 'none' },
      darkShadows: { card: 'none' },
    });
    for (const line of [
      '--mimi-radius: 4px;',
      '--mimi-radius-sm: 2px;',
      '--mimi-radius-card: 8px;',
      '--mimi-badge-radius: 4px;',
      '--mimi-font-sans: Inter, sans-serif;',
      '--mimi-control-height: 36px;',
      '--mimi-control-height-sm: 28px;',
      '--mimi-control-height-lg: 44px;',
      '--mimi-button-font-weight: 600;',
      '--mimi-button-px: 1rem;',
      '--mimi-input-px: 0.5rem;',
      '--mimi-card-padding: 1.5rem;',
      '--mimi-shadow-primary-hover: none;',
      '--mimi-shadow-card: none;',
    ]) {
      expect(css).toContain(line);
    }
    expect(css.startsWith(':root {\n  --mimi-radius: 4px;')).toBe(true);
  });

  it('omite las propiedades undefined y vacías', () => {
    const css = mimiThemeToCss({
      radius: undefined,
      colors: { primary: undefined, ring: '', secondary: 'blue' },
      controls: { height: undefined },
    });
    expect(css).toBe(':root:not(.dark) {\n  --mimi-secondary: blue;\n}\n');
  });

  it('convierte overlay en claro y en oscuro', () => {
    const css = mimiThemeToCss({
      colors: { overlay: 'oklch(0 0 0 / 40%)' },
      darkColors: { overlay: 'oklch(0 0 0 / 70%)' },
    });
    expect(css).toBe(
      ':root:not(.dark) {\n  --mimi-overlay: oklch(0 0 0 / 40%);\n}\n' +
        '.dark {\n  --mimi-overlay: oklch(0 0 0 / 70%);\n}\n',
    );
  });

  it('nunca emite los derivados con color-mix', () => {
    const css = mimiThemeToCss({
      colors: { primary: 'red', ring: 'red', destructive: 'red', success: 'green', info: 'blue' },
    });
    expect(css).not.toMatch(
      /--mimi-(primary-hover|ring-soft|destructive-soft|destructive-ring|switch-off|success-soft|success-hover|success-ring|info-soft):/,
    );
  });

  it('convierte los tonos, tooltip, glass y softMix en claro y en oscuro', () => {
    const css = mimiThemeToCss({
      colors: {
        success: 'green',
        successForeground: 'white',
        successSoftForeground: 'darkgreen',
        warningSoftForeground: 'brown',
        infoForeground: 'white',
        destructiveSoftForeground: 'darkred',
        softMix: '15%',
        tooltip: 'black',
        tooltipForeground: 'white',
        glass: 'oklch(1 0 0 / 0.5)',
        glassBorder: 'transparent',
      },
      darkColors: { success: 'lime', softMix: '20%', tooltip: 'white' },
    });
    for (const line of [
      '--mimi-success: green;',
      '--mimi-success-foreground: white;',
      '--mimi-success-soft-foreground: darkgreen;',
      '--mimi-warning-soft-foreground: brown;',
      '--mimi-info-foreground: white;',
      '--mimi-destructive-soft-foreground: darkred;',
      '--mimi-soft-mix: 15%;',
      '--mimi-tooltip: black;',
      '--mimi-tooltip-foreground: white;',
      '--mimi-glass: oklch(1 0 0 / 0.5);',
      '--mimi-glass-border: transparent;',
    ]) {
      expect(css).toContain(line);
    }
    expect(css).toContain(
      `.dark {\n  --mimi-success: lime;\n  --mimi-soft-mix: 20%;\n  --mimi-tooltip: white;\n${FOLLOW('success')}}`,
    );
  });

  it('sombras de tono y popover van a --mimi-shadow-*; el glow, a --mimi-glow-* sin «shadow-»', () => {
    const css = mimiThemeToCss({
      shadows: {
        success: 'a',
        warningHover: 'b',
        infoHover: 'c',
        popover: 'd',
        glow: 'e',
        glowPrimary: 'f',
        glowDestructive: 'g',
      },
      darkShadows: { glowInfo: 'h' },
    });
    for (const line of [
      '--mimi-shadow-success: a;',
      '--mimi-shadow-warning-hover: b;',
      '--mimi-shadow-info-hover: c;',
      '--mimi-shadow-popover: d;',
      '--mimi-glow: e;',
      '--mimi-glow-primary: f;',
      '--mimi-glow-destructive: g;',
    ]) {
      expect(css).toContain(line);
    }
    expect(css).toContain('.dark {\n  --mimi-glow-info: h;\n}');
    expect(css).not.toContain('--mimi-shadow-glow');
  });

  it('effects va a :root (igual en claro y oscuro)', () => {
    expect(mimiThemeToCss({ effects: { overlayBlur: '4px', glassBlur: '20px' } })).toBe(
      ':root {\n  --mimi-overlay-blur: 4px;\n  --mimi-glass-blur: 20px;\n}\n',
    );
  });

  it('controls: las alturas llevan control-; los compartidos van sin prefijo', () => {
    const css = mimiThemeToCss({
      controls: {
        height: '36px',
        focusRing: '0 0 0 2px red',
        focusOutline: '2px solid red',
        focusOffset: '1px',
        disabledOpacity: 0.4,
        iconSize: '1.25rem',
        iconSizeSm: '1rem',
      },
    });
    for (const line of [
      '--mimi-control-height: 36px;',
      '--mimi-focus-ring: 0 0 0 2px red;',
      '--mimi-focus-outline: 2px solid red;',
      '--mimi-focus-offset: 1px;',
      '--mimi-disabled-opacity: 0.4;',
      '--mimi-icon-size: 1.25rem;',
      '--mimi-icon-size-sm: 1rem;',
    ]) {
      expect(css).toContain(line);
    }
    expect(css).not.toMatch(/--mimi-control-(focus|disabled|icon)/);
  });

  it('agrega el bloque de movimiento reducido si el preset cambia el movimiento', () => {
    expect(mimiThemeToCss({ colors: { primary: 'red' } })).not.toContain('prefers-reduced-motion');
    const css = mimiThemeToCss({ motion: { pressScale: 0.95 } });
    expect(css).toContain('--mimi-press-scale: 0.95;');
    expect(css).toContain(
      '@media (prefers-reduced-motion: reduce) {\n  :root {\n    --mimi-press-scale: 1;\n    --mimi-press-scale-sm: 1;\n    --mimi-lift: 0;\n  }\n}',
    );
  });

  it('con movimiento reducido, la transición del preset pierde lo que mueve o escala (F 6b.9)', () => {
    const reduced = (transition: string) =>
      /reduced-motion[^]*--mimi-transition: ([^;]*);/.exec(
        mimiThemeToCss({ motion: { transition } }),
      )?.[1];
    expect(reduced(MIMI_THEME_POP.motion?.transition ?? '')).toBe(
      'box-shadow 0.12s ease, background-color 0.2s ease, border-color 0.2s ease, color 0.2s ease',
    );
    expect(reduced('color .2s cubic-bezier(.2,.8,.2,1), scale .2s cubic-bezier(.2,.8,.2,1)')).toBe(
      'color .2s cubic-bezier(.2,.8,.2,1)',
    );
    // Con paréntesis dentro de paréntesis, y con comas en un comentario.
    expect(reduced('color .2s linear(0, calc(1 * .5), 1), scale .2s')).toBe(
      'color .2s linear(0, calc(1 * .5), 1)',
    );
    expect(reduced('scale .2s cubic-bezier(var(--a), var(--b), 0, 1), color .2s')).toBe(
      'color .2s',
    );
    expect(reduced('color .2s /* uno, dos */, scale .2s')).toBe('color .2s');
    expect(reduced('all 0.2s')).toBe('none');
    expect(reduced('0.2s ease')).toBe('none');
    expect(reduced('none')).toBe('none');
  });

  it('pressScaleSm va a --mimi-press-scale-sm y activa el bloque de movimiento reducido', () => {
    const css = mimiThemeToCss({ motion: { pressScaleSm: 0.85 } });
    expect(css).toContain(':root {\n  --mimi-press-scale-sm: 0.85;\n}');
    expect(css).toContain('@media (prefers-reduced-motion: reduce)');
    expect(css).toContain('    --mimi-press-scale-sm: 1;');
  });

  it('shadows.thumb va a --mimi-shadow-thumb', () => {
    expect(mimiThemeToCss({ shadows: { thumb: 'none' } })).toContain('--mimi-shadow-thumb: none;');
  });

  it('ignora valores que romperían el CSS y avisa en modo desarrollo', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const css = mimiThemeToCss({
      colors: { primary: 'red; } body { display: none', ring: '</style><script>', accent: 'blue' },
    });
    expect(css).toBe(':root:not(.dark) {\n  --mimi-accent: blue;\n}\n');
    expect(warn).toHaveBeenCalledTimes(2);
    warn.mockRestore();
  });

  /** Un preset que no escribió la app (el tema de un cliente, el JSON de una API). F 2.1 y N 9. */
  describe('un preset de fuera no puede salirse de sus variables', () => {
    const BAD = 'x: red } body { display: none } :root { --y';
    let warn: ReturnType<typeof vi.spyOn>;

    beforeEach(() => {
      warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    });
    afterEach(() => warn.mockRestore());

    it.each([
      ['variables', { variables: { [BAD]: '1px' } }],
      ['darkVariables', { darkVariables: { [BAD]: '1px' } }],
      ['colors', { colors: { [BAD]: 'red' } }],
      ['shadows', { shadows: { [BAD]: 'none' } }],
      ['controls', { controls: { [BAD]: '1px' } }],
      ['un componente', { components: { button: { [BAD]: '1px' } } }],
      ['un componente que no existe', { components: { [BAD]: { radius: '1px' } } }],
      ['algo heredado de Object', { components: { constructor: { radius: '1px' } } }],
      ['una clave heredada', { radii: { constructor: '1px' } }],
    ])('las claves: %s', (_, preset) => {
      expect(mimiThemeToCss(preset as MimiThemePreset)).not.toMatch(/display|undefined|function/);
    });

    it('un componente mal escrito se ignora, con un aviso', () => {
      const preset = { components: { buton: { radius: '1px' } } } as unknown as MimiThemePreset;
      expect(mimiThemeToCss(preset)).toBe('');
      expect(warn).toHaveBeenCalledTimes(1);
      expect(String(warn.mock.calls[0][0])).toContain('components.buton');
    });

    it('un valor enorme no para la página', () => {
      const start = performance.now();
      const nested = '('.repeat(20_000) + ')'.repeat(20_000);
      const transition = 'color 1s,'.repeat(50_000) + 'color 1s';
      mimiThemeToCss({ colors: { primary: nested }, motion: { transition } });
      expect(performance.now() - start).toBeLessThan(1500);
    });

    it.each([
      'rgb(1 2 3',
      'rgb(1 2 3))',
      'calc((1px + 2px)',
      '"Inter',
      "'Inter",
      '"Inter\n"',
      'red /* ',
      'red \\',
      'url(https://example.com/a.png',
      '[a)',
    ])('un valor sin cerrar se ignora y no se lleva a los demás: %s', (value) => {
      const css = mimiThemeToCss({ colors: { primary: value, accent: 'blue' } });
      expect(css).toBe(':root:not(.dark) {\n  --mimi-accent: blue;\n}\n');
      expect(warn).toHaveBeenCalledTimes(1);
    });

    it.each([
      'color-mix(in oklab, var(--mimi-primary) 12%, transparent)',
      `'Geist Variable', "O'Neil Sans", sans-serif`,
      'url(https://example.com/a@2x.png)',
      'url(data:image/png;base64)'.replace(';', ','),
      'url("https://example.com/(a).png")',
      'red /* el de la marca */',
      '"\\201C"',
      'cubic-bezier(.2,.8,.2,1)',
      '0 0 0 1px rgb(0 0 0 / .1), inset 0 1px 0 rgb(255 255 255 / .2)',
    ])('lo que ya valía sigue valiendo, también url(): %s', (value) => {
      expect(mimiThemeToCss({ colors: { primary: value } })).toContain(`--mimi-primary: ${value};`);
      expect(warn).not.toHaveBeenCalled();
    });

    it('una variable propia, con mayúsculas, guion bajo o acentos, sigue valiendo', () => {
      const css = mimiThemeToCss({ variables: { '--mimi-mi_Tamaño': '1px' } });
      expect(css).toContain('--mimi-mi_Tamaño: 1px;');
    });
  });
});

describe('applyMimiTheme', () => {
  let document: Document;

  beforeEach(() => {
    document = TestBed.inject(DOCUMENT);
  });

  afterEach(() => {
    document.getElementById(MIMI_THEME_STYLE_ID)?.remove();
    document.querySelectorAll('[data-test-style]').forEach((el) => el.remove());
    document.documentElement.classList.remove('dark');
  });

  const themeStyles = () => document.querySelectorAll(`style#${MIMI_THEME_STYLE_ID}`);

  it('crea un solo <style> y lo reutiliza al aplicar otro preset', () => {
    applyMimiTheme(document, { colors: { primary: 'red' } });
    const first = themeStyles()[0];
    applyMimiTheme(document, { colors: { primary: 'blue' } });

    expect(themeStyles().length).toBe(1);
    expect(themeStyles()[0]).toBe(first);
    expect(first.textContent).toContain('--mimi-primary: blue;');
    expect(first.textContent).not.toContain('red');
  });

  it('queda al final del <head>, también después de estilos agregados más tarde', () => {
    const globalCss = document.createElement('link');
    globalCss.rel = 'stylesheet';
    globalCss.setAttribute('data-test-style', '');
    document.head.appendChild(globalCss);

    applyMimiTheme(document, { radius: '4px' });
    expect(document.head.lastElementChild?.id).toBe(MIMI_THEME_STYLE_ID);

    const later = document.createElement('style');
    later.setAttribute('data-test-style', '');
    document.head.appendChild(later);
    applyMimiTheme(document, { radius: '8px' });
    expect(document.head.lastElementChild?.id).toBe(MIMI_THEME_STYLE_ID);
  });

  it('elimina el <style> con un preset vacío o null', () => {
    applyMimiTheme(document, { radius: '4px' });
    applyMimiTheme(document, {});
    expect(themeStyles().length).toBe(0);

    applyMimiTheme(document, { radius: '4px' });
    applyMimiTheme(document, null);
    expect(themeStyles().length).toBe(0);
  });

  it('en modo claro el preset le gana a theme-base.css (getComputedStyle)', () => {
    // jsdom tiene un fallo reproducible en la cascada de variables: una regla posterior que NO
    // aplica al elemento (p. ej. ':root:not(.dark)' con .dark, o hasta '.otra { --x: z }')
    // puede hacer que devuelva el valor de ':root' en lugar del de '.dark'. Por eso aquí solo se
    // comprueba el modo claro; el modo oscuro (que conserve el primario de la base o use
    // darkColors) está cubierto por las pruebas del texto CSS y se verifica en el navegador
    // en /dev/theme.
    const base = ':root { --mimi-primary: base-claro; } .dark { --mimi-primary: base-oscuro; }\n';
    const sheet = document.createElement('style');
    sheet.setAttribute('data-test-style', '');
    sheet.textContent = base + mimiThemeToCss({ radius: '4px', colors: { primary: 'violeta' } });
    document.head.appendChild(sheet);

    const html = getComputedStyle(document.documentElement);
    expect(html.getPropertyValue('--mimi-primary').trim()).toBe('violeta');
    expect(html.getPropertyValue('--mimi-radius').trim()).toBe('4px');
  });
});

describe('mimiThemeToCss: tokens de componente (T.0b)', () => {
  it('cada componente usa su prefijo', () => {
    const css = mimiThemeToCss({
      components: {
        avatar: { size: '3rem', sizeSm: '2rem', sizeLg: '4rem', radius: '8px' },
        switch: { width: '2.75rem', height: '1.5rem' },
        checkbox: { size: '1.25rem', radius: '4px' },
        formField: { gap: '0.5rem', labelSize: '1rem', labelWeight: 600 },
        separator: { size: '2px' },
        skeleton: { radius: '0', duration: '2s' },
        badge: {
          height: '24px',
          px: '0.75rem',
          fontSize: '0.8rem',
          fontWeight: 500,
          radius: '6px',
        },
        textarea: { radius: '4px', minHeight: '5rem', lineHeight: '1.5rem', py: '0.5rem' },
        button: { px: '1.25rem', gap: '0.75rem' },
        input: { px: '1rem' },
        card: { padding: '2rem' },
        popover: { radius: '12px', padding: '1.25rem', arrow: '8px' },
        tooltip: { radius: '6px', fontSize: '13px', arrow: '6px', delay: '500ms' },
        menu: { radius: '10px', width: '260px', itemHeight: '36px', itemRadius: '4px' },
        select: { radius: '8px', height: '2.75rem', optionHeight: '40px', optionRadius: '6px' },
        dialog: {
          radius: '20px',
          width: '480px',
          padding: '32px',
          closeSize: '36px',
          overlayBlur: '10px',
        },
        confirm: { width: '420px' },
        toast: { radius: '8px', width: '360px', offset: '24px', stackGap: '10px' },
        tabs: { height: '40px', spring: 'ease-out' },
        toolbar: { itemSize: '36px', blur: '8px' },
        pagination: { itemSize: '28px', inputWidth: '48px', blur: '6px' },
        toggleGroup: {
          radius: '8px',
          padding: '4px',
          gap: '3px',
          itemHeight: '36px',
          itemPx: '14px',
          iconWidth: '40px',
          fontSize: '14px',
          spring: 'ease',
        },
        progress: { height: '6px', circleSize: '64px', circleWidth: 4 },
        numberInput: {
          height: '44px',
          radius: '8px',
          px: '6px',
          buttonSize: '34px',
          buttonRadius: '4px',
        },
        password: { toggleSize: '36px', toggleRadius: '6px', meterHeight: '4px', meterGap: '3px' },
        inputMask: { gap: '6px', prefixHeight: '24px', prefixRadius: '4px' },
        inputOtp: { width: '40px', height: '48px', gap: '6px', radius: '8px', fontSize: '20px' },
        chip: { height: '24px', radius: '6px', fontSize: '12px', removeSize: '16px' },
        tagsInput: { gap: '4px', padding: '4px', inputMinWidth: '80px' },
        slider: { height: '4px', thumbSize: '18px' },
        combobox: {
          height: '44px',
          radius: '8px',
          menuMaxHeight: '300px',
          optionHeight: '36px',
          optionRadius: '4px',
        },
        date: { cellSize: '40px', cellRadius: '50%', padding: '16px', presetsWidth: '150px' },
        fileUpload: {
          radius: '8px',
          height: '140px',
          iconSize: '40px',
          itemRadius: '6px',
          thumbSize: '36px',
        },
        colorPicker: {
          radius: '10px',
          width: '300px',
          padding: '16px',
          areaHeight: '180px',
          areaRadius: '4px',
          hueHeight: '14px',
          swatchGap: '8px',
        },
        tree: {
          padding: '8px',
          rowHeight: '36px',
          rowRadius: '4px',
          indent: '20px',
          fontSize: '14px',
        },
        sortable: {
          itemHeight: '48px',
          gap: '4px',
          radius: '6px',
          lift: 'scale(1.02)',
          easing: 'ease-out',
        },
        command: {
          width: '640px',
          top: '20vh',
          inputHeight: '48px',
          inputFontSize: '16px',
          listHeight: '400px',
          itemHeight: '36px',
          itemRadius: '4px',
          iconSize: '24px',
        },
        dataTable: {
          rowHeight: '40px',
          headHeight: '36px',
          fontSize: '12px',
          densityCompact: '-2px',
          densityComfortable: '12px',
          cellPx: '12px',
          toolbarHeight: '60px',
        },
      },
    });
    for (const line of [
      '--mimi-avatar-size: 3rem;',
      '--mimi-avatar-size-sm: 2rem;',
      '--mimi-avatar-size-lg: 4rem;',
      '--mimi-avatar-radius: 8px;',
      '--mimi-switch-width: 2.75rem;',
      '--mimi-switch-height: 1.5rem;',
      '--mimi-checkbox-size: 1.25rem;',
      '--mimi-checkbox-radius: 4px;',
      '--mimi-field-gap: 0.5rem;',
      '--mimi-field-label-size: 1rem;',
      '--mimi-field-label-weight: 600;',
      '--mimi-separator-size: 2px;',
      '--mimi-skeleton-radius: 0;',
      '--mimi-skeleton-duration: 2s;',
      '--mimi-badge-height: 24px;',
      '--mimi-badge-px: 0.75rem;',
      '--mimi-badge-font-size: 0.8rem;',
      '--mimi-badge-font-weight: 500;',
      '--mimi-badge-radius: 6px;',
      '--mimi-textarea-radius: 4px;',
      '--mimi-textarea-min-height: 5rem;',
      '--mimi-textarea-line-height: 1.5rem;',
      '--mimi-textarea-py: 0.5rem;',
      '--mimi-button-px: 1.25rem;',
      '--mimi-button-gap: 0.75rem;',
      '--mimi-input-px: 1rem;',
      '--mimi-card-padding: 2rem;',
      '--mimi-popover-radius: 12px;',
      '--mimi-popover-padding: 1.25rem;',
      '--mimi-popover-arrow: 8px;',
      '--mimi-tooltip-radius: 6px;',
      '--mimi-tooltip-font-size: 13px;',
      '--mimi-tooltip-arrow: 6px;',
      '--mimi-tooltip-delay: 500ms;',
      '--mimi-menu-radius: 10px;',
      '--mimi-menu-width: 260px;',
      '--mimi-menu-item-height: 36px;',
      '--mimi-menu-item-radius: 4px;',
      '--mimi-select-radius: 8px;',
      '--mimi-select-height: 2.75rem;',
      '--mimi-select-option-height: 40px;',
      '--mimi-select-option-radius: 6px;',
      '--mimi-dialog-radius: 20px;',
      '--mimi-dialog-width: 480px;',
      '--mimi-dialog-padding: 32px;',
      '--mimi-dialog-close-size: 36px;',
      '--mimi-dialog-overlay-blur: 10px;',
      '--mimi-confirm-width: 420px;',
      '--mimi-toast-radius: 8px;',
      '--mimi-toast-width: 360px;',
      '--mimi-toast-offset: 24px;',
      '--mimi-toast-stack-gap: 10px;',
      '--mimi-tabs-height: 40px;',
      '--mimi-tabs-spring: ease-out;',
      '--mimi-toolbar-item-size: 36px;',
      '--mimi-toolbar-blur: 8px;',
      '--mimi-pagination-item-size: 28px;',
      '--mimi-pagination-input-width: 48px;',
      '--mimi-pagination-blur: 6px;',
      '--mimi-toggle-group-radius: 8px;',
      '--mimi-toggle-group-padding: 4px;',
      '--mimi-toggle-group-gap: 3px;',
      '--mimi-toggle-group-item-height: 36px;',
      '--mimi-toggle-group-item-px: 14px;',
      '--mimi-toggle-group-icon-width: 40px;',
      '--mimi-toggle-group-font-size: 14px;',
      '--mimi-toggle-group-spring: ease;',
      '--mimi-progress-height: 6px;',
      '--mimi-progress-circle-size: 64px;',
      '--mimi-progress-circle-width: 4;',
      '--mimi-number-input-height: 44px;',
      '--mimi-number-input-radius: 8px;',
      '--mimi-number-input-px: 6px;',
      '--mimi-number-input-button-size: 34px;',
      '--mimi-number-input-button-radius: 4px;',
      '--mimi-password-toggle-size: 36px;',
      '--mimi-password-toggle-radius: 6px;',
      '--mimi-password-meter-height: 4px;',
      '--mimi-password-meter-gap: 3px;',
      '--mimi-mask-gap: 6px;',
      '--mimi-mask-prefix-height: 24px;',
      '--mimi-mask-prefix-radius: 4px;',
      '--mimi-otp-width: 40px;',
      '--mimi-otp-height: 48px;',
      '--mimi-otp-gap: 6px;',
      '--mimi-otp-radius: 8px;',
      '--mimi-otp-font-size: 20px;',
      '--mimi-chip-height: 24px;',
      '--mimi-chip-radius: 6px;',
      '--mimi-chip-font-size: 12px;',
      '--mimi-chip-remove-size: 16px;',
      '--mimi-tags-input-gap: 4px;',
      '--mimi-tags-input-padding: 4px;',
      '--mimi-tags-input-input-min-width: 80px;',
      '--mimi-slider-height: 4px;',
      '--mimi-slider-thumb-size: 18px;',
      '--mimi-combobox-height: 44px;',
      '--mimi-combobox-radius: 8px;',
      '--mimi-combobox-menu-max-height: 300px;',
      '--mimi-combobox-option-height: 36px;',
      '--mimi-combobox-option-radius: 4px;',
      '--mimi-calendar-cell-size: 40px;',
      '--mimi-calendar-cell-radius: 50%;',
      '--mimi-date-picker-padding: 16px;',
      '--mimi-date-range-presets-width: 150px;',
      '--mimi-file-upload-radius: 8px;',
      '--mimi-file-upload-height: 140px;',
      '--mimi-file-upload-icon-size: 40px;',
      '--mimi-file-upload-item-radius: 6px;',
      '--mimi-file-upload-thumb-size: 36px;',
      '--mimi-color-picker-radius: 10px;',
      '--mimi-color-picker-width: 300px;',
      '--mimi-color-picker-padding: 16px;',
      '--mimi-color-picker-area-height: 180px;',
      '--mimi-color-picker-area-radius: 4px;',
      '--mimi-color-picker-hue-height: 14px;',
      '--mimi-color-picker-swatch-gap: 8px;',
      '--mimi-tree-padding: 8px;',
      '--mimi-tree-row-height: 36px;',
      '--mimi-tree-row-radius: 4px;',
      '--mimi-tree-indent: 20px;',
      '--mimi-tree-font-size: 14px;',
      '--mimi-sortable-item-height: 48px;',
      '--mimi-sortable-gap: 4px;',
      '--mimi-sortable-radius: 6px;',
      '--mimi-sortable-lift: scale(1.02);',
      '--mimi-sortable-easing: ease-out;',
      '--mimi-command-width: 640px;',
      '--mimi-command-top: 20vh;',
      '--mimi-command-input-height: 48px;',
      '--mimi-command-input-font-size: 16px;',
      '--mimi-command-list-height: 400px;',
      '--mimi-command-item-height: 36px;',
      '--mimi-command-item-radius: 4px;',
      '--mimi-command-icon-size: 24px;',
      '--mimi-table-row-height: 40px;',
      '--mimi-table-head-height: 36px;',
      '--mimi-table-font-size: 12px;',
      '--mimi-table-density-compact: -2px;',
      '--mimi-table-density-comfortable: 12px;',
      '--mimi-table-cell-px: 12px;',
      '--mimi-table-toolbar-height: 60px;',
    ]) {
      expect(css).toContain(line);
    }
  });

  it('accordion (G4.1): el preset genera --mimi-accordion-*', () => {
    const css = mimiThemeToCss({
      components: {
        accordion: {
          radius: '8px',
          triggerHeight: '48px',
          triggerPx: '12px',
          fontSize: '1rem',
        },
      },
    });
    for (const line of [
      '--mimi-accordion-radius: 8px;',
      '--mimi-accordion-trigger-height: 48px;',
      '--mimi-accordion-trigger-px: 12px;',
      '--mimi-accordion-font-size: 1rem;',
    ]) {
      expect(css).toContain(line);
    }
  });

  it('stepper (G4.3): el preset genera --mimi-stepper-*', () => {
    const css = mimiThemeToCss({
      components: { stepper: { indicatorSize: '36px', fontSize: '0.875rem' } },
    });
    expect(css).toContain('--mimi-stepper-indicator-size: 36px;');
    expect(css).toContain('--mimi-stepper-font-size: 0.875rem;');
  });

  it('empty (G5.9): el preset genera --mimi-empty-*', () => {
    const css = mimiThemeToCss({
      components: { empty: { padding: '3rem', iconSize: '56px', radius: '4px' } },
    });
    expect(css).toContain('--mimi-empty-padding: 3rem;');
    expect(css).toContain('--mimi-empty-icon-size: 56px;');
    expect(css).toContain('--mimi-empty-radius: 4px;');
  });

  it('timePicker (G5.2): el preset genera --mimi-time-picker-*', () => {
    const css = mimiThemeToCss({
      components: {
        timePicker: { padding: '12px', columnHeight: '16rem', optionHeight: '2.25rem' },
      },
    });
    expect(css).toContain('--mimi-time-picker-padding: 12px;');
    expect(css).toContain('--mimi-time-picker-column-height: 16rem;');
    expect(css).toContain('--mimi-time-picker-option-height: 2.25rem;');
  });

  it('sidebar (G5.1): el preset genera --mimi-sidebar-*', () => {
    const css = mimiThemeToCss({
      components: { sidebar: { width: '16rem', widthCollapsed: '4rem', itemHeight: '2.5rem' } },
    });
    expect(css).toContain('--mimi-sidebar-width: 16rem;');
    expect(css).toContain('--mimi-sidebar-width-collapsed: 4rem;');
    expect(css).toContain('--mimi-sidebar-item-height: 2.5rem;');
  });

  it('imagePreview (G5.4): el preset genera --mimi-image-preview-*', () => {
    const css = mimiThemeToCss({
      components: { imagePreview: { radius: '1rem', tool: '40px' } },
    });
    expect(css).toContain('--mimi-image-preview-radius: 1rem;');
    expect(css).toContain('--mimi-image-preview-tool: 40px;');
  });

  it('timeline (G5.5): el preset genera --mimi-timeline-*', () => {
    const css = mimiThemeToCss({
      components: { timeline: { marker: '2rem', line: '3px', gap: '1rem', halo: '6px' } },
    });
    expect(css).toContain('--mimi-timeline-marker: 2rem;');
    expect(css).toContain('--mimi-timeline-line: 3px;');
    expect(css).toContain('--mimi-timeline-gap: 1rem;');
    expect(css).toContain('--mimi-timeline-halo: 6px;');
  });

  it('rating (G5.8): el preset genera --mimi-rating-*', () => {
    const css = mimiThemeToCss({ components: { rating: { size: '1.75rem' } } });
    expect(css).toContain('--mimi-rating-size: 1.75rem;');
  });

  it('scrollArea (G5.12): el preset genera --mimi-scrollbar-*', () => {
    const css = mimiThemeToCss({
      components: { scrollArea: { width: 'auto', size: '12px' } },
    });
    expect(css).toContain('--mimi-scrollbar-width: auto;');
    expect(css).toContain('--mimi-scrollbar-size: 12px;');
  });

  it('radioGroup (G5.11): el preset genera --mimi-radio-group-*', () => {
    const css = mimiThemeToCss({
      components: { radioGroup: { gap: '1rem', cardRadius: '4px', cardPadding: '1.5rem' } },
    });
    expect(css).toContain('--mimi-radio-group-gap: 1rem;');
    expect(css).toContain('--mimi-radio-group-card-radius: 4px;');
    expect(css).toContain('--mimi-radio-group-card-padding: 1.5rem;');
  });

  it('los nombres de la 0.1.0 ya no están en el tipo del preset (M.28, 0.8.0)', () => {
    const removed = {
      // @ts-expect-error radii.badge se quitó: components.badge.radius.
      radii: { badge: '4px' },
      components: {
        // @ts-expect-error paddingX se quitó: px.
        button: { paddingX: '2rem' },
        // @ts-expect-error placeholderColor se quitó: --mimi-input-placeholder en el CSS.
        input: { placeholderColor: 'gray' },
      },
    } satisfies MimiThemePreset;
    // radii.badge ya no va a --mimi-badge-radius: el nombre genérico no lo usa ningún componente.
    expect(mimiThemeToCss(removed as unknown as MimiThemePreset)).not.toContain(
      '--mimi-badge-radius',
    );
  });

  it('button.pressScale con movimiento reducido vale 1', () => {
    const css = mimiThemeToCss({ components: { button: { pressScale: 0.95 } } });
    expect(css).toContain('--mimi-button-press-scale: 0.95;');
    expect(css).toContain('@media (prefers-reduced-motion: reduce)');
    expect(css).toContain('    --mimi-button-press-scale: 1;');
    expect(mimiThemeToCss({ motion: { pressScale: 0.9 } })).not.toContain(
      '--mimi-button-press-scale',
    );
  });
});

describe('provideMimiTheme', () => {
  afterEach(() => TestBed.inject(DOCUMENT).getElementById(MIMI_THEME_STYLE_ID)?.remove());

  it('aplica el preset al iniciar la app y lo expone en MIMI_THEME', () => {
    const preset = { colors: { primary: 'red' } };
    TestBed.configureTestingModule({ providers: [provideMimiTheme(preset)] });

    expect(TestBed.inject(MIMI_THEME)).toBe(preset);
    const style = TestBed.inject(DOCUMENT).getElementById(MIMI_THEME_STYLE_ID);
    expect(style?.textContent).toContain('--mimi-primary: red;');
    expect(style?.hasAttribute('nonce')).toBe(false);
  });

  it('con una CSP con nonce, el <style> lo lleva (F 2.3)', () => {
    TestBed.configureTestingModule({
      providers: [
        { provide: CSP_NONCE, useValue: 'abc123' },
        provideMimiTheme({ colors: { primary: 'red' } }),
      ],
    });
    const style = TestBed.inject(DOCUMENT).getElementById(MIMI_THEME_STYLE_ID);
    expect(style?.nonce || style?.getAttribute('nonce')).toBe('abc123');
  });

  it('sin provideMimiTheme no crea ningún <style>', () => {
    const document = TestBed.inject(DOCUMENT);
    expect(document.getElementById(MIMI_THEME_STYLE_ID)).toBeNull();
  });
});

describe('theme-base.css: destructive-soft es el fondo suave (M.28, 0.8.0)', () => {
  // Las pruebas corren en Node: se lee el CSS con fs, sin importarlo (ver imports.spec.ts).
  const node = (
    globalThis as unknown as { process: { cwd(): string; getBuiltinModule(id: string): unknown } }
  ).process;
  const fs = node.getBuiltinModule('node:fs') as {
    readFileSync(path: string, enc: 'utf8'): string;
  };
  const css = fs.readFileSync(
    `${node.cwd()}/packages/ui-core/src/lib/theme/theme-base.css`,
    'utf8',
  );
  const block = (selector: string) => {
    const start = css.indexOf(`${selector} {`);
    return css.slice(start, css.indexOf('\n}', start));
  };

  it('--mimi-destructive-soft es el fondo suave (como <tono>-soft), en claro y oscuro', () => {
    for (const selector of [':root', '.dark']) {
      expect(block(selector)).toContain('--mimi-destructive-ring: color-mix(');
      expect(block(selector)).toMatch(
        /--mimi-destructive-soft: color-mix\(\s*in oklab,\s*var\(--mimi-destructive\) var\(--mimi-soft-mix\),\s*var\(--mimi-background\)\s*\);/,
      );
    }
  });

  it('Tailwind: bg-destructive-soft es el fondo suave y ring-destructive-ring el anillo', () => {
    const theme = block('@theme inline');
    expect(theme).toContain('--color-destructive-soft: var(--mimi-destructive-soft);');
    expect(theme).toContain('--color-destructive-ring: var(--mimi-destructive-ring);');
  });
});

describe('theme-base.css: derivados de las variantes con tono (V.1)', () => {
  const node = (
    globalThis as unknown as { process: { cwd(): string; getBuiltinModule(id: string): unknown } }
  ).process;
  const fs = node.getBuiltinModule('node:fs') as {
    readFileSync(path: string, enc: 'utf8'): string;
  };
  const css = fs.readFileSync(
    `${node.cwd()}/packages/ui-core/src/lib/theme/theme-base.css`,
    'utf8',
  );
  // Prettier parte los color-mix largos en varias líneas: se compara sin los saltos.
  const block = (selector: string) => {
    const start = css.indexOf(`${selector} {`);
    return css
      .slice(start, css.indexOf('\n}', start))
      .replace(/\s+/g, ' ')
      .replace(/\( /g, '(')
      .replace(/ \)/g, ')');
  };
  const TONES = ['primary', 'success', 'warning', 'info', 'destructive'];

  it('soft-hover, border y subtle con las fórmulas del diseño, en claro y en oscuro', () => {
    for (const selector of [':root', '.dark']) {
      for (const t of TONES) {
        expect(block(selector)).toContain(
          `--mimi-${t}-soft-hover: color-mix(in oklab, var(--mimi-${t}) 22%, var(--mimi-background));`,
        );
        expect(block(selector)).toContain(
          `--mimi-${t}-border: color-mix(in oklch, var(--mimi-${t}) 55%, transparent);`,
        );
        expect(block(selector)).toContain(
          `--mimi-${t}-subtle: color-mix(in oklch, var(--mimi-${t}) 10%, transparent);`,
        );
      }
    }
  });

  it('«Mono» (0.12.0) es el preset neutral: sin color, con el botón y la luz al revés en oscuro', () => {
    expect(MIMI_THEME_MONO).toBe(MIMI_THEME_NEUTRAL);
    const css = mimiThemeToCss(MIMI_THEME_MONO);
    expect(css).toContain('--mimi-primary: oklch(0.191 0 0);');
    expect(css).toContain('--mimi-background: oklch(1 0 0);');
    const dark = css.slice(css.lastIndexOf('\n.dark {'));
    expect(dark).toContain('--mimi-primary: oklch(0.985 0 0);');
    expect(dark).toContain('--mimi-primary-solid: var(--mimi-primary);');
    expect(dark).toContain('--mimi-primary-solid-glow: oklch(0 0 0 / 34%);');
    expect(dark).toContain('--mimi-background: oklch(0.145 0 0);');
    // Las formas, la luz y el movimiento son los de Mimi, y los colores de los estados también.
    expect(css).not.toMatch(/--mimi-(radius|control|glow-strength|glow-rest|motion|highlight)/);
    expect(css).not.toMatch(/--mimi-(success|warning|info|destructive)/);
  });

  it('la marca: escala de violeta con las dos anclas y se expone a Tailwind', () => {
    const root = block(':root');
    expect(root).toContain('--mimi-brand-600: oklch(0.54 0.239 292);');
    expect(root).toContain('--mimi-brand-400: oklch(0.72 0.16 292);');
    for (const step of [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950]) {
      expect(root).toContain(`--mimi-brand-${step}:`);
      expect(block('@theme inline')).toContain(`--color-brand-${step}: var(--mimi-brand-${step});`);
    }
    expect(root).toContain('--mimi-primary: var(--mimi-brand-600);');
    expect(block('.dark')).toContain('--mimi-primary: var(--mimi-brand-400);');
  });

  it('se exponen a Tailwind y no se emiten desde el preset', () => {
    for (const t of TONES) {
      for (const k of ['soft-hover', 'border', 'subtle']) {
        expect(block('@theme inline')).toContain(`--color-${t}-${k}: var(--mimi-${t}-${k});`);
      }
    }
    const preset = mimiThemeToCss({ colors: { success: 'green', primary: 'red' } });
    expect(preset).not.toMatch(/--mimi-(success|primary)-(soft-hover|border|subtle):/);
  });
});
