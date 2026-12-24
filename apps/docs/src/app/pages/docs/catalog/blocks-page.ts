import { ChangeDetectionStrategy, Component } from '@angular/core';
import { GuidePageView } from '../../../guide-page/guide-page';
import { injectLocalized } from '../../../i18n/localized';
import { BLOCKS_EN, BLOCKS_ES } from './catalog.pages';

/** La lista de Blocks, por grupo. */
@Component({
  selector: 'app-blocks-page',
  imports: [GuidePageView],
  template: '<app-guide-page [page]="page" />',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BlocksPage {
  protected readonly page = injectLocalized(BLOCKS_ES, BLOCKS_EN);
}
