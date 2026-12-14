import { ChangeDetectionStrategy, Component } from '@angular/core';
import { GuidePageView } from '../../../guide-page/guide-page';
import { injectLocalized } from '../../../i18n/localized';
import { CUSTOMIZATION_EN } from './customization.en';
import { CUSTOMIZATION_ES } from './customization.es';

@Component({
  selector: 'app-customization-page',
  imports: [GuidePageView],
  template: '<app-guide-page [page]="page" />',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CustomizationPage {
  protected readonly page = injectLocalized(CUSTOMIZATION_ES, CUSTOMIZATION_EN);
}
