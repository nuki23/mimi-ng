import { ChangeDetectionStrategy, Component } from '@angular/core';
import { DocPageView } from '../../../../doc-page/doc-page';
import { injectLocalized } from '../../../../i18n/localized';
import { RADIO_GROUP_PAGE } from './radio-group.page';
import { RADIO_GROUP_PAGE_EN } from './radio-group.page.en';

/** Documentación de Radio Group: la configuración está en radio-group.page.ts (plantilla de página). */
@Component({
  selector: 'app-radio-group-page',
  imports: [DocPageView],
  template: '<app-doc-page [page]="page" />',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RadioGroupPage {
  protected readonly page = injectLocalized(RADIO_GROUP_PAGE, RADIO_GROUP_PAGE_EN);
}
