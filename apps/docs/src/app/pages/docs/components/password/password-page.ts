import { ChangeDetectionStrategy, Component } from '@angular/core';
import { MIMI_PASSWORD_TEXT_ES, provideMimiPasswordText } from '@/components/ui/password';
import { DocPageView } from '../../../../doc-page/doc-page';
import { injectLocalized } from '../../../../i18n/localized';
import { PASSWORD_PAGE } from './password.page';
import { PASSWORD_PAGE_EN } from './password.page.en';

/** Documentación de Password: la configuración está en password.page.ts (plantilla de página). */
@Component({
  selector: 'app-password-page',
  imports: [DocPageView],
  // Los textos de Password están en inglés por defecto; este sitio usa el español. Aquí y no en
  // app.config.ts, para no sumar nada al JS inicial.
  providers: [provideMimiPasswordText(MIMI_PASSWORD_TEXT_ES)],
  template: '<app-doc-page [page]="page" />',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PasswordPage {
  protected readonly page = injectLocalized(PASSWORD_PAGE, PASSWORD_PAGE_EN);
}
