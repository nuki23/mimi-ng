import { ChangeDetectionStrategy, Component } from '@angular/core';
import { injectLocalized } from '../../../i18n/localized';
import { BlockDoc } from './block-doc';
import { KANBAN_01_BLOCK } from './kanban-01.block';
import { KANBAN_01_BLOCK_EN } from './kanban-01.block.en';

/** Página del Block kanban-01: solo pinta su configuración. */
@Component({
  selector: 'app-kanban-01-page',
  imports: [BlockDoc],
  template: `<app-block-doc [block]="block" />`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Kanban01Page {
  protected readonly block = injectLocalized(KANBAN_01_BLOCK, KANBAN_01_BLOCK_EN);
}
