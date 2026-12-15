import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { type MimiTime, MimiTimePicker } from '@/components/ui/time-picker';

@Component({
  selector: 'app-time-picker-phone-example',
  imports: [MimiTimePicker],
  template: `
    <div class="w-full max-w-[300px]">
      <!-- Debajo de 640 px se abre así solo; aquí la hoja se pide siempre. -->
      <mimi-time-picker
        aria-label="Recordatorio"
        locale="es"
        presentation="sheet"
        placeholder="Elige una hora"
        [(value)]="time"
      />
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TimePickerPhoneExample {
  protected readonly time = signal<MimiTime | null>(null);
}
