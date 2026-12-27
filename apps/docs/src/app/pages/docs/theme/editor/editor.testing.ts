import { mimiThemeToCss } from '@/components/ui/theme/provider';
import { readLib } from '../../../../code/component-tokens.testing';
import { SITE_PRESETS, type SitePreset } from '../../../../core/site-preset.service';
import { themeVars } from './css-text';
import { EDITOR_FONTS, edit, forDark } from './editor-controls';
import { type EditorTheme, type LoadedTheme, newTheme } from './editor-model';

const node = (
  globalThis as unknown as { process: { cwd(): string; getBuiltinModule(id: string): unknown } }
).process;

/** Todo el código de ui-core (sin pruebas): para saber qué variables lee. */
export function libSource(): string {
  const fs = node.getBuiltinModule('node:fs') as {
    readdirSync(path: string, options: { recursive: true }): string[];
  };
  return fs
    .readdirSync(`${node.cwd()}/packages/ui-core/src/lib`, { recursive: true })
    .filter((path) => /\.(ts|css)$/.test(path) && !path.endsWith('.spec.ts'))
    .map((path) => readLib(path))
    .join('\n');
}

/** Un tema con todo tocado, para las pruebas de ida y vuelta. */
export function everything(
  id: SitePreset,
  themes: ReadonlyMap<SitePreset, LoadedTheme>,
): EditorTheme {
  const [base, mimi] = [themes.get(id)!, themes.get('mimi')!];
  let theme = newTheme(id);
  theme = edit.primary(theme, base, { light: '#0e7490', dark: forDark('#0e7490') });
  theme = edit.corners(theme, base, 'round');
  theme = edit.corner(theme, base, 'button', '3px');
  theme = edit.space(theme, base, 'wide');
  theme = edit.text(theme, base, 'large');
  theme = edit.borders(theme, base, '2px');
  const [source, level] = id === 'pop' ? (['nube', 'color'] as const) : (['pop', 'hard'] as const);
  theme = edit.shadows(theme, base, themes.get(source)!, level);
  theme = edit.effects(theme, base, mimi, 'few');
  theme = edit.effect(theme, base, mimi, 'glow', true);
  theme = edit.textFont(theme, base, EDITOR_FONTS[1].stack);
  theme = edit.titleFont(theme, base, EDITOR_FONTS[3].stack);
  theme = edit.color(theme, base, '--mimi-card', 'light', '#fff7ed');
  theme = edit.color(theme, base, '--mimi-border', 'dark', '#445566');
  return edit.color(theme, base, '--mimi-destructive', 'light', '#aa0000');
}

/** Los seis temas con lo que declaran, leídos de los archivos de la librería. */
export async function loadThemes(): Promise<ReadonlyMap<SitePreset, LoadedTheme>> {
  const base = readLib('theme/theme-base.css');
  const themes = new Map<SitePreset, LoadedTheme>();
  for (const { id, load } of SITE_PRESETS) {
    const preset = load ? await load() : {};
    themes.set(id, { id, preset, vars: themeVars(base, mimiThemeToCss(preset)) });
  }
  return themes;
}
