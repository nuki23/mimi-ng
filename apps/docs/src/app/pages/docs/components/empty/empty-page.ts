import { ChangeDetectionStrategy, Component } from '@angular/core';
import { DocPageView } from '../../../../doc-page/doc-page';
import { injectLocalized } from '../../../../i18n/localized';
import { EMPTY_PAGE } from './empty.page';
import { EMPTY_PAGE_EN } from './empty.page.en';

/** Documentación de Empty: la configuración está en empty.page.ts (plantilla de página). */
@Component({
  selector: 'app-empty-page',
  imports: [DocPageView],
  template: '<app-doc-page [page]="page" />',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EmptyPage {
  protected readonly page = injectLocalized(EMPTY_PAGE, EMPTY_PAGE_EN);
}
