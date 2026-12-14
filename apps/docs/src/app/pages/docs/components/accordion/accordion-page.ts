import { ChangeDetectionStrategy, Component } from '@angular/core';
import { DocPageView } from '../../../../doc-page/doc-page';
import { injectLocalized } from '../../../../i18n/localized';
import { ACCORDION_PAGE } from './accordion.page';
import { ACCORDION_PAGE_EN } from './accordion.page.en';

/** Documentación de Accordion: la configuración está en accordion.page.ts (plantilla de página). */
@Component({
  selector: 'app-accordion-page',
  imports: [DocPageView],
  template: '<app-doc-page [page]="page" />',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AccordionPage {
  protected readonly page = injectLocalized(ACCORDION_PAGE, ACCORDION_PAGE_EN);
}
