import { ChangeDetectionStrategy, Component } from '@angular/core';
import { GuidePageView } from '../../../guide-page/guide-page';
import { COMPATIBILITY_ES } from './compatibility.es';

@Component({
  selector: 'app-compatibility-page',
  imports: [GuidePageView],
  template: '<app-guide-page [page]="page" />',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CompatibilityPage {
  protected readonly page = COMPATIBILITY_ES;
}
