import { ChangeDetectionStrategy, Component } from '@angular/core';
import { DocPageView } from '../../../../doc-page/doc-page';
import { injectLocalized } from '../../../../i18n/localized';
import { TOOLTIP_PAGE } from './tooltip.page';
import { TOOLTIP_PAGE_EN } from './tooltip.page.en';

/** Documentación de Tooltip: la configuración está en tooltip.page.ts (plantilla de página). */
@Component({
  selector: 'app-tooltip-page',
  imports: [DocPageView],
  template: '<app-doc-page [page]="page" />',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TooltipPage {
  protected readonly page = injectLocalized(TOOLTIP_PAGE, TOOLTIP_PAGE_EN);
}
