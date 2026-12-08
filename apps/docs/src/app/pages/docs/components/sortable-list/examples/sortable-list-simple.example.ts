import { ChangeDetectionStrategy, Component, input, signal } from '@angular/core';
import { MimiSortableListImports } from '@/components/ui/sortable-list';
import type { MimiSize } from '@/components/ui/utils/size';

// La demo de «Uso»: `size` y `disabled` los cambian los controles de la página.
@Component({
  selector: 'app-sortable-list-simple-example',
  imports: [MimiSortableListImports],
  template: `
    <div class="flex w-full max-w-sm flex-col gap-2">
      <span id="steps-label" class="text-sm font-medium">Pasos del lanzamiento</span>
      <mimi-sortable-list
        aria-labelledby="steps-label"
        [size]="size()"
        [disabled]="disabled()"
        [(items)]="steps"
      />
      <span class="text-xs text-muted-foreground">{{ steps().join(' → ') }}</span>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SortableListSimpleExample {
  readonly size = input<MimiSize>();
  readonly disabled = input(false);

  protected readonly steps = signal(['Diseñar', 'Construir', 'Probar', 'Publicar']);
}
