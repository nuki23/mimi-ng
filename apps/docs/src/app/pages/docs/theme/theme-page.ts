import {
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  DestroyRef,
  computed,
  effect,
  forwardRef,
  inject,
  signal,
} from '@angular/core';
import { MIMI_THEME, applyMimiTheme, mimiThemeToCss } from '@/components/ui/theme/provider';
import type { MimiThemePreset } from '@/components/ui/theme/types';
import { ThemeService } from '../../../core/theme.service';
import { GuidePageView } from '../../../guide-page/guide-page';
import { bestText } from './theme-color';
import { THEME_EDITOR, type ThemeEditor } from './theme-editor';
import { SITE_LOCALE } from '../../../i18n/locale';
import { injectLocalized } from '../../../i18n/localized';
import { THEME_EN } from './theme.en';
import { THEME_ES } from './theme.es';

/**
 * Muestras de color de la página «Tema» (spec 11). `base` es el color de fábrica, el violeta de la
 * marca: no agrega nada (por eso no hay otra muestra violeta, que se veía igual).
 */
export const THEME_SWATCHES: readonly { value: string; label: string }[] = [
  { value: 'base', label: 'De fábrica' },
  { value: 'oklch(0.52 0.13 160)', label: 'Esmeralda' },
  { value: 'oklch(0.52 0.2 262)', label: 'Azul' },
  { value: 'oklch(0.55 0.17 45)', label: 'Naranja' },
];

/** Radios del diseño (`RADII`); 16px es el de fábrica (desde la 0.10.0). */
export const THEME_RADII: readonly { value: string; label: string; css: string }[] = [
  { value: '0', label: '0', css: '0px' },
  { value: '4', label: '4', css: '4px' },
  { value: '8', label: '8', css: '8px' },
  { value: '12', label: '12', css: '12px' },
  { value: '16', label: '16', css: '16px' },
  { value: 'full', label: 'Total', css: '9999px' },
];

/** Densidades del diseño (`HEIGHTS`): el alto de control; 44px es el de fábrica (desde la 0.10.0). */
export const THEME_DENSITIES: readonly { value: string; label: string; css: string }[] = [
  { value: 'compact', label: 'Compacta', css: '40px' },
  { value: 'normal', label: 'Normal', css: '44px' },
  { value: 'comfy', label: 'Cómoda', css: '48px' },
];

/** Los nombres de las muestras, los radios y las densidades en inglés (1.0-22). */
const OPTION_LABELS_EN: Readonly<Record<string, string>> = {
  'De fábrica': 'Default',
  Esmeralda: 'Emerald',
  Azul: 'Blue',
  Naranja: 'Orange',
  Total: 'Full',
  Compacta: 'Compact',
  Normal: 'Normal',
  Cómoda: 'Comfortable',
};

/** Valor propio del `<input type="color">` antes de elegir uno. */
const CUSTOM_START = '#4f46e5';

/**
 * Preset de la página: solo globales (spec 11). El estado de fábrica da un preset vacío, y cada
 * elección agrega lo suyo. Mismos nombres que `theme/types.ts`.
 */
export function themePagePreset(choice: {
  primary: string;
  radius: string;
  density: string;
}): MimiThemePreset {
  const preset: MimiThemePreset = {};
  const radius = THEME_RADII.find((r) => r.value === choice.radius);
  if (radius && radius.value !== '16') preset.radius = radius.css;
  if (choice.primary !== 'base') {
    const { text } = bestText(choice.primary);
    const colors = { primary: choice.primary, primaryForeground: text, ring: choice.primary };
    preset.colors = colors;
    preset.darkColors = { ...colors };
  }
  const density = THEME_DENSITIES.find((d) => d.value === choice.density);
  if (density && density.value !== 'normal') preset.controls = { height: density.css };
  return preset;
}

