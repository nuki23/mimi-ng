import { ChangeDetectionStrategy, Component } from '@angular/core';
import { DocPageView } from '../../../../doc-page/doc-page';
import { injectLocalized } from '../../../../i18n/localized';
import { CHECKBOX_PAGE } from './checkbox.page';
import { CHECKBOX_PAGE_EN } from './checkbox.page.en';

/** Documentación de Checkbox: la configuración está en checkbox.page.ts (plantilla de página). */
@Component({
  selector: 'app-checkbox-page',
  imports: [DocPageView],
  template: '<app-doc-page [page]="page" />',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CheckboxPage {
  protected readonly page = injectLocalized(CHECKBOX_PAGE, CHECKBOX_PAGE_EN);
}
