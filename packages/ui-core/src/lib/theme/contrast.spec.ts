/**
 * Contraste AA (4,5:1) de cada texto sobre su fondo, en reposo y en hover, en claro y oscuro,
 * con los tokens reales de theme-base.css (spec 13). Sin dependencias: se resuelven var(),
 * oklch() y color-mix() como el navegador, y los colores con transparencia se componen sobre el
 * fondo de la página en sRGB.
 *
 * Las pruebas corren en Node: se lee el CSS con fs, sin importarlo (ver imports.spec.ts). Los
 * nombres de nivel superior llevan el prefijo «contrast» para no chocar con los de ese archivo.
 */

import { mimiButtonVariants } from '@/components/ui/button/button.variants';
import { MIMI_THEME_MONO, MIMI_THEME_NEUTRAL } from './neutral';
import { MIMI_THEME_NUBE } from './nube';
import { MIMI_THEME_POP } from './pop';
import { mimiThemeToCss } from './provider';
import { MIMI_THEME_SIMPLE } from './simple';
import { MIMI_THEME_TINTA } from './tinta';
import type { MimiThemePreset } from './types';

type Oklab = { L: number; a: number; b: number; alpha: number };

const contrastNode = (
  globalThis as unknown as { process: { cwd(): string; getBuiltinModule(id: string): unknown } }
).process;
const contrastCss = (
  contrastNode.getBuiltinModule('node:fs') as { readFileSync(p: string, e: 'utf8'): string }
).readFileSync(`${contrastNode.cwd()}/packages/ui-core/src/lib/theme/theme-base.css`, 'utf8');

/** Variables --mimi-* de un bloque (`:root` o `.dark`), con los saltos de línea normalizados. */
function contrastBlock(selector: string): Map<string, string> {
  const start = contrastCss.indexOf(`\n${selector} {`);
  const body = contrastCss.slice(start, contrastCss.indexOf('\n}', start + 1));
  const vars = new Map<string, string>();
  for (const m of body.matchAll(/--mimi-([a-z0-9-]+):\s*([^;]+);/g)) {
    vars.set(m[1], m[2].replace(/\s+/g, ' ').replace(/\( /g, '(').replace(/ \)/g, ')').trim());
  }
  return vars;
}

/** Divide por comas de primer nivel (no las de dentro de paréntesis). */
function contrastSplit(text: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let current = '';
  for (const ch of text) {
    if (ch === '(') depth++;
    if (ch === ')') depth--;
    if (ch === ',' && depth === 0) {
      parts.push(current.trim());
      current = '';
    } else current += ch;
  }
  parts.push(current.trim());
  return parts;
}

const toRad = (deg: number) => (deg * Math.PI) / 180;

