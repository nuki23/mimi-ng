import { ChangeDetectionStrategy, Component } from '@angular/core';
import { BlockDoc } from './block-doc';
import { PRICING_01_BLOCK } from './pricing-01.block';

/** Página del Block pricing-01 (B.7): solo pinta su configuración. */
@Component({
  selector: 'app-pricing-01-page',
  imports: [BlockDoc],
  template: `<app-block-doc [block]="block" />`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Pricing01Page {
  protected readonly block = PRICING_01_BLOCK;
}
