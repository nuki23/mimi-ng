import { ChangeDetectionStrategy, Component } from '@angular/core';
import { injectLocalized } from '../../../i18n/localized';
import { BlockDoc } from './block-doc';
import { SIGNUP_01_BLOCK } from './signup-01.block';
import { SIGNUP_01_BLOCK_EN } from './signup-01.block.en';

/** Página del Block signup-01: solo pinta su configuración. */
@Component({
  selector: 'app-signup-01-page',
  imports: [BlockDoc],
  template: `<app-block-doc [block]="block" />`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Signup01Page {
  protected readonly block = injectLocalized(SIGNUP_01_BLOCK, SIGNUP_01_BLOCK_EN);
}
