import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { MimiButton } from '@/components/ui/button';
import { MimiTooltip, type MimiTooltipAlign, type MimiTooltipSide } from '@/components/ui/tooltip';
import type { MimiSize } from '@/components/ui/utils/size';

// La demo de «Uso»: el lado, la alineación y el tamaño los cambian los controles de la página.
@Component({
  selector: 'app-tooltip-basic-example',
  imports: [MimiTooltip, MimiButton],
  template: `
    <button
      mimiBtn
      variant="outline"
      mimiTooltip="Guarda los cambios del borrador"
      [mimiTooltipSide]="mimiTooltipSide()"
      [mimiTooltipAlign]="mimiTooltipAlign()"
      [mimiTooltipSize]="mimiTooltipSize()"
    >
      Guardar
    </button>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TooltipBasicExample {
  readonly mimiTooltipSide = input<MimiTooltipSide>('top');
  readonly mimiTooltipAlign = input<MimiTooltipAlign>('center');
  readonly mimiTooltipSize = input<MimiSize>();
}