function contrastResolver(mode: Map<string, string>) {
  const percent = (text: string): number => {
    const v = text.startsWith('var(') ? resolveRaw(text) : text;
    return parseFloat(v) / 100;
  };
  const resolveRaw = (text: string): string => {
    const [, name, fallback] = /^var\(--mimi-([a-z0-9-]+)(?:, (.*))?\)$/.exec(text) ?? [];
    const value = (name ? mode.get(name) : undefined) ?? fallback;
    if (value === undefined) throw new Error(`Variable sin resolver: ${text}`);
    return value;
  };

  const color = (text: string): Oklab => {
    text = text.trim();
    if (text === 'transparent') return { L: 0, a: 0, b: 0, alpha: 0 };
    if (text.startsWith('var(')) return color(resolveRaw(text));
    const oklch = /^oklch\(([\d.]+) ([\d.]+) ([\d.]+)(?: \/ ([\d.]+)(%?))?\)$/.exec(text);
    if (oklch) {
      const [, L, C, H, alpha, pct] = oklch;
      const al = alpha === undefined ? 1 : pct ? +alpha / 100 : +alpha;
      return { L: +L, a: +C * Math.cos(toRad(+H)), b: +C * Math.sin(toRad(+H)), alpha: al };
    }
    if (text === '#fff') return { L: 1, a: 0, b: 0, alpha: 1 };
    if (text === '#000') return { L: 0, a: 0, b: 0, alpha: 1 };
    const mix = /^color-mix\(in (oklab|oklch|srgb), (.*)\)$/.exec(text);
    if (mix) return colorMix(mix[1] as 'oklab' | 'oklch' | 'srgb', contrastSplit(mix[2]));
    throw new Error(`Color no soportado: ${text}`);
  };

  /** color-mix con las reglas de CSS: porcentajes normalizados y alfa si suman menos de 100 %. */
  function colorMix(space: 'oklab' | 'oklch' | 'srgb', args: string[]): Oklab {
    const parse = (arg: string) => {
      const m = /^(.*?)(?: ((?:var\([^)]*\))|[\d.]+%))?$/.exec(arg)!;
      return { c: color(m[1]), p: m[2] === undefined ? undefined : percent(m[2]) };
    };
    const [x, y] = args.map(parse);
    let p1 = x.p ?? (y.p === undefined ? 0.5 : 1 - y.p);
    let p2 = y.p ?? 1 - p1;
    const sum = p1 + p2;
    const alphaMult = sum < 1 ? sum : 1;
    p1 /= sum;
    p2 /= sum;
    // Interpolación premultiplicada por alfa; los componentes de un color transparente no cuentan.
    const alpha = x.c.alpha * p1 + y.c.alpha * p2;
    const w1 = (x.c.alpha * p1) / (alpha || 1);
    const w2 = (y.c.alpha * p2) / (alpha || 1);
    if (space === 'srgb') {
      const [s1, s2] = [x.c, y.c].map((c) => toLinearSrgb(c).map(encode));
      const rgb = s1.map((v, i) => decode(v * w1 + s2[i] * w2));
      return { ...fromLinearSrgb(rgb), alpha: alpha * alphaMult };
    }
    let L = x.c.L * w1 + y.c.L * w2;
    let a: number;
    let b: number;
    if (space === 'oklab') {
      a = x.c.a * w1 + y.c.a * w2;
      b = x.c.b * w1 + y.c.b * w2;
    } else {
      // En oklch el tono de un gris no cuenta (powerless): se usa el del otro color.
      const lch = (c: Oklab) => ({ C: Math.hypot(c.a, c.b), H: Math.atan2(c.b, c.a) });
      const A = lch(x.c);
      const B = lch(y.c);
      const H = A.C < 1e-4 ? B.H : B.C < 1e-4 || y.c.alpha === 0 ? A.H : A.H * w1 + B.H * w2;
      const C = A.C * w1 + B.C * w2;
      a = C * Math.cos(H);
      b = C * Math.sin(H);
      if (y.c.alpha === 0) L = x.c.L;
    }
    return { L, a, b, alpha: alpha * alphaMult };
  }

  return { color };
}

function toLinearSrgb({ L, a, b }: Oklab): number[] {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ].map((v) => Math.min(1, Math.max(0, v)));
}
function fromLinearSrgb([r, g, b]: number[]): Omit<Oklab, 'alpha'> {
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return {
    L: 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    a: 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    b: 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  };
}
const encode = (v: number) => (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055);
const decode = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);

/** Luminancia relativa del color, compuesto sobre `page` si tiene transparencia. */
function luminance(c: Oklab, page: Oklab): number {
  const fg = toLinearSrgb(c).map(encode);
  const bg = toLinearSrgb(page).map(encode);
  const rgb = fg.map((v, i) => decode(v * c.alpha + bg[i] * (1 - c.alpha)));
  return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
}

