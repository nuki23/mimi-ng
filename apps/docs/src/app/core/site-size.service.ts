import { DOCUMENT, Injectable, inject, signal } from '@angular/core';
import type { MimiSize, MimiSizeContext } from '@/components/ui/utils/size';

/** Clave de localStorage. El script de index.html usa la misma. */
export const SIZE_STORAGE_KEY = 'mimi-docs-size';

/** Tamaño del sitio por defecto (diseño nuevo, 08/12/2026): `sm`. Los componentes siguen en `md`. */
export const SITE_DEFAULT_SIZE: MimiSize = 'sm';

const isSize = (value: unknown): value is MimiSize =>
  value === 'sm' || value === 'md' || value === 'lg';

/**
 * Tamaño de los componentes en todo el sitio (selector «sm · md · lg» del menú «Tema»). Usa el
 * mecanismo de Mimi para un contenedor (`mimiSize`): `data-size` en `<html>`, que la escala del
 * tema (`[data-size]`) baja por la cascada a todo lo que no fija su tamaño (también a los overlays,
 * que se pintan fuera de la app), y este servicio como `MIMI_SIZE` en la raíz (`app.config.ts`),
 * para los componentes que leen el tamaño en código. El atributo lo pone primero el script de
 * index.html (sin parpadeo) y después lo mantiene este servicio.
 */
@Injectable({ providedIn: 'root' })
export class SiteSizeService implements MimiSizeContext {
  private readonly document = inject(DOCUMENT);
  private readonly window = this.document.defaultView;

  readonly size = signal<MimiSize>(this.readStored() ?? SITE_DEFAULT_SIZE);

  private readonly init = this.apply();

  set(size: MimiSize): void {
    this.size.set(size);
    try {
      this.window?.localStorage.setItem(SIZE_STORAGE_KEY, size);
    } catch {
      // Sin acceso a localStorage: la elección dura la sesión.
    }
    this.apply();
  }

  private apply(): true {
    this.document.documentElement.setAttribute('data-size', this.size());
    return true;
  }

  private readStored(): MimiSize | null {
    try {
      const value = this.window?.localStorage.getItem(SIZE_STORAGE_KEY);
      return isSize(value) ? value : null;
    } catch {
      return null;
    }
  }
}
