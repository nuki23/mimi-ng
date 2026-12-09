import { InjectionToken, type Signal, type WritableSignal } from '@angular/core';

/** Lo que las piezas vivas de «Tema» leen y cambian de la página (`ThemePage`). */
export interface ThemeEditor {
  readonly swatches: readonly { value: string; label: string }[];
  readonly radii: readonly { value: string; label: string }[];
  readonly densities: readonly { value: string; label: string }[];
  readonly primary: WritableSignal<string | null>;
  readonly custom: Signal<string>;
  readonly radius: WritableSignal<string | null>;
  readonly density: WritableSignal<string | null>;
  readonly previewMode: WritableSignal<string | null>;
  readonly siteDark: Signal<boolean>;
  readonly previewDark: Signal<boolean>;
  readonly contrast: Signal<unknown>;
  readonly lowContrast: Signal<boolean>;
  readonly ratioText: Signal<string>;
  readonly code: Signal<string>;
  readonly css: Signal<string>;
  pickCustom(event: Event): void;
}

/**
 * El estado de la página «Tema», para sus piezas vivas. Un token (y no la clase de la página):
 * la página importa sus textos, y los textos, las piezas.
 */
export const THEME_EDITOR = new InjectionToken<ThemeEditor>('THEME_EDITOR');
