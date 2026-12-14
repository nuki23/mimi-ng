import { ChangeDetectionStrategy, Component } from '@angular/core';
import { injectLocalized } from '../../../i18n/localized';
import { BlockDoc } from './block-doc';
import { SETTINGS_01_BLOCK } from './settings-01.block';
import { SETTINGS_01_BLOCK_EN } from './settings-01.block.en';

/** Página del Block settings-01: solo pinta su configuración. */
@Component({
  selector: 'app-settings-01-page',
  imports: [BlockDoc],
  template: `<app-block-doc [block]="block" />`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Settings01Page {
  protected readonly block = injectLocalized(SETTINGS_01_BLOCK, SETTINGS_01_BLOCK_EN);
}
