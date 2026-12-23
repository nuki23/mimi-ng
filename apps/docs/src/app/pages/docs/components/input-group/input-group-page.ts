import { ChangeDetectionStrategy, Component } from '@angular/core';
import { DocPageView } from '../../../../doc-page/doc-page';
import { injectLocalized } from '../../../../i18n/localized';
import { INPUT_GROUP_PAGE } from './input-group.page';
import { INPUT_GROUP_PAGE_EN } from './input-group.page.en';

/** Documentación de Input Group: la configuración está en input-group.page.ts (plantilla de página). */
@Component({
  selector: 'app-input-group-page',
  imports: [DocPageView],
  template: '<app-doc-page [page]="page" />',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InputGroupPage {
  protected readonly page = injectLocalized(INPUT_GROUP_PAGE, INPUT_GROUP_PAGE_EN);
}
