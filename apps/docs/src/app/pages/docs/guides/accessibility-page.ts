import { ChangeDetectionStrategy, Component } from '@angular/core';
import { GuidePageView } from '../../../guide-page/guide-page';
import { ACCESSIBILITY_GUIDE } from './accessibility.guide';

@Component({
  selector: 'app-accessibility-page',
  imports: [GuidePageView],
  template: '<app-guide-page [page]="page" />',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AccessibilityPage {
  protected readonly page = ACCESSIBILITY_GUIDE;
}
