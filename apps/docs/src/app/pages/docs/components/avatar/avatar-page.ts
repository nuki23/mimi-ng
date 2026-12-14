import { ChangeDetectionStrategy, Component } from '@angular/core';
import { DocPageView } from '../../../../doc-page/doc-page';
import { injectLocalized } from '../../../../i18n/localized';
import { AVATAR_PAGE } from './avatar.page';
import { AVATAR_PAGE_EN } from './avatar.page.en';

/** Documentación de Avatar: la configuración está en avatar.page.ts (plantilla de página). */
@Component({
  selector: 'app-avatar-page',
  imports: [DocPageView],
  template: '<app-doc-page [page]="page" />',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AvatarPage {
  protected readonly page = injectLocalized(AVATAR_PAGE, AVATAR_PAGE_EN);
}
