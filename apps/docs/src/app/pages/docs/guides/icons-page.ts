import { ChangeDetectionStrategy, Component } from '@angular/core';
import { GuidePageView } from '../../../guide-page/guide-page';
import { ICONS_GUIDE } from './icons.guide';

@Component({
  selector: 'app-icons-page',
  imports: [GuidePageView],
  template: '<app-guide-page [page]="page" />',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class IconsPage {
  protected readonly page = ICONS_GUIDE;
}