/** [qué es, texto, fondo]: cada combinación de Button y Badge, en reposo y en hover. */
const CONTRAST_PAIRS: [string, string, string][] = [
  ['primary solid', 'primary-foreground', 'primary'],
  ['primary solid hover', 'primary-foreground', 'primary-hover'],
  ['primary soft', 'secondary-foreground', 'secondary'],
  ['primary soft hover', 'secondary-foreground', 'primary-soft-hover'],
  ['primary outline', 'secondary-foreground', 'background'],
  ['primary outline hover', 'secondary-foreground', 'primary-subtle'],
  ['primary link', 'primary', 'background'],
  ['secondary solid', 'secondary-foreground', 'secondary'],
  ['secondary solid hover', 'secondary-foreground', 'secondary-hover'],
  ['secondary soft', 'foreground', 'muted'],
  ['outline/ghost neutros', 'foreground', 'card'],
  ['outline/ghost neutros hover', 'accent-foreground', 'accent'],
  ['badge outline', 'foreground', 'background'],
  // Marca (R.0): el texto violeta solo es `brand-text` (600 en claro, 400 en oscuro), y el
  // primario como texto solo sobre fondo y tarjeta.
  ['marca: texto de énfasis', 'brand-text', 'background'],
  ['marca: texto de énfasis sobre tarjeta', 'brand-text', 'card'],
  ['marca: texto de énfasis sobre muted', 'brand-text', 'muted'],
  ['marca: primario como texto', 'primary', 'background'],
  ['marca: texto del botón primario', 'primary-foreground', 'primary'],
  // Globales del Grupo 2 (G2.0b): textos que el diseño pone sobre ellos.
  ['chip (Tags Input, Combobox)', 'chip-foreground', 'chip'],
  ['zona de arrastre (File Upload)', 'foreground', 'file-upload-dropzone'],
  ['zona de arrastre activa', 'info-soft-foreground', 'file-upload-dropzone-active'],
  ['banda del rango (Date Range)', 'foreground', 'range'],
  // Estilo Mimi (0.10.0): botones sólidos con texto claro y la regla única de selección.
  ...(['primary', 'success', 'warning', 'info', 'destructive'] as const).flatMap(
    (t): [string, string, string][] => [
      [`${t}: botón sólido`, `${t}-solid-foreground`, `${t}-solid`],
      [`${t}: botón sólido, hover`, `${t}-solid-foreground`, `${t}-solid-hover`],
    ],
  ),
  ['botón suave', 'foreground', 'input-background'],
  ['botón suave, hover', 'foreground', 'soft-hover'],
  ['elegido', 'selected-fg', 'selected-bg'],
  ['resaltado', 'foreground', 'highlight-bg'],
  ['texto de ayuda en lo resaltado', 'highlight-muted', 'highlight-bg'],
  ['texto de ayuda en lo elegido', 'highlight-muted', 'selected-bg'],
  ['banda', 'foreground', 'range-bg'],
  ...(['success', 'warning', 'info', 'destructive'] as const).flatMap(
    (t): [string, string, string][] => {
      const soft = `${t}-soft`;
      return [
        [`${t} solid`, `${t}-foreground`, t],
        [`${t} solid hover`, `${t}-foreground`, `${t}-hover`],
        [`${t} soft`, `${t}-soft-foreground`, soft],
        [`${t} soft hover`, `${t}-soft-foreground`, `${t}-soft-hover`],
        [`${t} outline, ghost y link`, `${t}-soft-foreground`, 'background'],
        [`${t} outline hover`, `${t}-soft-foreground`, `${t}-subtle`],
        [`${t} ghost hover`, `${t}-soft-foreground`, soft],
      ];
    },
  ),
];

