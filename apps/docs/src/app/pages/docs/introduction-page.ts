import { ChangeDetectionStrategy, Component } from '@angular/core';
import { GuidePageView } from '../../guide-page/guide-page';
import { injectLocalized } from '../../i18n/localized';
import { INTRODUCTION_EN } from './guides/introduction.en';
import { INTRODUCTION_ES } from './guides/introduction.es';

export { INTRODUCTION_COMPONENTS } from './guides/introduction-components';

/** Introducción, con la plantilla nueva de guía (1.0-20). Textos en `guides/introduction.es.ts`. */
@Component({
  selector: 'app-introduction-page',
  imports: [GuidePageView],
  template: '<app-guide-page [page]="page" />',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class IntroductionPage {
  protected readonly page = injectLocalized(INTRODUCTION_ES, INTRODUCTION_EN);
}
