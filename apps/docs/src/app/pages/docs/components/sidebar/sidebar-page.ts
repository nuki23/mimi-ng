import { ChangeDetectionStrategy, Component } from '@angular/core';
import { MIMI_SIDEBAR_TEXT_ES, provideMimiSidebarText } from '@/components/ui/sidebar';
import { DocPageView } from '../../../../doc-page/doc-page';
import { injectLocalized } from '../../../../i18n/localized';
import { SIDEBAR_PAGE } from './sidebar.page';
import { SIDEBAR_PAGE_EN } from './sidebar.page.en';

/** Documentación de Sidebar: la configuración está en sidebar.page.ts. */
@Component({
  selector: 'app-sidebar-page',
  imports: [DocPageView],
  // Los textos están en inglés por defecto; las demos van en español (como Rating).
  providers: [provideMimiSidebarText(MIMI_SIDEBAR_TEXT_ES)],
  template: '<app-doc-page [page]="page" />',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SidebarPage {
  protected readonly page = injectLocalized(SIDEBAR_PAGE, SIDEBAR_PAGE_EN);
}
