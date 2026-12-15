import { ChangeDetectionStrategy, Component } from '@angular/core';
import { MIMI_TIME_PICKER_TEXT_ES, provideMimiTimePickerText } from '@/components/ui/time-picker';
import { DocPageView } from '../../../../doc-page/doc-page';
import { injectLocalized } from '../../../../i18n/localized';
import { TIME_PICKER_PAGE } from './time-picker.page';
import { TIME_PICKER_PAGE_EN } from './time-picker.page.en';

/** Documentación de Time Picker: la configuración está en time-picker.page.ts (plantilla de página). */
@Component({
  selector: 'app-time-picker-page',
  imports: [DocPageView],
  // Los textos del panel están en inglés por defecto; este sitio usa el español (como Date Picker).
  providers: [provideMimiTimePickerText(MIMI_TIME_PICKER_TEXT_ES)],
  template: '<app-doc-page [page]="page" />',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TimePickerPage {
  protected readonly page = injectLocalized(TIME_PICKER_PAGE, TIME_PICKER_PAGE_EN);
}
