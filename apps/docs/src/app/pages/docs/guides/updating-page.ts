import { ChangeDetectionStrategy, Component } from '@angular/core';
import { GuidePageView } from '../../../guide-page/guide-page';
import { injectLocalized } from '../../../i18n/localized';
import { UPDATING_EN } from './updating.en';
import { UPDATING_ES } from './updating.es';

@Component({
  selector: 'app-updating-page',
  imports: [GuidePageView],
  template: '<app-guide-page [page]="page" />',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UpdatingPage {
  protected readonly page = injectLocalized(UPDATING_ES, UPDATING_EN);
}
