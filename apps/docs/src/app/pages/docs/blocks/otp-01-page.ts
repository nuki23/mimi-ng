import { ChangeDetectionStrategy, Component } from '@angular/core';
import { BlockDoc } from './block-doc';
import { OTP_01_BLOCK } from './otp-01.block';

/** Página del Block otp-01: solo pinta su configuración. */
@Component({
  selector: 'app-otp-01-page',
  imports: [BlockDoc],
  template: `<app-block-doc [block]="block" />`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Otp01Page {
  protected readonly block = OTP_01_BLOCK;
}
