import { ChangeDetectionStrategy, Component, effect, input, isDevMode } from '@angular/core';
import { DocPageV2View } from './doc-page-v2';
import { validateDocPage } from './doc-page.rules';
import type { DocPage } from './doc-page.types';

/**
 * La página de un componente (`docs/spec/plantilla-pagina.md`). Pinta la configuración `DocPage`
 * con la plantilla de componente (1.0-20; `doc-page-v2.html`), con el orden, los nombres y los
 * `id` fijos: las páginas no escriben encabezados. En desarrollo, avisa en la consola de lo que
 * no cumple (`validateDocPage`).
 */
@Component({
  selector: 'app-doc-page',
  imports: [DocPageV2View],
  template: '<app-doc-page-v2 [page]="page()" />',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DocPageView {
  readonly page = input.required<DocPage>();

  constructor() {
    effect(() => {
      if (!isDevMode()) return;
      const page = this.page();
      for (const error of validateDocPage(page)) console.warn(`[Mimi docs] ${page.name}: ${error}`);
    });
  }
}
