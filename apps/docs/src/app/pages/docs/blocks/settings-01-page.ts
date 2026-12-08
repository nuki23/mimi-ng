import { ChangeDetectionStrategy, Component } from '@angular/core';
import { BlockDoc } from './block-doc';
import { SETTINGS_01_BLOCK } from './settings-01.block';

/** Página del Block settings-01: solo pinta su configuración. */
@Component({
  selector: 'app-settings-01-page',
  imports: [BlockDoc],
  template: `<app-block-doc [block]="block" />`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Settings01Page {
  protected readonly block = SETTINGS_01_BLOCK;
}
