import { ChangeDetectionStrategy, Component } from '@angular/core';
import { DocPageView } from '../../../../doc-page/doc-page';
import { injectLocalized } from '../../../../i18n/localized';
import { TIME_PICKER_PAGE } from './time-picker.page';
import { TIME_PICKER_PAGE_EN } from './time-picker.page.en';

/** Documentación de Time Picker: la configuración está en time-picker.page.ts (plantilla de página). */
@Component({
  selector: 'app-time-picker-page',
  imports: [DocPageView],
  template: '<app-doc-page [page]="page" />',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TimePickerPage {
  protected readonly page = injectLocalized(TIME_PICKER_PAGE, TIME_PICKER_PAGE_EN);
}
