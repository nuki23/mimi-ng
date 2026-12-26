import type { Tree } from '@angular-devkit/schematics';
import { registry } from '../registry';
import type { MimiConfig } from '../utils/project';

/** Una letra de un tema: el nombre que usa el preset y sus pesos en `@fontsource`. */
export interface ThemeFont {
  family: string;
  package: string;
  weights: readonly number[];
}

/** Un tema que se puede agregar con `ng g mimi-theme <nombre>`. */
export interface ThemeInfo {
  /** Cómo se llama en los mensajes. */
  label: string;
  /** El preset que exporta su archivo. */
  preset: string;
  /** Desde dónde se importa el preset. */
  from: string;
  /**
   * Su ítem del registro (`theme/nube`). Sin él, el tema viene con los archivos de tema que copia
   * `ng add`: no hay nada que agregar.
   */
  item?: string;
  /** Sus letras: solo se explican, la CLI no las instala. */
  fonts: readonly ThemeFont[];
}

const SCHIBSTED: ThemeFont = {
  family: 'Schibsted Grotesk',
  package: '@fontsource/schibsted-grotesk',
  weights: [400, 500, 600, 700],
};

/** Los temas, en el orden en que se ofrecen. «Mimi» no está: es el de siempre, sin preset. */
export const THEMES: Readonly<Record<string, ThemeInfo>> = {
  mono: {
    label: 'Mono',
    preset: 'MIMI_THEME_MONO',
    from: '@/components/ui/theme',
    fonts: [],
  },
  simple: {
    label: 'Simple',
    preset: 'MIMI_THEME_SIMPLE',
    from: '@/components/ui/theme',
    fonts: [],
  },
  nube: {
    label: 'Nube',
    preset: 'MIMI_THEME_NUBE',
    from: '@/components/ui/theme/nube',
    item: 'theme/nube',
    fonts: [{ family: 'Poppins', package: '@fontsource/poppins', weights: [400, 500, 600, 700] }],
  },
  tinta: {
    label: 'Tinta',
    preset: 'MIMI_THEME_TINTA',
    from: '@/components/ui/theme/tinta',
    item: 'theme/tinta',
    fonts: [
      SCHIBSTED,
      {
        family: 'Spline Sans Mono',
        package: '@fontsource/spline-sans-mono',
        weights: [400, 500, 600],
      },
    ],
  },
  pop: {
    label: 'Pop',
    preset: 'MIMI_THEME_POP',
    from: '@/components/ui/theme/pop',
    item: 'theme/pop',
    fonts: [
      SCHIBSTED,
      { family: 'Unbounded', package: '@fontsource/unbounded', weights: [800] },
      { family: 'JetBrains Mono', package: '@fontsource/jetbrains-mono', weights: [400, 700] },
    ],
  },
};

/** «Neutral» es el nombre que tenía Mono hasta la 0.11: se acepta y es el mismo tema. */
export const THEME_ALIASES: Readonly<Record<string, string>> = { neutral: 'mono' };

/**
 * Los temas agregados con `ng g mimi-theme` (`mimi.json → themes`) que siguen en el proyecto, como
 * ítems del registro: se actualizan junto con el tema base. Si borraste el archivo, no vuelve.
 */
export function installedThemes(tree: Tree, config: MimiConfig, componentsDir: string): string[] {
  return Object.keys(config.themes ?? {})
    .map((name) => `theme/${name}`)
    .filter((item) =>
      registry.items[item]?.files.every((f) => tree.exists(`${componentsDir}/${f}`)),
    );
}

/**
 * `mimi.json → themes` después de escribir: la versión de cada tema de `items` que quedó al día
 * (`stale`: los que no se escribieron o se dejaron con tus cambios, que conservan la suya).
 */
export function themeVersions(
  config: MimiConfig,
  items: readonly string[],
  stale: ReadonlySet<string>,
): MimiConfig['themes'] {
  const themes = { ...config.themes };
  for (const item of items) {
    if (!item.startsWith('theme/') || stale.has(item)) continue;
    themes[item.slice('theme/'.length)] = { version: registry.version };
  }
  return Object.keys(themes).length > 0 ? themes : undefined;
}
