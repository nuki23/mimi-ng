import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { MimiButton } from '@/components/ui/button';
import { MimiPopoverImports } from '@/components/ui/popover';
import type { MimiPopoverAlign, MimiPopoverSide } from '@/components/ui/popover';
import type { MimiSize } from '@/components/ui/utils/size';

// La demo de «Uso»: `side`, `align` y `size` los cambian los controles de la página.
@Component({
  selector: 'app-popover-basic-example',
  imports: [MimiPopoverImports, MimiButton],
  template: `
    <mimi-popover [side]="side()" [align]="align()" [size]="size()">
      <button mimiBtn variant="outline" mimiPopoverTrigger>Abrir</button>
      <ng-template mimiPopoverContent>
        <div class="flex flex-col gap-0.5">
          <h4 mimiPopoverTitle>Hola</h4>
          <p mimiPopoverDescription>Se cierra con Escape, con un clic fuera o con el botón.</p>
        </div>
        <button mimiBtn size="sm" mimiPopoverClose>Entendido</button>
      </ng-template>
    </mimi-popover>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PopoverBasicExample {
  readonly side = input<MimiPopoverSide>('bottom');
  readonly align = input<MimiPopoverAlign>('center');
  readonly size = input<MimiSize>();
}
