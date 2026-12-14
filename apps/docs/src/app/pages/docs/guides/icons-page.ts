import { ChangeDetectionStrategy, Component } from '@angular/core';
import { GuidePageView } from '../../../guide-page/guide-page';
import { injectLocalized } from '../../../i18n/localized';
import { ICONS_EN } from './icons.en';
import { ICONS_ES } from './icons.es';

@Component({
  selector: 'app-icons-page',
  imports: [GuidePageView],
  template: '<app-guide-page [page]="page" />',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class IconsPage {
  protected readonly page = injectLocalized(ICONS_ES, ICONS_EN);
}
