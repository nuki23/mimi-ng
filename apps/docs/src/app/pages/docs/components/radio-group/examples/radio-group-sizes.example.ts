import { ChangeDetectionStrategy, Component } from '@angular/core';
import { MimiRadioGroupImports } from '@/components/ui/radio-group';

@Component({
  selector: 'app-radio-group-sizes-example',
  imports: [MimiRadioGroupImports],
  template: `
    <div class="grid gap-6 sm:grid-cols-3">
      @for (size of sizes; track size) {
        <mimi-radio-group [size]="size" [aria-label]="'Frecuencia, tamaño ' + size" value="week">
          <mimi-radio-group-item value="day">Diario</mimi-radio-group-item>
          <mimi-radio-group-item value="week">Semanal</mimi-radio-group-item>
          <mimi-radio-group-item value="month">Mensual</mimi-radio-group-item>
        </mimi-radio-group>
      }
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RadioGroupSizesExample {
  protected readonly sizes = ['sm', 'md', 'lg'] as const;
}
