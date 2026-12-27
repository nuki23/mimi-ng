import { mimiThemeToCss } from '@/components/ui/theme/provider';
import { readLib } from '../../../../code/component-tokens.testing';
import { SITE_PRESETS, type SitePreset } from '../../../../core/site-preset.service';
import { themeVars } from './css-text';
import type { LoadedTheme } from './editor-model';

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
