import { ChangeDetectionStrategy, Component } from '@angular/core';
import { DocPageView } from '../../../../doc-page/doc-page';
import { injectLocalized } from '../../../../i18n/localized';
import { TEXTAREA_PAGE } from './textarea.page';
import { TEXTAREA_PAGE_EN } from './textarea.page.en';

/** Documentación de Textarea: la configuración está en textarea.page.ts (plantilla de página). */
@Component({
  selector: 'app-textarea-page',
  imports: [DocPageView],
  template: '<app-doc-page [page]="page" />',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TextareaPage {
  protected readonly page = injectLocalized(TEXTAREA_PAGE, TEXTAREA_PAGE_EN);
}