describe('Contraste AA de los tokens (theme-base.css)', () => {
  const light = contrastBlock(':root');
  const dark = new Map([...light, ...contrastBlock('.dark')]);
  // Los derivados de los sólidos valen en los dos modos y van en un bloque aparte.
  for (const mode of [light, dark]) {
    for (const [name, value] of contrastBlock('.dark,\n:root')) mode.set(name, value);
  }

  // El contorno del foco de un botón sólido es del color de su texto y va por dentro: las parejas
  // de arriba (≥ 4,5:1) cubren también su 3:1.
  it('las mezclas nuevas van en srgb, nunca en oklch (salía un tono salmón)', () => {
    for (const mode of [light, dark]) {
      for (const [name, value] of mode) {
        if (
          !/^(rim|glow-(color|edge|solid)|selected|highlight|range-bg|soft-hover)|-solid/.test(name)
        )
          continue;
        expect(value, name).not.toMatch(/color-mix\(in (oklch|oklab)/);
      }
    }
  });

  for (const [modeName, mode] of [
    ['claro', light],
    ['oscuro', dark],
  ] as const) {
    const { color } = contrastResolver(mode);
    const page = color('var(--mimi-background)');
    it.each(CONTRAST_PAIRS)(`${modeName}: %s (%s sobre %s) ≥ 4,5:1`, (_, text, bg) => {
      const bgColor = color(`var(--mimi-${bg})`);
      // El fondo puede ser translúcido: se compone sobre la página.
      const bgLum = luminance(bgColor, page);
      const textLum = luminance(color(`var(--mimi-${text})`), bgColor.alpha < 1 ? page : bgColor);
      const [hi, lo] = [bgLum, textLum].sort((p, q) => q - p);
      const ratio = (hi + 0.05) / (lo + 0.05);
      expect(ratio, `${ratio.toFixed(2)}:1`).toBeGreaterThanOrEqual(4.5);
    });
  }

  it('estilo Mimi: el borde de un sólido, nunca más oscuro que su fondo (con la luz, doble línea)', () => {
    // La luz blanca de dentro es una banda pegada al borde, que no llega al texto: su contraste se
    // mide en el navegador (apps/docs/e2e/mimi-style.spec.ts).
    for (const mode of [light, dark]) {
      const { color } = contrastResolver(mode);
      const page = color('var(--mimi-background)');
      for (const tone of ['primary', 'success', 'warning', 'info', 'destructive']) {
        const border = luminance(color(`var(--mimi-${tone}-solid-border)`), page);
        const fill = luminance(color(`var(--mimi-${tone}-solid)`), page);
        expect(border, tone).toBeGreaterThan(fill);
      }
    }
  });

  it('estilo Mimi: el borde de lo elegido se distingue ≥ 3:1 de lo que tiene alrededor', () => {
    for (const [modeName, mode] of [
      ['claro', light],
      ['oscuro', dark],
    ] as const) {
      const { color } = contrastResolver(mode);
      const page = color('var(--mimi-background)');
      const border = color('var(--mimi-selected-border)');
      // El fondo de los grupos (translúcido en oscuro) y el de los paneles.
      for (const surface of ['input-background', 'card', 'popover']) {
        const under = color(`var(--mimi-${surface})`);
        const rgb = [under, page].map((c) => toLinearSrgb(c).map(encode));
        const solid = {
          ...fromLinearSrgb(
            rgb[0].map((v, i) => decode(v * under.alpha + rgb[1][i] * (1 - under.alpha))),
          ),
          alpha: 1,
        };
        const [hi, lo] = [luminance(border, solid), luminance(solid, page)].sort((p, q) => q - p);
        const ratio = (hi + 0.05) / (lo + 0.05);
        expect(ratio, `${modeName}, ${surface}: ${ratio.toFixed(2)}:1`).toBeGreaterThanOrEqual(3);
      }
    }
  });

  it('el borde del día elegido se distingue ≥ 3:1 del panel, de la banda y de su propio fondo', () => {
    for (const [modeName, mode] of [
      ['claro', light],
      ['oscuro', dark],
    ] as const) {
      const { color } = contrastResolver(mode);
      const srgb = (c: Oklab) => toLinearSrgb(c).map(encode);
      const over = (name: string, under: number[]) => {
        const c = color(`var(--mimi-${name})`);
        return srgb(c).map((v, i) => v * c.alpha + under[i] * (1 - c.alpha));
      };
      const lum = (rgb: number[]) =>
        rgb.map(decode).reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
      const ratio = (a: number[], b: number[]) => {
        const [hi, lo] = [lum(a), lum(b)].sort((p, q) => q - p);
        return (hi + 0.05) / (lo + 0.05);
      };
      const panel = srgb(color('var(--mimi-popover)'));
      for (const [where, under] of [
        ['el panel', panel],
        ['la banda', over('range-bg', panel)],
      ] as const) {
        const fill = over('selected-bg', under);
        const border = over('selected-border', fill);
        expect(ratio(border, under), `${modeName}: ${where}`).toBeGreaterThanOrEqual(3);
        expect(ratio(border, fill), `${modeName}: su fondo, en ${where}`).toBeGreaterThanOrEqual(3);
      }
    }
  });

  it('reproduce las cifras de contraste del diseño (F2 Tokens y Tonos, en reposo)', () => {
    const { color } = contrastResolver(light);
    const ratio = (text: string, bg: string) => {
      const a = luminance(color(`var(--mimi-${text})`), color('var(--mimi-background)'));
      const b = luminance(color(`var(--mimi-${bg})`), color('var(--mimi-background)'));
      const [hi, lo] = [a, b].sort((p, q) => q - p);
      return (hi + 0.05) / (lo + 0.05);
    };
    expect(ratio('success-foreground', 'success')).toBeCloseTo(4.81, 1);
    expect(ratio('warning-foreground', 'warning')).toBeCloseTo(7.64, 1);
    // 4,79 en el diseño; el info más oscuro (1d, para distinguirlo del violeta) da 7,48.
    expect(ratio('info-foreground', 'info')).toBeCloseTo(7.48, 1);
    expect(ratio('destructive-foreground', 'destructive')).toBeCloseTo(4.56, 1);
    // 6,83 en el diseño (fondo blanco); con el fondo #FAFAFA de la marca (R.0), el suave se mezcla
    // sobre él y da 6,57.
    expect(ratio('success-soft-foreground', 'success-soft')).toBeCloseTo(6.57, 1);
  });

  it('marca frente a info: se distinguen por luminosidad, no solo por tono (claro y oscuro)', () => {
    // Revisión de la 0.6.0, 1d: el violeta (tono 292) y el azul info (tono 255) estaban a solo 37°
    // y con la misma luminosidad (0,54 en claro y 0,72 en oscuro): un daltónico o una pantalla
    // sin color no los distinguía. Se pide una diferencia de luminosidad OKLCH de al menos 0,08.
    for (const [modeName, mode] of [
      ['claro', contrastBlock(':root')],
      ['oscuro', new Map([...contrastBlock(':root'), ...contrastBlock('.dark')])],
    ] as const) {
      const { color } = contrastResolver(mode);
      const delta = Math.abs(color('var(--mimi-info)').L - color('var(--mimi-primary)').L);
      expect(delta, `${modeName}: ΔL ${delta.toFixed(3)}`).toBeGreaterThanOrEqual(0.08);
    }
  });

  it('marca (R.0): las cifras de la paleta #793EEA / #A88FFF / #171717 / #FAFAFA', () => {
    const lightMode = contrastResolver(contrastBlock(':root'));
    const darkMode = contrastResolver(
      new Map([...contrastBlock(':root'), ...contrastBlock('.dark')]),
    );
    const ratioIn = (r: ReturnType<typeof contrastResolver>, text: string, bg: string) => {
      const page = r.color('var(--mimi-background)');
      const a = luminance(r.color(text), page);
      const b = luminance(r.color(bg), page);
      const [hi, lo] = [a, b].sort((p, q) => q - p);
      return (hi + 0.05) / (lo + 0.05);
    };
    // Con los valores OKLCH de las anclas (#793EEA = oklch(0.54 0.239 292), #A88FFF =
    // oklch(0.72 0.16 292)); las cifras en hex del plan son 5,45 / 6,86 / 3,15 / 2,50.
    expect(ratioIn(lightMode, 'var(--mimi-brand-600)', 'var(--mimi-background)')).toBeCloseTo(
      5.4,
      0,
    );
    expect(ratioIn(darkMode, 'var(--mimi-brand-400)', 'var(--mimi-background)')).toBeCloseTo(
      // 6,86 sobre #171717; desde la 0.12.0, el fondo oscuro es #0E0D12.
      7.4,
      0,
    );
    // Prohibidos como texto: el violeta de la marca sobre el fondo oscuro y el claro sobre el claro.
    expect(ratioIn(darkMode, 'var(--mimi-brand-600)', 'var(--mimi-background)')).toBeLessThan(4.5);
    expect(ratioIn(lightMode, 'var(--mimi-brand-400)', 'var(--mimi-background)')).toBeLessThan(3);
    // Los neutros de la marca.
    expect(ratioIn(lightMode, 'var(--mimi-foreground)', 'var(--mimi-background)')).toBeGreaterThan(
      15,
    );
    expect(ratioIn(darkMode, 'var(--mimi-foreground)', 'var(--mimi-background)')).toBeGreaterThan(
      15,
    );
  });

  // La opción o el ítem activo con el teclado (22/11/2026, pedido del usuario): el fondo suave
  // (`accent`) no llega a 3:1 frente al panel; el anillo interior (`ring`) sí, frente al panel y
  // frente al fondo suave que rodea (WCAG 1.4.11 y 2.4.7). En claro y oscuro.
  it('opción activa: el anillo del foco se distingue ≥ 3:1 del panel y del fondo suave', () => {
    for (const [modeName, mode] of [
      ['claro', contrastBlock(':root')],
      ['oscuro', new Map([...contrastBlock(':root'), ...contrastBlock('.dark')])],
    ] as const) {
      const r = contrastResolver(mode);
      const page = r.color('var(--mimi-background)');
      const ratio = (a: string, b: string) => {
        const [hi, lo] = [luminance(r.color(a), page), luminance(r.color(b), page)].sort(
          (p, q) => q - p,
        );
        return (hi + 0.05) / (lo + 0.05);
      };
      const onPanel = ratio('var(--mimi-ring)', 'var(--mimi-popover)');
      const onAccent = ratio('var(--mimi-ring)', 'var(--mimi-accent)');
      expect(onPanel, `${modeName}: anillo/panel ${onPanel.toFixed(2)}:1`).toBeGreaterThanOrEqual(
        3,
      );
      expect(
        onAccent,
        `${modeName}: anillo/fondo suave ${onAccent.toFixed(2)}:1`,
      ).toBeGreaterThanOrEqual(3);
      // El fondo suave solo, no: por eso hace falta el anillo.
      expect(ratio('var(--mimi-accent)', 'var(--mimi-popover)')).toBeLessThan(3);
    }
  });

  // 1.0-15 (D1, aprobada por el usuario el 07/12/2026): el borde de los campos cumple WCAG 1.4.11.
  // En reposo y en hover, ≥ 3:1 frente al fondo de la página y frente a la tarjeta (el borde con
  // transparencia se compone sobre cada superficie); el hover se distingue del reposo; mismo tono
  // 292 de los grises malva.
  it('borde de los campos (1.0-15): ≥ 3:1 en reposo y en hover, claro y oscuro', () => {
    for (const [modeName, mode] of [
      ['claro', contrastBlock(':root')],
      ['oscuro', new Map([...contrastBlock(':root'), ...contrastBlock('.dark')])],
    ] as const) {
      const r = contrastResolver(mode);
      for (const surface of ['background', 'card'] as const) {
        const under = r.color(`var(--mimi-${surface})`);
        const ratio = (a: string, b: string) => {
          const [hi, lo] = [luminance(r.color(a), under), luminance(r.color(b), under)].sort(
            (p, q) => q - p,
          );
          return (hi + 0.05) / (lo + 0.05);
        };
        const rest = ratio('var(--mimi-input)', `var(--mimi-${surface})`);
        const hover = ratio('var(--mimi-input-hover)', `var(--mimi-${surface})`);
        const apart = ratio('var(--mimi-input-hover)', 'var(--mimi-input)');
        expect(rest, `${modeName}, ${surface}: reposo ${rest.toFixed(2)}:1`).toBeGreaterThanOrEqual(
          3,
        );
        expect(
          hover,
          `${modeName}, ${surface}: hover ${hover.toFixed(2)}:1`,
        ).toBeGreaterThanOrEqual(3);
        expect(apart, `${modeName}: hover/reposo ${apart.toFixed(2)}:1`).toBeGreaterThan(1.2);
      }
      expect(mode.get('input'), `${modeName}: tono 292`).toMatch(/\s292(\s|\))/);
    }
  });

  // D1 también en el preset neutro (decidido por el usuario el 07/12/2026): sus colores se
  // escriben encima de theme-base.css, así que el borde y el hover se miden con ellos.
  it('borde de los campos del preset neutro: ≥ 3:1 en reposo y en hover, claro y oscuro', () => {
    const kebab = (key: string) => key.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);
    const preset = (colors: object = {}) =>
      Object.entries(colors).map(([k, v]) => [kebab(k), String(v)] as [string, string]);
    for (const [modeName, mode] of [
      ['claro', new Map([...contrastBlock(':root'), ...preset(MIMI_THEME_NEUTRAL.colors)])],
      [
        'oscuro',
        new Map([
          ...contrastBlock(':root'),
          ...contrastBlock('.dark'),
          ...preset(MIMI_THEME_NEUTRAL.darkColors),
        ]),
      ],
    ] as const) {
      const r = contrastResolver(mode);
      for (const surface of ['background', 'card'] as const) {
        const under = r.color(`var(--mimi-${surface})`);
        const ratio = (a: string, b: string) => {
          const [hi, lo] = [luminance(r.color(a), under), luminance(r.color(b), under)].sort(
            (p, q) => q - p,
          );
          return (hi + 0.05) / (lo + 0.05);
        };
        const rest = ratio('var(--mimi-input)', `var(--mimi-${surface})`);
        const hover = ratio('var(--mimi-input-hover)', `var(--mimi-${surface})`);
        const apart = ratio('var(--mimi-input-hover)', 'var(--mimi-input)');
        expect(rest, `${modeName}, ${surface}: reposo ${rest.toFixed(2)}:1`).toBeGreaterThanOrEqual(
          3,
        );
        expect(
          hover,
          `${modeName}, ${surface}: hover ${hover.toFixed(2)}:1`,
        ).toBeGreaterThanOrEqual(3);
        expect(apart, `${modeName}: hover/reposo ${apart.toFixed(2)}:1`).toBeGreaterThan(1.2);
      }
      // Neutro puro, como el resto de los grises del preset.
      expect(mode.get('input'), `${modeName}: croma 0`).toMatch(/^oklch\([\d.]+ 0 0/);
    }
  });
});

