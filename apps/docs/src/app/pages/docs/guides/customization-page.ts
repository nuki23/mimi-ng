import { ChangeDetectionStrategy, Component } from '@angular/core';
import { GuidePageView } from '../../../guide-page/guide-page';
import { CUSTOMIZATION_GUIDE } from './customization.guide';

@Component({
  selector: 'app-customization-page',
  imports: [GuidePageView],
  template: '<app-guide-page [page]="page" />',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CustomizationPage {
  protected readonly page = CUSTOMIZATION_GUIDE;
}
