import { ChangeDetectionStrategy, Component } from '@angular/core';
import { injectLocalized } from '../../../i18n/localized';
import { BlockDoc } from './block-doc';
import { TABLE_01_BLOCK } from './table-01.block';
import { TABLE_01_BLOCK_EN } from './table-01.block.en';

/** Página del Block table-01: solo pinta su configuración. */
@Component({
  selector: 'app-table-01-page',
  imports: [BlockDoc],
  template: `<app-block-doc [block]="block" />`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Table01Page {
  protected readonly block = injectLocalized(TABLE_01_BLOCK, TABLE_01_BLOCK_EN);
}
