import { ChangeDetectionStrategy, Component } from '@angular/core';
import { MimiTimePicker } from '@/components/ui/time-picker';

@Component({
  selector: 'app-time-picker-states-example',
  imports: [MimiTimePicker],
  template: `
    <div class="grid w-full max-w-2xl gap-4 sm:grid-cols-3">
      <mimi-time-picker aria-label="Deshabilitado" locale="es" value="09:00" disabled />
      <!-- Solo lectura: se lee y se enfoca, pero no abre el panel. -->
      <mimi-time-picker aria-label="Solo lectura" locale="es" value="09:00" readonly />
      <!-- Con un formulario, invalid y touched los pasa Angular (ver «Formularios»). -->
      <mimi-time-picker
        aria-label="Con error"
        locale="es"
        placeholder="Elige una hora"
        invalid
        touched
      />
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TimePickerStatesExample {}
