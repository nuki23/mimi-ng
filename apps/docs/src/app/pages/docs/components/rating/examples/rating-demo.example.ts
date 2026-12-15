import { ChangeDetectionStrategy, Component, input, signal } from '@angular/core';
import { MimiRating } from '@/components/ui/rating';
import type { MimiSize } from '@/components/ui/utils/size';

// La demo de «Uso»: `size` y `disabled` los cambian los controles de la página.
@Component({
  selector: 'app-rating-demo-example',
  imports: [MimiRating],
  template: `
    <div class="flex flex-col items-start gap-2">
      <span id="rating-demo-label" class="text-sm font-medium">¿Qué te pareció el curso?</span>
      <mimi-rating
        aria-labelledby="rating-demo-label"
        [size]="size()"
        [disabled]="disabled()"
        [(value)]="stars"
      />
      <p class="text-[13px] text-muted-foreground">Valor: {{ stars() ?? 'null' }}</p>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RatingDemoExample {
  readonly size = input<MimiSize>();
  readonly disabled = input(false);
  protected readonly stars = signal<number | null>(4);
}
