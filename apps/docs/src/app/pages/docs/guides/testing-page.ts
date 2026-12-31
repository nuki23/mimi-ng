import { ChangeDetectionStrategy, Component } from '@angular/core';
import { GuidePageView } from '../../../guide-page/guide-page';
import { injectLocalized } from '../../../i18n/localized';
import { TESTING_EN } from './testing.en';
import { TESTING_ES } from './testing.es';

@Component({
  selector: 'app-testing-page',
  imports: [GuidePageView],
  template: '<app-guide-page [page]="page" />',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TestingPage {
  protected readonly page = injectLocalized(TESTING_ES, TESTING_EN);
}
