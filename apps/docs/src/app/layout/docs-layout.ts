import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter, map } from 'rxjs';
import { injectSiteText } from '../i18n/site-text';
import { docsNavFor, findDocsNavEntry } from './docs-nav';
import { pageResources } from './page-resources';
import { DocsSidebar } from './docs-sidebar';
import { DocsToc } from './docs-toc';

/**
 * Layout de la documentación: menú lateral, contenido y «En esta página» con «Recursos» (spec,
 * sección 10; plantilla de 1.0-20). Las páginas llevan su propia cabecera, con las flechas: sin
 * migas.
 */
@Component({
  selector: 'app-docs-layout',
  imports: [RouterOutlet, DocsSidebar, DocsToc],
  templateUrl: './docs-layout.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DocsLayout {
  private readonly router = inject(Router);

  private readonly url = toSignal(
    this.router.events.pipe(
      filter((event) => event instanceof NavigationEnd),
      map((event) => event.urlAfterRedirects),
    ),
    { initialValue: this.router.url },
  );

  /** El menú de la página: el de los Blocks en sus páginas; el de la documentación en el resto. */
  protected readonly nav = computed(() => docsNavFor(this.url()));
  /** Las listas de componentes y de Blocks. */
  protected readonly wide = computed(() => findDocsNavEntry(this.url())?.section.kind === 'index');
  private readonly links = injectSiteText().toc.links;
  protected readonly resources = computed(() => pageResources(this.url(), this.links));
}
