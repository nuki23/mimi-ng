import { DOCUMENT, Injectable, computed, inject, signal } from '@angular/core';
import type { MimiThemePreset } from '@/components/ui/theme/types';
import { requestThemeFonts } from './theme-fonts';

export type SitePreset = 'mimi' | 'mono' | 'simple' | 'nube' | 'tinta' | 'pop';

/** Un tema del sitio. Su preset es el archivo de la librería, que solo se descarga al elegirlo. */
export interface SiteTheme {
  readonly id: SitePreset;
  readonly name: string;
  /** Los dos círculos del menú: fijos, para que cada tema se reconozca con cualquier otro puesto. */
  readonly swatch: readonly [string, string];
  /** Sin él, el tema es el CSS de la librería (Mimi). */
  readonly load?: () => Promise<MimiThemePreset>;
  /** Tiene letras propias: `theme-<id>.css`, que se pide con el tema (`theme-fonts.ts`). */
  readonly fonts?: boolean;
}

/** Los temas del sitio, en el orden del menú «Tema» (1.0-21). */
export const SITE_PRESETS: readonly SiteTheme[] = [
  { id: 'mimi', name: 'Mimi', swatch: ['#793eea', '#c4b2ff'] },
  {
    id: 'mono',
    name: 'Mono',
    swatch: ['#141414', '#e2e2e2'],
    load: () => import('@/components/ui/theme/neutral').then((m) => m.MIMI_THEME_MONO),
  },
  {
    id: 'simple',
    name: 'Simple',
    swatch: ['#793eea', '#f1eff6'],
    load: () => import('@/components/ui/theme/simple').then((m) => m.MIMI_THEME_SIMPLE),
  },
  {
    id: 'nube',
    name: 'Nube',
    swatch: ['#195bff', '#ffffff'],
    load: () => import('@/components/ui/theme/nube').then((m) => m.MIMI_THEME_NUBE),
    fonts: true,
  },
  {
    id: 'tinta',
    name: 'Tinta',
    swatch: ['#1b1a17', '#fcfaf4'],
    load: () => import('@/components/ui/theme/tinta').then((m) => m.MIMI_THEME_TINTA),
    fonts: true,
  },
  {
    id: 'pop',
    name: 'Pop',
    swatch: ['#ffd84d', '#cdb1fa'],
    load: () => import('@/components/ui/theme/pop').then((m) => m.MIMI_THEME_POP),
    fonts: true,
  },
];

export const PRESET_STORAGE_KEY = 'mimi-docs-preset';
/** El `<style>` del tema elegido. Aparte del de `applyMimiTheme`, que usa la página «Tema». */
export const PRESET_STYLE_ID = 'mimi-docs-preset';
/** El de `applyMimiTheme` (`MIMI_THEME_STYLE_ID`), escrito aquí para no traer el tema a `main`. */
const PAGE_THEME_STYLE_ID = 'mimi-theme';

/** El CSS de un tema, el mismo que escribe `provideMimiTheme`. Vacío en Mimi. */
export async function siteThemeCss(theme: SiteTheme): Promise<string> {
  if (!theme.load) return '';
  const [{ mimiThemeToCss }, preset] = await Promise.all([
    import('@/components/ui/theme/provider'),
    theme.load(),
  ]);
  return mimiThemeToCss(preset);
}

/**
 * El tema de Mimi en todo el sitio (selector del menú «Tema»). «Mimi» es el CSS de la librería, sin
 * nada más; los demás son un `<style>` que se descarga al elegirlos. La vista previa de los Blocks
 * (un `iframe`) y las otras pestañas lo siguen por el evento `storage`.
 */
@Injectable({ providedIn: 'root' })
export class SitePresetService {
  private readonly document = inject(DOCUMENT);
  private readonly window = this.document.defaultView;

  readonly preset = signal<SitePreset>(this.readStored());
  private readonly theme = computed(() => SITE_PRESETS.find((p) => p.id === this.preset())!);
  readonly name = computed(() => this.theme().name);

  constructor() {
    void this.apply();
    this.window?.addEventListener('storage', (event) => {
      if (event.key !== PRESET_STORAGE_KEY) return;
      this.preset.set(this.readStored());
      void this.apply();
    });
  }

  set(preset: SitePreset): Promise<void> {
    this.preset.set(preset);
    try {
      this.window?.localStorage.setItem(PRESET_STORAGE_KEY, preset);
    } catch {
      // Sin acceso a localStorage: la elección dura la sesión.
    }
    return this.apply();
  }

  /** El tema anterior se queda hasta que llega el nuevo: así no se ve Mimi entre los dos. */
  private async apply(): Promise<void> {
    const theme = this.theme();
    if (theme.fonts) requestThemeFonts(this.document, theme.id);
    const css = await siteThemeCss(theme);
    // Mientras llegaba, se pudo elegir otro.
    if (this.theme() !== theme) return;
    let style = this.document.getElementById(PRESET_STYLE_ID);
    if (!css) {
      style?.remove();
      return;
    }
    if (!style) {
      style = this.document.createElement('style');
      style.id = PRESET_STYLE_ID;
      // Antes del tema de la página «Tema», para que sus cambios sigan ganando.
      this.document.head.insertBefore(style, this.document.getElementById(PAGE_THEME_STYLE_ID));
    }
    style.dataset['theme'] = theme.id;
    style.textContent = css;
  }

  private readStored(): SitePreset {
    try {
      const stored = this.window?.localStorage.getItem(PRESET_STORAGE_KEY);
      return SITE_PRESETS.find((p) => p.id === stored)?.id ?? 'mimi';
    } catch {
      return 'mimi';
    }
  }
}
