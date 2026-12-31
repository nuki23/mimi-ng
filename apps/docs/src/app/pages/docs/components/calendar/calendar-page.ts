import { ChangeDetectionStrategy, Component } from '@angular/core';
import { MIMI_CALENDAR_TEXT_ES, provideMimiCalendarText } from '@/components/ui/calendar';
import { DocPageView } from '../../../../doc-page/doc-page';
import { injectLocalized } from '../../../../i18n/localized';
import { CALENDAR_PAGE } from './calendar.page';
import { CALENDAR_PAGE_EN } from './calendar.page.en';

/** Documentación de Calendar: la configuración está en calendar.page.ts (plantilla de página). */
@Component({
  selector: 'app-calendar-page',
  imports: [DocPageView],
  // Los textos del calendario están en inglés por defecto; las demos van en español (como Date
  // Picker).
  providers: [provideMimiCalendarText(MIMI_CALENDAR_TEXT_ES)],
  template: '<app-doc-page [page]="page" />',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CalendarPage {
  protected readonly page = injectLocalized(CALENDAR_PAGE, CALENDAR_PAGE_EN);
}
