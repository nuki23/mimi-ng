import { ChangeDetectionStrategy, Component } from '@angular/core';
import { MimiRating } from '@/components/ui/rating';

@Component({
  selector: 'app-rating-states-example',
  imports: [MimiRating],
  template: `
    <div class="grid gap-4 sm:grid-cols-3">
      <div class="flex flex-col gap-1.5">
        <span class="text-[13px] text-muted-foreground">Deshabilitado</span>
        <mimi-rating aria-label="Deshabilitado" [value]="2" disabled />
      </div>
      <div class="flex flex-col gap-1.5">
        <span class="text-[13px] text-muted-foreground">Diez estrellas</span>
        <mimi-rating aria-label="De 1 a 10" max="10" size="sm" [value]="7" />
      </div>
      <div class="flex flex-col gap-1.5">
        <!-- Con un formulario, invalid y touched los pasa Angular (ver «Formularios»). -->
        <span class="text-[13px] text-muted-foreground">Con error</span>
        <mimi-rating aria-label="Con error" invalid touched />
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RatingStatesExample {}