/**
 * Los temas (0.12.0), con el CSS que de verdad genera `mimiThemeToCss`, puesto encima del tema base
 * con las reglas del navegador: `:root` del preset va después de todo el tema base, también de su
 * `.dark`. Una variable en `initial` no existe: el componente usa su respaldo.
 */
const CONTRAST_LINK_TONES = [
  'primary',
  'secondary',
  'success',
  'warning',
  'info',
  'danger',
] as const;

const CONTRAST_THEMES: readonly MimiThemePreset[] = [
  // El estilo Mimi, sin preset: el tema base solo.
  { name: 'mimi' },
  MIMI_THEME_MONO,
  MIMI_THEME_SIMPLE,
  MIMI_THEME_NUBE,
  MIMI_THEME_TINTA,
  MIMI_THEME_POP,
];

function contrastThemeModes(preset: MimiThemePreset): [string, Map<string, string>][] {
  const css = mimiThemeToCss(preset);
  const block = (selector: string): [string, string][] => {
    const start = `\n${css}`.indexOf(`\n${selector} {`);
    if (start < 0) return [];
    const body = css.slice(start, css.indexOf('\n}', start));
    return [...body.matchAll(/--mimi-([a-z0-9-]+): ([^;]+);/g)].map((m) => [m[1], m[2]]);
  };
  const shared = contrastBlock('.dark,\n:root');
  const base = [...contrastBlock(':root'), ...shared];
  const clean = (entries: Iterable<[string, string]>) => {
    const vars = new Map(entries);
    for (const [name, value] of vars) if (value === 'initial') vars.delete(name);
    return vars;
  };
  return [
    ['claro', clean([...base, ...block(':root'), ...block(':root:not(.dark)')])],
    ['oscuro', clean([...base, ...contrastBlock('.dark'), ...block(':root'), ...block('.dark')])],
  ];
}

