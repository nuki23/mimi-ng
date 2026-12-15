import { ChangeDetectionStrategy, Component } from '@angular/core';
import { DocPageView } from '../../../../doc-page/doc-page';
import { injectLocalized } from '../../../../i18n/localized';
import { BUTTON_GROUP_PAGE } from './button-group.page';
import { BUTTON_GROUP_PAGE_EN } from './button-group.page.en';

/** Documentación de Button Group: la configuración está en button-group.page.ts (plantilla de página). */
@Component({
  selector: 'app-button-group-page',
  imports: [DocPageView],
  template: '<app-doc-page [page]="page" />',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ButtonGroupPage {
  protected readonly page = injectLocalized(BUTTON_GROUP_PAGE, BUTTON_GROUP_PAGE_EN);
}
