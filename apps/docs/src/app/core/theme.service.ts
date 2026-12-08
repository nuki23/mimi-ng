import { DOCUMENT, Injectable, computed, inject, signal } from '@angular/core';

export type ThemePreference = 'light' | 'dark';

/** Clave de localStorage. El script de index.html usa la misma. */
export const THEME_STORAGE_KEY = 'mimi-docs-theme';

/**
 * Modo del sitio cuando el usuario no eligió (diseño nuevo, 08/12/2026: oscuro por defecto, sin
 * seguir al sistema). Solo el sitio: los componentes siguen en claro por defecto. El script de
 * index.html usa el mismo valor.
 */
export const SITE_DEFAULT_SCHEME: ThemePreference = 'dark';

/**
 * Modo claro/oscuro del showcase. Sin elección guardada, el del sitio (`SITE_DEFAULT_SCHEME`).
 * La clase .dark en <html> la pone primero el script de index.html (para evitar el parpadeo) y
 * después la mantiene este servicio.
 */
@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly document = inject(DOCUMENT);
  private readonly window = this.document.defaultView;

  /** Elección del usuario; null = la del sitio. */
  readonly preference = signal<ThemePreference | null>(this.readStored());

  readonly isDark = computed(() => (this.preference() ?? SITE_DEFAULT_SCHEME) === 'dark');

  private readonly init = this.applyClass();

  toggle(): void {
    this.setPreference(this.isDark() ? 'light' : 'dark');
  }

  setPreference(preference: ThemePreference): void {
    this.preference.set(preference);
    try {
      this.window?.localStorage.setItem(THEME_STORAGE_KEY, preference);
    } catch {
      // Sin acceso a localStorage (modo privado, cookies bloqueadas): la elección dura la sesión.
    }
    this.applyClass();
  }

  private applyClass(): true {
    this.document.documentElement.classList.toggle('dark', this.isDark());
    return true;
  }

  private readStored(): ThemePreference | null {
    try {
      const value = this.window?.localStorage.getItem(THEME_STORAGE_KEY);
      return value === 'light' || value === 'dark' ? value : null;
    } catch {
      return null;
    }
  }
}
