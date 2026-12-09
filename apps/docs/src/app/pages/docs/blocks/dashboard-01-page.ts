import { ChangeDetectionStrategy, Component } from '@angular/core';
import { BlockDoc } from './block-doc';
import { DASHBOARD_01_BLOCK } from './dashboard-01.block';

/** Página del Block dashboard-01: solo pinta su configuración. */
@Component({
  selector: 'app-dashboard-01-page',
  imports: [BlockDoc],
  template: `<app-block-doc [block]="block" />`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Dashboard01Page {
  protected readonly block = DASHBOARD_01_BLOCK;
}
