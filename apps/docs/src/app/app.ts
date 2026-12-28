import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  DOCUMENT,
  type ElementRef,
  Injector,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { Location } from '@angular/common';
import { NavigationEnd, NavigationError, Router, RouterOutlet } from '@angular/router';
import { assetRecovery } from './core/asset-recovery';
import { SitePresetService } from './core/site-preset.service';
import { MobileNav } from './layout/mobile-nav';
import { MobileNavService } from './layout/mobile-nav.service';
import { SiteHeader } from './layout/site-header';
import { SiteNotice } from './layout/site-notice';
import { injectShellText } from './layout/shell-text';

/** Rutas que se muestran sin el shell del sitio (la vista previa de los Blocks, B.1-g). */
const isPreview = (url: string) => url.startsWith('/preview/');

@Component({
  imports: [RouterOutlet, SiteNotice, SiteHeader, MobileNav],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {
  private readonly main = viewChild<ElementRef<HTMLElement>>('main');
  protected readonly skipText = injectShellText().skip;
  protected readonly mobileNav = inject(MobileNavService);

  /**
   * Sin el header ni el menú. Empieza con la URL del documento (antes de la primera navegación
   * el router todavía no la tiene), para que el iframe no pinte el shell ni un instante.
   */
  protected readonly preview = signal(
    isPreview(inject(DOCUMENT).defaultView?.location.pathname ?? ''),
  );

  protected readonly loadingText = injectShellText().loading;
  /** La navegación en curso: la barra de carga (M.44; el retraso y el movimiento, en app.css). */
  protected readonly navigation = inject(Router).currentNavigation;

  constructor() {
    // El tema elegido, también en la vista previa de los Blocks, que no tiene cabecera.
    inject(SitePresetService);
    const injector = inject(Injector);
    const destroyRef = inject(DestroyRef);
    const location = inject(Location);
    let preload = true;
    inject(Router).events.subscribe((event) => {
      if (event instanceof NavigationError) {
        assetRecovery?.failed(event.error, location.prepareExternalUrl(event.url));
      }
      if (!(event instanceof NavigationEnd)) return;
      assetRecovery?.started();
      this.preview.set(isPreview(event.urlAfterRedirects));
      if (!preload || this.preview()) return;
      // Con la primera página ya pintada, la precarga de las demás (M.44), en su propio archivo.
      preload = false;
      setTimeout(
        () => void import('./core/route-preload').then((m) => m.preloadSite(injector, destroyRef)),
        500,
      );
    });
  }

  /** El enlace no usa href="#contenido": con <base href="/"> navegaría a la raíz. */
  protected skipToContent(event: Event): void {
    event.preventDefault();
    const main = this.main()?.nativeElement;
    if (!main) return;
    // En la documentación, al contenido y no al menú lateral, que también está en <main> (M.37).
    (main.querySelector<HTMLElement>('[data-page-content]') ?? main).focus();
    main.scrollIntoView();
  }
}
