import { ChangeDetectionStrategy, Component } from '@angular/core';
import { GuidePageView } from '../../../guide-page/guide-page';
import { injectLocalized } from '../../../i18n/localized';
import { COMPONENTS_EN, COMPONENTS_ES } from './catalog.pages';

/** La lista de componentes, por categoría. */
@Component({
  selector: 'app-components-page',
  imports: [GuidePageView],
  template: '<app-guide-page [page]="page" />',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ComponentsPage {
  protected readonly page = injectLocalized(COMPONENTS_ES, COMPONENTS_EN);
}
