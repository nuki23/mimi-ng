import { ChangeDetectionStrategy, Component } from '@angular/core';
import { DocPageView } from '../../../../doc-page/doc-page';
import { injectLocalized } from '../../../../i18n/localized';
import { TABS_PAGE } from './tabs.page';
import { TABS_PAGE_EN } from './tabs.page.en';

/** Documentación de Tabs: la configuración está en tabs.page.ts (plantilla de página). */
@Component({
  selector: 'app-tabs-page',
  imports: [DocPageView],
  template: '<app-doc-page [page]="page" />',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TabsPage {
  protected readonly page = injectLocalized(TABS_PAGE, TABS_PAGE_EN);
}
