import { ChangeDetectionStrategy, Component } from '@angular/core';
import { DocPageView } from '../../../../doc-page/doc-page';
import { injectLocalized } from '../../../../i18n/localized';
import { BADGE_PAGE } from './badge.page';
import { BADGE_PAGE_EN } from './badge.page.en';

/** Documentación de Badge: la configuración está en badge.page.ts (plantilla de página). */
@Component({
  selector: 'app-badge-page',
  imports: [DocPageView],
  template: '<app-doc-page [page]="page" />',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BadgePage {
  protected readonly page = injectLocalized(BADGE_PAGE, BADGE_PAGE_EN);
}
