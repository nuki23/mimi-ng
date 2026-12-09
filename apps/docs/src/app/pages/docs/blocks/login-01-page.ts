import { ChangeDetectionStrategy, Component } from '@angular/core';
import { BlockDoc } from './block-doc';
import { LOGIN_01_BLOCK } from './login-01.block';

/** Página del Block login-01 (B.2): solo pinta su configuración. */
@Component({
  selector: 'app-login-01-page',
  imports: [BlockDoc],
  template: `<app-block-doc [block]="block" />`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Login01Page {
  protected readonly block = LOGIN_01_BLOCK;
}
