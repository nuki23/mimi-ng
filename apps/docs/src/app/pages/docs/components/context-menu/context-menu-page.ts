import { ChangeDetectionStrategy, Component } from '@angular/core';
import { DocPageView } from '../../../../doc-page/doc-page';
import { injectLocalized } from '../../../../i18n/localized';
import { CONTEXT_MENU_PAGE } from './context-menu.page';
import { CONTEXT_MENU_PAGE_EN } from './context-menu.page.en';

/** Documentación de Context Menu: la configuración está en context-menu.page.ts. */
@Component({
  selector: 'app-context-menu-page',
  imports: [DocPageView],
  template: '<app-doc-page [page]="page" />',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ContextMenuPage {
  protected readonly page = injectLocalized(CONTEXT_MENU_PAGE, CONTEXT_MENU_PAGE_EN);
}
