import { ChangeDetectionStrategy, Component } from '@angular/core';
import { injectLocalized } from '../../../i18n/localized';
import { BlockDoc } from './block-doc';
import { DASHBOARD_01_BLOCK } from './dashboard-01.block';
import { DASHBOARD_01_BLOCK_EN } from './dashboard-01.block.en';

/** Página del Block dashboard-01: solo pinta su configuración. */
@Component({
  selector: 'app-dashboard-01-page',
  imports: [BlockDoc],
  template: `<app-block-doc [block]="block" />`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Dashboard01Page {
  protected readonly block = injectLocalized(DASHBOARD_01_BLOCK, DASHBOARD_01_BLOCK_EN);
}
