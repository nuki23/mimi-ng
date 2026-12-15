import { ChangeDetectionStrategy, Component } from '@angular/core';
import { MimiRating } from '@/components/ui/rating';

@Component({
  selector: 'app-rating-sizes-example',
  imports: [MimiRating],
  template: `
    <div class="flex flex-col items-start gap-3">
      <mimi-rating size="sm" aria-label="Valoración (sm)" [value]="3" />
      <mimi-rating aria-label="Valoración (md)" [value]="3" />
      <mimi-rating size="lg" aria-label="Valoración (lg)" [value]="3" />
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RatingSizesExample {}
