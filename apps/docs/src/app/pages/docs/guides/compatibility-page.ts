import { ChangeDetectionStrategy, Component } from '@angular/core';
import { GuidePageView } from '../../../guide-page/guide-page';
import { COMPATIBILITY_GUIDE } from './compatibility.guide';

@Component({
  selector: 'app-compatibility-page',
  imports: [GuidePageView],
  template: '<app-guide-page [page]="page" />',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CompatibilityPage {
  protected readonly page = COMPATIBILITY_GUIDE;
}
