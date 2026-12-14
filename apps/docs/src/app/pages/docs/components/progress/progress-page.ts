import { ChangeDetectionStrategy, Component } from '@angular/core';
import { DocPageView } from '../../../../doc-page/doc-page';
import { injectLocalized } from '../../../../i18n/localized';
import { PROGRESS_PAGE } from './progress.page';
import { PROGRESS_PAGE_EN } from './progress.page.en';

/** Documentación de Progress: la configuración está en progress.page.ts (plantilla de página). */
@Component({
  selector: 'app-progress-page',
  imports: [DocPageView],
  template: '<app-doc-page [page]="page" />',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProgressPage {
  protected readonly page = injectLocalized(PROGRESS_PAGE, PROGRESS_PAGE_EN);
}
