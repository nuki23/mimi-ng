import { ChangeDetectionStrategy, Component, input, signal } from '@angular/core';
import { type MimiTime, MimiTimePicker } from '@/components/ui/time-picker';
import type { MimiSize } from '@/components/ui/utils/size';

// La demo de «Uso»: `size` y `disabled` los cambian los controles de la página.
@Component({
  selector: 'app-time-picker-demo-example',
  imports: [MimiTimePicker],
  template: `
    <div class="flex w-full max-w-[300px] flex-col gap-1.5">
      <label for="appointment" class="text-sm font-medium">
        Hora de la cita <span class="font-normal text-muted-foreground">· de 9:00 a 18:00</span>
      </label>
      <!-- Cada 15 minutos, en horario de atención. El valor es «HH:mm» en 24 horas. -->
      <mimi-time-picker
        id="appointment"
        locale="es"
        placeholder="Elige una hora"
        minTime="09:00"
        maxTime="18:00"
        minuteStep="15"
        [size]="size()"
        [disabled]="disabled()"
        [(value)]="time"
      />
      <p class="text-[13px] text-muted-foreground">Valor: {{ time() ?? 'null' }}</p>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TimePickerDemoExample {
  readonly size = input<MimiSize>();
  readonly disabled = input(false);
  protected readonly time = signal<MimiTime | null>(null);
}
