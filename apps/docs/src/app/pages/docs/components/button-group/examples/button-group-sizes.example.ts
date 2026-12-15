import { ChangeDetectionStrategy, Component } from '@angular/core';
import { MimiButton } from '@/components/ui/button';
import { MimiButtonGroup } from '@/components/ui/button-group';

@Component({
  selector: 'app-button-group-sizes-example',
  imports: [MimiButtonGroup, MimiButton],
  template: `
    <div class="flex flex-col items-center gap-4">
      @for (size of sizes; track size) {
        <div mimiButtonGroup [size]="size" [attr.aria-label]="'Páginas, tamaño ' + size">
          <button mimiBtn variant="outline">Anterior</button>
          <button mimiBtn variant="outline">Siguiente</button>
        </div>
      }
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ButtonGroupSizesExample {
  protected readonly sizes = ['sm', 'md', 'lg'] as const;
}
