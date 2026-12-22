import { ChangeDetectionStrategy, Component } from '@angular/core';
import { GuidePageView } from '../../../guide-page/guide-page';
import { injectLocalized } from '../../../i18n/localized';
import { MANIFEST_EN } from './manifest.en';
import { MANIFEST_ES } from './manifest.es';

@Component({
  selector: 'app-manifest-page',
  imports: [GuidePageView],
  template: '<app-guide-page [page]="page" />',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ManifestPage {
  protected readonly page = injectLocalized(MANIFEST_ES, MANIFEST_EN);
}
