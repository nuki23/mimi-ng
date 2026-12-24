import {
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  DestroyRef,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { filter } from 'rxjs';
import { MimiSheetImports } from '@/components/ui/sheet';
import { SitePresetService } from '../core/site-preset.service';
import { LANGUAGES, SITE_LOCALE, type SiteLocale } from '../i18n/locale';
import { SiteLocaleService } from '../i18n/site-locale.service';
import { SITE } from '../site';
import { DOCS_NAV } from './docs-nav';
import { DocsSidebar } from './docs-sidebar';
import { SiteIconButton } from './icon-button';
import { MobileNavService } from './mobile-nav.service';
import { NavPill, navLinkStyles } from './nav-pill';
import { injectShellText } from './shell-text';
import { SITE_SECTIONS, siteSection } from './site-sections';

/**
 * El menú del sitio en pantallas menores a lg: el Sheet de Mimi desde la izquierda (M.50). El foco
 * atrapado y devuelto, Escape, el fondo, el scroll bloqueado y la animación son los de Sheet; aquí
 * solo el contenido y cuándo se cierra (al elegir un enlace, al navegar y al llegar a lg). Va en un
 * chunk diferido (`@defer` en `app.html`): Sheet trae el cdk y `tailwind-merge`, y la barra lateral,
 * DOCS_NAV, que no van en `main` (M.13 y M.25).
 */
@Component({
  selector: 'app-mobile-nav',
  imports: [DocsSidebar, MimiSheetImports, NavPill, SiteIconButton, RouterLink],
  templateUrl: './mobile-nav.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MobileNav {
  protected readonly nav = inject(MobileNavService);
  /** La navegación principal de la cabecera (Docs · Componentes · Blocks) y GitHub. */
  protected readonly links = SITE_SECTIONS;
  /** Sin las listas de componentes y de Blocks: ya están arriba, en la navegación principal. */
  protected readonly sections = DOCS_NAV.filter((section) => section.kind !== 'index');
  protected readonly site = SITE;
  protected readonly t = injectShellText();
  protected readonly linkClass = `flex min-h-11 items-center px-3 text-[0.9375rem] font-medium ${navLinkStyles}`;
  protected readonly preset = inject(SitePresetService).preset;
  protected readonly locale = inject(SITE_LOCALE);
  /** Cada idioma con su nombre en ese idioma. */
  protected readonly languages = LANGUAGES;
  private readonly siteLocale = inject(SiteLocaleService);

  /** La sección de la página, como en la cabecera. */
  protected readonly section = signal(siteSection(inject(Router).url));

  constructor() {
    inject(Router)
      .events.pipe(
        filter((event) => event instanceof NavigationEnd),
        takeUntilDestroyed(),
      )
      .subscribe((event) => {
        this.nav.close();
        this.section.set(siteSection(event.urlAfterRedirects));
      });

    // Desde lg está la barra lateral de siempre: si el menú estaba abierto (al girar), se cierra.
    const media = inject(DOCUMENT).defaultView?.matchMedia?.('(min-width: 64rem)');
    const onChange = (event: MediaQueryListEvent) => {
      if (event.matches) this.nav.close();
    };
    media?.addEventListener('change', onChange);
    inject(DestroyRef).onDestroy(() => {
      media?.removeEventListener('change', onChange);
      this.nav.close();
    });
  }

  protected switchTo(locale: SiteLocale): void {
    this.siteLocale.switchTo(locale);
  }

  /** Elegir un enlace cierra ya, sin esperar a que llegue la página (también si es la misma). */
  protected onClick(event: MouseEvent): void {
    if ((event.target as Element).closest('a')) this.nav.close();
  }
}
