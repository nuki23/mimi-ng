import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { MimiPagination } from '@/components/ui/pagination';

@Component({
  selector: 'app-pagination-sizes-example',
  imports: [MimiPagination],
  template: `
    <div class="flex flex-col items-center gap-6">
      <!-- sm: 32px de alto, botones de 24px; no pasa de una fila de tabla (el pie de Data Table). -->
      <mimi-pagination aria-label="Paginación pequeña" size="sm" [(page)]="page" [total]="240" />
      <!-- md (por defecto): 44px de alto (el de Button e Input), botones de 34px. -->
      <mimi-pagination
        aria-label="Paginación del tamaño normal"
        size="md"
        [(page)]="page"
        [total]="240"
      />
      <!-- lg: 52px de alto, botones de 40px. -->
      <mimi-pagination aria-label="Paginación grande" size="lg" [(page)]="page" [total]="240" />
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PaginationSizesExample {
  protected readonly page = signal(3);
}
