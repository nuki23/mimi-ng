import { ChangeDetectionStrategy, Component } from '@angular/core';
import { MimiTimePicker } from '@/components/ui/time-picker';

@Component({
  selector: 'app-time-picker-sizes-example',
  imports: [MimiTimePicker],
  template: `
    <div class="flex w-64 max-w-full flex-col gap-3">
      <mimi-time-picker size="sm" aria-label="Alarma (sm)" locale="es" value="07:30" />
      <mimi-time-picker aria-label="Alarma (md)" locale="es" value="07:30" />
      <mimi-time-picker size="lg" aria-label="Alarma (lg)" locale="es" value="07:30" />
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TimePickerSizesExample {}
