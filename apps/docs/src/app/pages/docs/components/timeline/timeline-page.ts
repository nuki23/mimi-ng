import { ChangeDetectionStrategy, Component } from '@angular/core';
import { MIMI_TIMELINE_TEXT_ES, provideMimiTimelineText } from '@/components/ui/timeline';
import { DocPageView } from '../../../../doc-page/doc-page';
import { injectLocalized } from '../../../../i18n/localized';
import { TIMELINE_PAGE } from './timeline.page';
import { TIMELINE_PAGE_EN } from './timeline.page.en';

/** Documentación de Timeline: la configuración está en timeline.page.ts (plantilla de página). */
@Component({
  selector: 'app-timeline-page',
  imports: [DocPageView],
  // Los textos de Timeline están en inglés por defecto; las demos van en español (como Rating).
  providers: [provideMimiTimelineText(MIMI_TIMELINE_TEXT_ES)],
  template: '<app-doc-page [page]="page" />',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TimelinePage {
  protected readonly page = injectLocalized(TIMELINE_PAGE, TIMELINE_PAGE_EN);
}
