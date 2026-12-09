import { ChangeDetectionStrategy, Component } from '@angular/core';
import { GuidePageView } from '../../../guide-page/guide-page';
import { CUSTOMIZATION_ES } from './customization.es';

@Component({
  selector: 'app-customization-page',
  imports: [GuidePageView],
  template: '<app-guide-page [page]="page" />',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CustomizationPage {
  protected readonly page = CUSTOMIZATION_ES;
}
