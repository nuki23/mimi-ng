import { ChangeDetectionStrategy, Component } from '@angular/core';
import { MimiRating } from '@/components/ui/rating';

@Component({
  selector: 'app-rating-average-example',
  imports: [MimiRating],
  template: `
    <ul class="flex w-full max-w-sm flex-col divide-y rounded-card border">
      @for (product of products; track product.name) {
        <li class="flex items-center justify-between gap-3 p-3">
          <span class="text-sm font-medium">{{ product.name }}</span>
          <span class="flex items-center gap-2">
            <!-- Solo lectura: una imagen con el promedio («4,5 de 5 estrellas»). -->
            <mimi-rating readonly size="sm" aria-label="Promedio" [value]="product.average" />
            <span class="text-[13px] text-muted-foreground tabular-nums">
              {{ product.average.toLocaleString('es') }} ({{ product.reviews }})
            </span>
          </span>
        </li>
      }
    </ul>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RatingAverageExample {
  protected readonly products = [
    { name: 'Teclado mecánico', average: 4.5, reviews: 128 },
    { name: 'Monitor de 27"', average: 3.8, reviews: 41 },
    { name: 'Ratón inalámbrico', average: 2.2, reviews: 9 },
  ];
}
