import { ChangeDetectionStrategy, Component } from '@angular/core';
import { MIMI_RATING_TEXT_ES, provideMimiRatingText } from '@/components/ui/rating';
import { DocPageView } from '../../../../doc-page/doc-page';
import { injectLocalized } from '../../../../i18n/localized';
import { RATING_PAGE } from './rating.page';
import { RATING_PAGE_EN } from './rating.page.en';

/** Documentación de Rating: la configuración está en rating.page.ts (plantilla de página). */
@Component({
  selector: 'app-rating-page',
  imports: [DocPageView],
  // Los textos de Rating están en inglés por defecto; este sitio usa el español (como Date Picker).
  providers: [provideMimiRatingText(MIMI_RATING_TEXT_ES)],
  template: '<app-doc-page [page]="page" />',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RatingPage {
  protected readonly page = injectLocalized(RATING_PAGE, RATING_PAGE_EN);
}
