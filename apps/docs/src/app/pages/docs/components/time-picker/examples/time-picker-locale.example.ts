import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { type MimiTime, MimiTimePicker } from '@/components/ui/time-picker';

@Component({
  selector: 'app-time-picker-locale-example',
  imports: [MimiTimePicker],
  template: `
    <div class="grid w-full max-w-xl gap-4 sm:grid-cols-2">
      <div class="flex flex-col gap-1.5">
        <!-- En inglés de EE. UU., 12 horas: una tercera columna con AM y PM. -->
        <span id="pickup-label" class="text-sm font-medium">Pickup (en-US)</span>
        <mimi-time-picker aria-labelledby="pickup-label" locale="en-US" [(value)]="pickup" />
      </div>
      <div class="flex flex-col gap-1.5">
        <!-- hourCycle fija el formato, sea cual sea el idioma. -->
        <span id="shift-label" class="text-sm font-medium">Turno (12 horas)</span>
        <mimi-time-picker
          aria-labelledby="shift-label"
          locale="es"
          hourCycle="12"
          minuteStep="30"
          [(value)]="shift"
        />
      </div>
      <p class="text-[13px] text-muted-foreground sm:col-span-2">
        El valor no cambia de formato: {{ pickup() }} y {{ shift() }}.
      </p>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TimePickerLocaleExample {
  protected readonly pickup = signal<MimiTime | null>('16:45');
  protected readonly shift = signal<MimiTime | null>('22:00');
}
