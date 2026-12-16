import {
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  DestroyRef,
  type ElementRef,
  effect,
  PendingTasks,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { filter } from 'rxjs';
import { LANGUAGES, SITE_LOCALE, type SiteLocale } from '../i18n/locale';
import { SiteLocaleService } from '../i18n/site-locale.service';
import { SITE } from '../site';
import type { DocsNavSection } from './docs-nav';
import { DocsSidebar } from './docs-sidebar';
import { SiteIconButton } from './icon-button';
import { MobileNavService } from './mobile-nav.service';
import { injectShellText } from './shell-text';
import { SITE_SECTIONS, siteSection } from './site-sections';

/**
 * Panel de navegación para pantallas menores a lg. Es un <dialog> modal nativo: el resto de
 * la página queda inerte (el foco no sale del panel), Escape lo cierra y el foco vuelve al
 * botón que lo abrió. También se cierra con un clic en el fondo o al navegar. Mientras está
 * abierto, la página no hace scroll. Las secciones de la barra lateral (DOCS_NAV) se cargan con
 * import() al abrirlo la primera vez, para que no vayan en main (M.13). Con `@defer` el
 * optimizador de chunks juntaba el chunk compartido del framework dentro de main (medido).
 */
@Component({
  selector: 'app-mobile-nav',
  imports: [DocsSidebar, SiteIconButton, RouterLink],
  templateUrl: './mobile-nav.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MobileNav {
  protected readonly nav = inject(MobileNavService);
  /** La navegación principal de la cabecera (Docs · Componentes · Blocks) y GitHub. */
  protected readonly links = SITE_SECTIONS;
  protected readonly site = SITE;
  protected readonly t = injectShellText();
  protected readonly locale = inject(SITE_LOCALE);
  /** Cada idioma con su nombre en ese idioma. */
  protected readonly languages = LANGUAGES;
  private readonly document = inject(DOCUMENT);

  private readonly siteLocale = inject(SiteLocaleService);

  protected switchTo(locale: SiteLocale): void {
    this.siteLocale.switchTo(locale);
  }
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  /** Secciones de la navegación; null hasta la primera apertura. */
  protected readonly sections = signal<DocsNavSection[] | null>(null);

  private readonly pendingTasks = inject(PendingTasks);

  private readonly loadSections = effect(() => {
    if (!this.nav.isOpen() || this.sections() !== null) return;
    // PendingTasks: la app no queda «estable» hasta que llegan (whenStable en las pruebas).
    void this.pendingTasks.run(async () => {
      const { DOCS_NAV } = await import('./docs-nav');
      this.sections.set(DOCS_NAV);
    });
  });

  /** overflow que tenía <html> antes de abrir; null = no está bloqueado. */
  private previousOverflow: string | null = null;

  private readonly syncDialog = effect(() => {
    const dialog = this.dialog().nativeElement;
    if (this.nav.isOpen()) {
      this.lockScroll();
      if (!dialog.open) {
        if (typeof dialog.showModal === 'function') dialog.showModal();
        else dialog.setAttribute('open', '');
      }
    } else {
      if (dialog.open) {
        if (typeof dialog.close === 'function') dialog.close();
        else dialog.removeAttribute('open');
      }
      this.unlockScroll();
    }
  });

  /** La sección de la página, como en la cabecera. */
  protected readonly section = signal(siteSection(inject(Router).url));

  private readonly onNavigation = inject(Router)
    .events.pipe(
      filter((event) => event instanceof NavigationEnd),
      takeUntilDestroyed(),
    )
    .subscribe((event) => {
      this.nav.close();
      this.section.set(siteSection(event.urlAfterRedirects));
    });

  /** Desde lg el panel se oculta (lg:hidden): si estaba abierto, se cierra para no dejar la página inerte. */
  private readonly closeOnDesktop = (() => {
    const media = this.document.defaultView?.matchMedia?.('(min-width: 64rem)');
    const onChange = (event: MediaQueryListEvent) => {
      if (event.matches) this.nav.close();
    };
    media?.addEventListener('change', onChange);
    return () => media?.removeEventListener('change', onChange);
  })();

  private readonly restoreOnDestroy = inject(DestroyRef).onDestroy(() => {
    this.closeOnDesktop();
    this.unlockScroll();
    this.nav.close();
  });

  /** Clic en el fondo: el objetivo es el propio <dialog>, no el panel que lleva dentro. */
  protected onDialogClick(event: MouseEvent): void {
    if (event.target === this.dialog().nativeElement) this.nav.close();
  }

  private lockScroll(): void {
    if (this.previousOverflow !== null) return;
    const html = this.document.documentElement;
    this.previousOverflow = html.style.overflow;
    html.style.overflow = 'hidden';
  }

  private unlockScroll(): void {
    if (this.previousOverflow === null) return;
    this.document.documentElement.style.overflow = this.previousOverflow;
    this.previousOverflow = null;
  }
}
