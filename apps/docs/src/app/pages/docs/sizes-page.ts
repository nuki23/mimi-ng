import { ChangeDetectionStrategy, Component } from '@angular/core';
import { GuidePageView } from '../../guide-page/guide-page';
import { injectLocalized } from '../../i18n/localized';
import { SIZES_EN } from './guides/sizes.en';
import { SIZES_ES } from './guides/sizes.es';

/** Tamaños (R.1 y R.8), con la plantilla nueva de guía (1.0-20). Los textos, en `guides/sizes.es.ts`. */
@Component({
  selector: 'app-sizes-page',
  imports: [GuidePageView],
  template: '<app-guide-page [page]="page" />',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SizesPage {
  protected readonly page = injectLocalized(SIZES_ES, SIZES_EN);
}
