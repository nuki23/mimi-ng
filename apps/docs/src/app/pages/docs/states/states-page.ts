import { ChangeDetectionStrategy, Component } from '@angular/core';
import { GuidePageView } from '../../../guide-page/guide-page';
import { injectLocalized } from '../../../i18n/localized';
import { STATES_EN } from './states.en';
import { STATES_ES } from './states.es';

export { ROWS, ROWS_EN, STATES } from './states-grid';

/** Estados, con la plantilla nueva de guía (1.0-20). Los textos, en `states.es.ts`. */
@Component({
  selector: 'app-states-page',
  imports: [GuidePageView],
  template: '<app-guide-page [page]="page" />',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StatesPage {
  protected readonly page = injectLocalized(STATES_ES, STATES_EN);
}
