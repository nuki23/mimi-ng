import { ChangeDetectionStrategy, Component } from '@angular/core';
import { DocPageView } from '../../../../doc-page/doc-page';
import { injectLocalized } from '../../../../i18n/localized';
import { SKELETON_PAGE } from './skeleton.page';
import { SKELETON_PAGE_EN } from './skeleton.page.en';

/** Documentación de Skeleton: la configuración está en skeleton.page.ts (plantilla de página). */
@Component({
  selector: 'app-skeleton-page',
  imports: [DocPageView],
  template: '<app-doc-page [page]="page" />',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SkeletonPage {
  protected readonly page = injectLocalized(SKELETON_PAGE, SKELETON_PAGE_EN);
}
