import { ChangeDetectionStrategy, Component } from '@angular/core';
import { DocPageView } from '../../../../doc-page/doc-page';
import { injectLocalized } from '../../../../i18n/localized';
import { SEPARATOR_PAGE } from './separator.page';
import { SEPARATOR_PAGE_EN } from './separator.page.en';

/** Documentación de Separator: la configuración está en separator.page.ts (plantilla de página). */
@Component({
  selector: 'app-separator-page',
  imports: [DocPageView],
  template: '<app-doc-page [page]="page" />',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SeparatorPage {
  protected readonly page = injectLocalized(SEPARATOR_PAGE, SEPARATOR_PAGE_EN);
}
