import { ChangeDetectionStrategy, Component } from '@angular/core';
import { GuidePageView } from '../../guide-page/guide-page';
import { injectLocalized } from '../../i18n/localized';
import { FOUNDATIONS_EN } from './guides/foundations.en';
import { FOUNDATIONS_ES } from './guides/foundations.es';

/** Fundamentos, con la plantilla nueva de guía (1.0-20). Los textos, en `guides/foundations.es.ts`. */
@Component({
  selector: 'app-foundations-page',
  imports: [GuidePageView],
  template: '<app-guide-page [page]="page" />',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FoundationsPage {
  protected readonly page = injectLocalized(FOUNDATIONS_ES, FOUNDATIONS_EN);
}
