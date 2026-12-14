import { ChangeDetectionStrategy, Component } from '@angular/core';
import { injectLocalized } from '../../../i18n/localized';
import { BlockDoc } from './block-doc';
import { LOGIN_01_BLOCK } from './login-01.block';
import { LOGIN_01_BLOCK_EN } from './login-01.block.en';

/** Página del Block login-01 (B.2): solo pinta su configuración. */
@Component({
  selector: 'app-login-01-page',
  imports: [BlockDoc],
  template: `<app-block-doc [block]="block" />`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Login01Page {
  protected readonly block = injectLocalized(LOGIN_01_BLOCK, LOGIN_01_BLOCK_EN);
}
