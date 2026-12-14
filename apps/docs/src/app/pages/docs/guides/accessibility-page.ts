import { ChangeDetectionStrategy, Component } from '@angular/core';
import { GuidePageView } from '../../../guide-page/guide-page';
import { injectLocalized } from '../../../i18n/localized';
import { ACCESSIBILITY_EN } from './accessibility.en';
import { ACCESSIBILITY_ES } from './accessibility.es';

@Component({
  selector: 'app-accessibility-page',
  imports: [GuidePageView],
  template: '<app-guide-page [page]="page" />',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AccessibilityPage {
  protected readonly page = injectLocalized(ACCESSIBILITY_ES, ACCESSIBILITY_EN);
}
