import { ChangeDetectionStrategy, Component, DOCUMENT, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { filter, map } from 'rxjs';
import { SitePresetService } from '../core/site-preset.service';
import { SiteSizeService } from '../core/site-size.service';
import { ThemeService } from '../core/theme.service';
import { SITE } from '../site';
import { SiteIconButton } from './icon-button';
import { MobileNavService } from './mobile-nav.service';
import { injectShellText } from './shell-text';
import { SiteHeaderMenus } from './site-header-menus';
import { SiteSearch } from './site-search';
import { SEARCH_FIELD_CLASSES, shortcutLabel } from './site-search-trigger';
import { SITE_SECTIONS, siteSection } from './site-sections';

/**
 * Cabecera fija del sitio (diseño nuevo, 08/12/2026; D11): el símbolo y la versión, la navegación
 * Docs · Componentes · Blocks (5.10), y a la derecha el buscador, Idioma y Tema (en diferido), el
 * modo y GitHub. En el teléfono: buscar, Tema, modo y el menú (44 px). Sus botones usan `appIconBtn` (el aspecto de Button
 * sin Button ni `tailwind-merge`, para que no vayan en `main`; M.25).
 */
@Component({
  selector: 'app-site-header',
  imports: [RouterLink, SiteIconButton, SiteHeaderMenus, SiteSearch],
  templateUrl: './site-header.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SiteHeader {
  protected readonly theme = inject(ThemeService);
  protected readonly preset = inject(SitePresetService);
  protected readonly mobileNav = inject(MobileNavService);
  protected readonly site = SITE;
  protected readonly links = SITE_SECTIONS;
  protected readonly t = injectShellText();
  /** El campo del buscador mientras carga (el mismo que pinta `app-site-search`). */
  protected readonly searchField = SEARCH_FIELD_CLASSES;
  protected readonly shortcut = shortcutLabel(inject(DOCUMENT).defaultView?.navigator.platform);
  // Pone el data-size de <html> al día con lo guardado (el script de index.html ya lo puso).
  protected readonly siteSize = inject(SiteSizeService);

  private readonly router = inject(Router);
  private readonly url = toSignal(
    this.router.events.pipe(
      filter((event) => event instanceof NavigationEnd),
      map((event) => event.urlAfterRedirects),
    ),
    { initialValue: this.router.url },
  );

  /** La sección de la navegación principal en la que está la página. */
  protected readonly section = computed(() => siteSection(this.url()));
}
