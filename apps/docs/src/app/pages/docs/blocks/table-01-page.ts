import { ChangeDetectionStrategy, Component } from '@angular/core';
import { BlockDoc } from './block-doc';
import { TABLE_01_BLOCK } from './table-01.block';

/** Página del Block table-01: solo pinta su configuración. */
@Component({
  selector: 'app-table-01-page',
  imports: [BlockDoc],
  template: `<app-block-doc [block]="block" />`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Table01Page {
  protected readonly block = TABLE_01_BLOCK;
}
