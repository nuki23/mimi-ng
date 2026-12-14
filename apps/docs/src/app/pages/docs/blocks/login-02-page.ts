import { ChangeDetectionStrategy, Component } from '@angular/core';
import { injectLocalized } from '../../../i18n/localized';
import { BlockDoc } from './block-doc';
import { LOGIN_02_BLOCK } from './login-02.block';
import { LOGIN_02_BLOCK_EN } from './login-02.block.en';

/** Página del Block login-02 (B.3): solo pinta su configuración. */
@Component({
  selector: 'app-login-02-page',
  imports: [BlockDoc],
  template: `<app-block-doc [block]="block" />`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Login02Page {
  protected readonly block = injectLocalized(LOGIN_02_BLOCK, LOGIN_02_BLOCK_EN);
}
