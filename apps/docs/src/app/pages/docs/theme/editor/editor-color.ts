import { linearRgb } from '../theme-color';
import type { ThemeMode, ThemeVars } from './css-text';

/** Cuentas de color del editor: sRGB de 8 bits, como el navegador al mezclar «in srgb». */
export type Rgb = readonly [r: number, g: number, b: number];

const encode = (v: number) => (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055);
const decode = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);

/** Un color opaco (`#rgb`, `#rrggbb` u `oklch(L C H)`), o `null`. */
export function toRgb(css: string): Rgb | null {
  const short = /^#([\da-f])([\da-f])([\da-f])$/i.exec(css.trim());
  const linear = linearRgb(
    short
      ? `#${short
          .slice(1)
          .map((c) => c + c)
          .join('')}`
      : css,
  );
  return linear && (linear.map((v) => Math.round(encode(v) * 255)) as unknown as Rgb);
}

export const toHex = (rgb: Rgb): string =>
  `#${rgb
    .map((v) =>
      Math.round(Math.min(255, Math.max(0, v)))
        .toString(16)
        .padStart(2, '0'),
    )
    .join('')}`;

/** `amount` de `a` (0 a 1) y el resto de `b`. */
export const mix = (a: Rgb, b: Rgb, amount: number): Rgb =>
  a.map((v, i) => v * amount + b[i] * (1 - amount)) as unknown as Rgb;

const luminance = (rgb: Rgb): number => {
  const [r, g, b] = rgb.map((v) => decode(v / 255));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

export function ratio(a: Rgb, b: Rgb): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

export const WHITE: Rgb = [255, 255, 255];
export const INK: Rgb = [20, 20, 20];

const worst = (color: Rgb, backs: readonly Rgb[]) => Math.min(...backs.map((b) => ratio(color, b)));

/**
 * El mismo color, aclarado u oscurecido solo lo que haga falta para llegar a `min` sobre todos los
 * fondos. El margen de 0,05 cubre el redondeo a 8 bits.
 */
export function readable(color: Rgb, backs: readonly Rgb[], min: number): Rgb {
  if (worst(color, backs) >= min + 0.05) return color;
  const toward: Rgb = worst([0, 0, 0], backs) >= worst(WHITE, backs) ? [0, 0, 0] : WHITE;
  for (let amount = 0.96; amount > 0; amount -= 0.04) {
    const next = mix(color, toward, amount).map(Math.round) as unknown as Rgb;
    if (worst(next, backs) >= min + 0.05) return next;
  }
  return toward;
}

/** El texto que mejor se lee sobre un color: blanco o casi negro. */
export const bestOn = (color: Rgb): Rgb => (ratio(WHITE, color) >= ratio(INK, color) ? WHITE : INK);

/** El valor de una variable en un tema, siguiendo los `var(--mimi-…)` a secas. */
export function rawValue(vars: ThemeVars, mode: ThemeMode, name: string): string | undefined {
  let value = vars[mode].get(name);
  for (let hops = 0; hops < 8 && value; hops++) {
    const ref = /^var\((--mimi-[\w-]+)\)$/.exec(value);
    if (!ref) return value;
    value = vars[mode].get(ref[1]);
  }
  return value;
}

/** El color de una variable en un tema, si es opaco. */
export function themeRgb(vars: ThemeVars, mode: ThemeMode, name: string): Rgb | null {
  const value = rawValue(vars, mode, name);
  return value ? toRgb(value) : null;
}
