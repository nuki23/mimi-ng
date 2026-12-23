import { DOCUMENT, Injectable, computed, inject, signal } from '@angular/core';

export type SitePreset = 'mimi' | 'simple';

/** Los temas del sitio, en el orden del menú «Tema». Los otros llegan con la 1.0-21. */
export const SITE_PRESETS: readonly { readonly id: SitePreset; readonly name: string }[] = [
  { id: 'mimi', name: 'Mimi' },
  { id: 'simple', name: 'Simple' },
];

export const PRESET_STORAGE_KEY = 'mimi-docs-preset';
/** El `<style>` del tema elegido. Aparte del de `applyMimiTheme`, que usa la página «Tema». */
export const PRESET_STYLE_ID = 'mimi-docs-preset';
/** El de `applyMimiTheme` (`MIMI_THEME_STYLE_ID`), escrito aquí para no traer el tema a `main`. */
const PAGE_THEME_STYLE_ID = 'mimi-theme';

/**
 * El tema de Mimi en todo el sitio (selector del menú «Tema»). «Mimi» es el CSS de la librería, sin
 * nada más; «Simple» es un `<style>` que se descarga al elegirlo. La vista previa de los Blocks (un
 * `iframe`) y las otras pestañas lo siguen por el evento `storage`.
 */
@Injectable({ providedIn: 'root' })
export class SitePresetService {
  private readonly document = inject(DOCUMENT);
  private readonly window = this.document.defaultView;

  readonly preset = signal<SitePreset>(this.readStored());
  readonly name = computed(() => SITE_PRESETS.find((p) => p.id === this.preset())!.name);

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

  private async apply(): Promise<void> {
    if (this.preset() === 'simple') {
      const { SIMPLE_THEME_CSS } = await import('./simple-theme');
      // Mientras llegaba, se pudo volver a «Mimi» o aplicar ya.
      if (this.preset() !== 'simple' || this.document.getElementById(PRESET_STYLE_ID)) return;
      const style = this.document.createElement('style');
      style.id = PRESET_STYLE_ID;
      style.textContent = SIMPLE_THEME_CSS;
      // Antes del tema de la página «Tema», para que sus cambios sigan ganando.
      this.document.head.insertBefore(style, this.document.getElementById(PAGE_THEME_STYLE_ID));
    } else {
      this.document.getElementById(PRESET_STYLE_ID)?.remove();
    }
  }

  private readStored(): SitePreset {
    try {
      return this.window?.localStorage.getItem(PRESET_STORAGE_KEY) === 'simple' ? 'simple' : 'mimi';
    } catch {
      return 'mimi';
    }
  }
}
