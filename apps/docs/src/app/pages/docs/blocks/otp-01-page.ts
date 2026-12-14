import { ChangeDetectionStrategy, Component } from '@angular/core';
import { injectLocalized } from '../../../i18n/localized';
import { BlockDoc } from './block-doc';
import { OTP_01_BLOCK } from './otp-01.block';
import { OTP_01_BLOCK_EN } from './otp-01.block.en';

/** Página del Block otp-01: solo pinta su configuración. */
@Component({
  selector: 'app-otp-01-page',
  imports: [BlockDoc],
  template: `<app-block-doc [block]="block" />`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Otp01Page {
  protected readonly block = injectLocalized(OTP_01_BLOCK, OTP_01_BLOCK_EN);
}
