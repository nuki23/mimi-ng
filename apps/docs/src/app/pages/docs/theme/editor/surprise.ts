import type { SitePreset } from '../../../../core/site-preset.service';
import type { ContrastCheck } from './contrast';
import { THEME_MODES } from './css-text';
import { WHITE, ratio, toHex, toRgb } from './editor-color';
import {
  BORDER_LEVELS,
  CORNER_LEVELS,
  EASY_COLORS,
  EDITOR_FONTS,
  EFFECT_LEVELS,
  SHADOW_SOURCES,
  type ShadowLevel,
  type SpaceLevel,
  edit,
  forDark,
} from './editor-controls';
import { type EditorTheme, type LoadedTheme, newTheme } from './editor-model';

const TRIES = 12;
/**
 * El texto del botón principal, algo más de 4,5:1: la luz de los sólidos aclara un poco el fondo por
 * debajo del texto blanco.
 */
const SOLID_MIN = 4.8;

/** Un color al azar, vivo y con la luz justa para llevar texto blanco. */
function randomColor(random: () => number): string {
  const hue = random() * 360;
  for (let light = 56; light > 20; light -= 2) {
    const hex = hslHex(hue, 72, light);
    if (ratio(WHITE, toRgb(hex)!) >= SOLID_MIN) return hex;
  }
  return EASY_COLORS[0].hex;
}

function hslHex(hue: number, saturation: number, light: number): string {
  const [s, l] = [saturation / 100, light / 100];
  const channel = (n: number) => {
    const k = (n + hue / 30) % 12;
    return (l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1))) * 255;
  };
  return toHex([channel(0), channel(8), channel(4)]);
}

/**
 * «Sorpréndeme»: un tema al azar sobre el de partida, que siempre cumple AA en los dos modos. Cada
 * intento se mide de verdad; si ninguno pasa, vuelve al tema de partida, que cumple.
 */
export function surprise(
  base: LoadedTheme,
  themes: ReadonlyMap<SitePreset, LoadedTheme>,
  measure: (theme: EditorTheme) => readonly ContrastCheck[] | null,
  random: () => number = Math.random,
): EditorTheme {
  const pick = <T>(list: readonly T[]): T => list[Math.floor(random() * list.length)];
  const mimi = themes.get('mimi')!;
  for (let i = 0; i < TRIES; i++) {
    let theme = newTheme(base.id);
    const primary = randomColor(random);
    theme = edit.primary(theme, base, { light: primary, dark: forDark(primary) });
    theme = edit.corners(theme, base, pick(CORNER_LEVELS));
    theme = edit.space(theme, base, pick<SpaceLevel>(['normal', 'compact', 'wide']));
    theme = edit.borders(theme, base, pick([BORDER_LEVELS[1], BORDER_LEVELS[1], BORDER_LEVELS[2]]));
    const shadow = pick(Object.keys(SHADOW_SOURCES) as ShadowLevel[]);
    theme = edit.shadows(theme, base, themes.get(SHADOW_SOURCES[shadow])!, shadow);
    theme = edit.effects(theme, base, mimi, pick(EFFECT_LEVELS));
    theme = edit.font(theme, base, pick(EDITOR_FONTS).stack);
    if (passes(theme, measure(theme))) return theme;
  }
  return newTheme(base.id);
}

function passes(theme: EditorTheme, checks: readonly ContrastCheck[] | null): boolean {
  if (checks) return checks.every((check) => check.ok);
  // Sin poder medir, al menos el texto del botón.
  return THEME_MODES.every((mode) => {
    const at = (name: string) => toRgb(theme.edits[mode][name] ?? '');
    const [color, text] = [at('--mimi-primary'), at('--mimi-primary-foreground')];
    return !color || !text || ratio(color, text) >= 4.5;
  });
}
