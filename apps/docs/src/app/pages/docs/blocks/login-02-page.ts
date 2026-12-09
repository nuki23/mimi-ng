import { ChangeDetectionStrategy, Component } from '@angular/core';
import { BlockDoc } from './block-doc';
import { LOGIN_02_BLOCK } from './login-02.block';

/** Página del Block login-02 (B.3): solo pinta su configuración. */
@Component({
  selector: 'app-login-02-page',
  imports: [BlockDoc],
  template: `<app-block-doc [block]="block" />`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Login02Page {
  protected readonly block = LOGIN_02_BLOCK;
}