describe.each(CONTRAST_THEMES.map((t) => [t.name, t] as const))('Contraste: %s', (_, preset) => {
  for (const [modeName, mode] of contrastThemeModes(preset)) {
    const { color } = contrastResolver(mode);
    const srgb = (c: Oklab) => toLinearSrgb(c).map(encode);
    /** Pinta los colores uno encima de otro, del fondo hacia arriba. */
    const paint = (...names: string[]) =>
      names.reduce<number[]>((under, name) => {
        const c = color(name.startsWith('var(') ? name : `var(--mimi-${name})`);
        return srgb(c).map((v, i) => v * c.alpha + (under[i] ?? 1) * (1 - c.alpha));
      }, []);
    const lum = (rgb: number[]) =>
      rgb.map(decode).reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
    const ratio = (a: number[], b: number[]) => {
      const [hi, lo] = [lum(a), lum(b)].sort((p, q) => q - p);
      return (hi + 0.05) / (lo + 0.05);
    };
    const has = (...names: string[]) => names.every((name) => mode.has(name));
    /** Un color escrito (no un token) sobre una superficie. */
    const paintValue = (surface: string, value: string) => {
      const under = paint('background', surface);
      const c = color(value);
      return srgb(c).map((v, i) => v * c.alpha + under[i] * (1 - c.alpha));
    };

    // El color de verdad de Button: en Tinta, el de lo elegido es el del papel (0.13.0).
    it(`${modeName}: Button y enlaces \`link\`, en cada tono, sobre fondo, tarjeta y ventana`, () => {
      const low = CONTRAST_LINK_TONES.flatMap((tone) => {
        const classes = mimiButtonVariants({ variant: 'link', tone });
        const value = /(?:^| )text-\[color:([^\]]+)\]/.exec(classes)?.[1];
        const token = /(?:^| )text-((?:\w+-soft-)?foreground)(?: |$)/.exec(classes)?.[1];
        const ink = (value ?? `var(--mimi-${token})`).replaceAll(',', ', ');
        return ['background', 'card', 'popover'].flatMap((surface) => {
          const got = ratio(paint('background', surface, ink), paint('background', surface));
          return got < 4.5 ? [`${tone}, en ${surface}: ${got.toFixed(2)}`] : [];
        });
      });
      expect(low).toEqual([]);
    });

    // Los puntos de la trama van debajo del texto: contra ellos también tiene que leerse.
    const dots = mode.get('hover-pattern')?.match(/(color-mix\(.+?, transparent\)) \d+%/)?.[1];
    if (dots) {
      it(`${modeName}: el texto sobre los puntos de la trama, ≥ 4,5:1`, () => {
        const got = ratio(
          paint('background', 'popover', 'foreground'),
          paintValue('highlight-bg', dots),
        );
        expect(got).toBeGreaterThanOrEqual(4.5);
      });
    }

    it(`${modeName}: cada texto sobre su fondo, ≥ 4,5:1`, () => {
      const low = CONTRAST_PAIRS.flatMap(([what, text, bg]) => {
        if (!has(text, bg)) return [];
        // El principal como texto, donde un tema lo separa de su relleno; y los textos tenues de lo
        // elegido, donde lo pinta de un color sólido.
        const ink =
          text === 'primary'
            ? 'var(--mimi-primary-text, var(--mimi-primary))'
            : bg === 'selected-bg' && text === 'highlight-muted'
              ? 'var(--mimi-selected-muted, var(--mimi-highlight-muted))'
              : text;
        return ['background', 'card', 'popover'].flatMap((surface) => {
          const under = paint('background', surface, bg);
          const got = ratio(paint('background', surface, bg, ink), under);
          return got < 4.5 ? [`${what}, en ${surface}: ${got.toFixed(2)}`] : [];
        });
      });
      expect(low).toEqual([]);
    });

    it(`${modeName}: el borde de los campos, el foco y lo elegido, ≥ 3:1`, () => {
      const low: string[] = [];
      const check = (what: string, a: number[], b: number[]) => {
        if (ratio(a, b) < 3) low.push(`${what}: ${ratio(a, b).toFixed(2)}`);
      };
      for (const surface of ['background', 'card', 'popover']) {
        const under = paint('background', surface);
        // Un campo con error: su texto (4,5:1) y su borde.
        const error = paint(
          'background',
          surface,
          'var(--mimi-field-error, var(--mimi-destructive))',
        );
        if (ratio(error, under) < 4.5)
          low.push(`error en ${surface}: ${ratio(error, under).toFixed(2)}`);
        const wrong = paint(
          'background',
          surface,
          'var(--mimi-input-error, var(--mimi-destructive))',
        );
        check(`borde de error en ${surface}`, wrong, under);
        for (const edge of ['input', 'input-hover', 'ring'])
          check(`${edge} en ${surface}`, paint('background', surface, edge), under);
        // El anillo de una muestra o una miniatura elegida: su última sombra (la de fuera).
        const picked = mode.get('picked-ring')?.match(/0 0 0 4px (.+)$/)?.[1];
        if (picked) check(`anillo de lo elegido en ${surface}`, paintValue(surface, picked), under);
        if (!has('selected-border', 'selected-bg')) continue;
        const fill = paint('background', surface, 'selected-bg');
        const edge = paint('background', surface, 'selected-bg', 'selected-border');
        // Lo elegido se distingue de lo que tiene alrededor por su borde o por su relleno.
        if (ratio(fill, under) < 3) check(`elegido en ${surface}`, edge, under);
      }
      expect(low).toEqual([]);
    });
  }
});
