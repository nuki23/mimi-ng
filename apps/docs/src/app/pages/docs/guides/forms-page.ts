import { ChangeDetectionStrategy, Component } from '@angular/core';
import { GuidePageView } from '../../../guide-page/guide-page';
import { injectLocalized } from '../../../i18n/localized';
import { FORMS_EN } from './forms.en';
import { FORMS_ES } from './forms.es';

/** La guía «Formularios» (G5.13): la configuración está en forms.es.ts (plantilla de guías). */
@Component({
  selector: 'app-forms-page',
  imports: [GuidePageView],
  template: '<app-guide-page [page]="page" />',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FormsPage {
  protected readonly page = injectLocalized(FORMS_ES, FORMS_EN);
}