/** El preset como código para `app.config.ts`: solo `provideMimiTheme` y `MimiThemePreset`. */
export function themePresetCode(preset: MimiThemePreset): string {
  const body = JSON.stringify(preset, null, 2)
    .replace(/"([a-zA-Z]+)":/g, '$1:')
    .replace(/"/g, "'");
  return [
    '// app.config.ts',
    "import type { ApplicationConfig } from '@angular/core';",
    "import { provideMimiTheme } from '@/components/ui/theme';",
    "import type { MimiThemePreset } from '@/components/ui/theme';",
    '',
    `const myTheme: MimiThemePreset = ${body};`,
    '',
    'export const appConfig: ApplicationConfig = {',
    '  providers: [provideMimiTheme(myTheme)],',
    '};',
  ].join('\n');
}

/**
 * Página «Tema» (plan 5.2; spec 11), con la plantilla nueva de guía (1.0-20): los textos, en
 * `theme.es.ts`; las tres piezas vivas (`theme-live.ts`) leen el estado de la página con
 * `THEME_EDITOR`.
 */
@Component({
  selector: 'app-theme-page',
  imports: [GuidePageView],
  template: '<app-guide-page [page]="page" />',
  providers: [{ provide: THEME_EDITOR, useExisting: forwardRef(() => ThemePage) }],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ThemePage implements ThemeEditor {
  protected readonly page = injectLocalized(THEME_ES, THEME_EN);
  private readonly document = inject(DOCUMENT);
  /** Preset de la app (provideMimiTheme), si lo hay: es el tema «de fábrica» y se restaura al salir. */
  private readonly appPreset = inject(MIMI_THEME, { optional: true });
  /** El modo del sitio: la vista previa solo puede forzar el oscuro (ver la plantilla). */
  readonly siteDark = inject(ThemeService).isDark;

  private readonly en = inject(SITE_LOCALE) === 'en';
  /** Los nombres de las opciones en el idioma de la página (los valores no cambian). */
  private readonly named = <T extends { value: string; label: string }>(list: readonly T[]) =>
    this.en ? list.map((o) => ({ ...o, label: OPTION_LABELS_EN[o.label] ?? o.label })) : list;
  readonly swatches = this.named(THEME_SWATCHES);
  readonly radii = this.named(THEME_RADII);
  readonly densities = this.named(THEME_DENSITIES);

  /** `base`, una muestra o un `#rrggbb` del selector nativo. */
  readonly primary = signal<string | null>('base');
  readonly custom = signal(CUSTOM_START);
  readonly radius = signal<string | null>('16');
  readonly density = signal<string | null>('normal');
  readonly previewMode = signal<string | null>('light');
  /** La vista previa en oscuro: lo pidió el usuario o el sitio ya está en oscuro. */
  readonly previewDark = computed(() => this.siteDark() || this.previewMode() === 'dark');

  readonly preset = computed(() =>
    themePagePreset({
      primary: this.primary() ?? 'base',
      radius: this.radius() ?? '16',
      density: this.density() ?? 'normal',
    }),
  );
  readonly isFactory = computed(() => Object.keys(this.preset()).length === 0);
  readonly css = computed(
    () =>
      mimiThemeToCss(this.preset()) ||
      (this.en
        ? '/* No changes: the default theme. */\n'
        : '/* Sin cambios: el tema de fábrica. */\n'),
  );
  readonly code = computed(() => themePresetCode(this.preset()));

  /** Contraste del texto sobre el principal (null con el de fábrica, que ya pasa en la base). */
  readonly contrast = computed(() => {
    const primary = this.primary();
    return !primary || primary === 'base' ? null : bestText(primary);
  });
  /** Ni el texto claro ni el oscuro llegan a 4,5:1 (spec 13, «Colores»). */
  readonly lowContrast = computed(() => (this.contrast()?.ratio ?? 21) < 4.5);
  readonly ratioText = computed(() => this.contrast()?.ratio.toFixed(2) ?? '');

  constructor() {
    effect(() => applyMimiTheme(this.document, this.isFactory() ? this.appPreset : this.preset()));
    // Al salir de la página (otra ruta o el componente se destruye) vuelve al tema de la app.
    inject(DestroyRef).onDestroy(() => applyMimiTheme(this.document, this.appPreset));
  }

  pickCustom(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.custom.set(value);
    this.primary.set(value);
  }
}
