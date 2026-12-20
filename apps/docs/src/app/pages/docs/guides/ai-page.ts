import { ChangeDetectionStrategy, Component } from '@angular/core';
import { GuidePageView } from '../../../guide-page/guide-page';
import { injectLocalized } from '../../../i18n/localized';
import { AI_EN } from './ai.en';
import { AI_ES } from './ai.es';

@Component({
  selector: 'app-ai-page',
  imports: [GuidePageView],
  template: '<app-guide-page [page]="page" />',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AiPage {
  protected readonly page = injectLocalized(AI_ES, AI_EN);
}
