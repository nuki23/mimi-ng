import { ChangeDetectionStrategy, Component } from '@angular/core';
import { DocPageView } from '../../../../doc-page/doc-page';
import { injectLocalized } from '../../../../i18n/localized';
import { SCROLL_AREA_PAGE } from './scroll-area.page';
import { SCROLL_AREA_PAGE_EN } from './scroll-area.page.en';

/** Documentación de Scroll Area: la configuración está en scroll-area.page.ts (plantilla de página). */
@Component({
  selector: 'app-scroll-area-page',
  imports: [DocPageView],
  template: '<app-doc-page [page]="page" />',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ScrollAreaPage {
  protected readonly page = injectLocalized(SCROLL_AREA_PAGE, SCROLL_AREA_PAGE_EN);
}
