import { DOCUMENT, Injectable, inject } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';
import { SITE_LOCALE, SITE_LOCALES, type SiteLocale, localizedPath, switchLocale } from './locale';

/** La dirección del sitio, para los hreflang (los buscadores piden URLs absolutas). */
const ORIGIN = 'https://ng.mimiworks.dev';

/**
 * El idioma en la página (1.0-22): `<html lang>` y, en cada navegación, los
 * `<link rel="alternate" hreflang>` a la misma página en los dos idiomas (y `x-default`, el
 * español). Va en `main`: sin textos.
 */
@Injectable({ providedIn: 'root' })
export class SiteLocaleService {
  private readonly document = inject(DOCUMENT);
  private readonly router = inject(Router);
  readonly locale = inject(SITE_LOCALE);

  start(): void {
    this.document.documentElement.lang = this.locale;
    this.router.events
      .pipe(filter((event) => event instanceof NavigationEnd))
      .subscribe(() => this.updateAlternates(this.router.url));
  }

  /** Abre esta página en otro idioma y lo recuerda (el selector de la cabecera y del teléfono). */
  switchTo(locale: SiteLocale): void {
    if (locale !== this.locale) switchLocale(this.document, locale);
  }

  /** Los hreflang de una ruta del router (`/docs/x`, sin el prefijo del idioma). */
  updateAlternates(url: string): void {
    const path = url.split(/[?#]/)[0];
    const head = this.document.head;
    head.querySelectorAll('link[rel="alternate"][hreflang]').forEach((link) => link.remove());
    const entries: [string, string][] = [
      ...SITE_LOCALES.map((locale): [string, string] => [locale, localizedPath(path, locale)]),
      ['x-default', path],
    ];
    for (const [hreflang, href] of entries) {
      const link = this.document.createElement('link');
      link.rel = 'alternate';
      link.hreflang = hreflang;
      link.href = ORIGIN + href;
      head.appendChild(link);
    }
  }
}
