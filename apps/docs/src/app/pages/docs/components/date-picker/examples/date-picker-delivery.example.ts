import { ChangeDetectionStrategy, Component, input, signal } from '@angular/core';
import { type MimiDate, mimiWeekday, toMimiDate } from '@/components/ui/calendar';
import { MimiDatePicker } from '@/components/ui/date-picker';
import type { MimiSize } from '@/components/ui/utils/size';

// La demo de «Uso»: `size` y `disabled` los cambian los controles de la página.
@Component({
  selector: 'app-date-picker-delivery-example',
  imports: [MimiDatePicker],
  template: `
    <div class="flex w-full max-w-[300px] flex-col gap-1.5">
      <label for="delivery" class="text-sm font-medium">
        Fecha de entrega <span class="font-normal text-muted-foreground">· solo días hábiles</span>
      </label>
      <!-- Desde hoy y sin fines de semana. El valor es una fecha ISO: «2026-09-30». -->
      <mimi-date-picker
        id="delivery"
        locale="es"
        placeholder="Elige un día"
        [minDate]="today"
        [isDateDisabled]="weekend"
        [size]="size()"
        [disabled]="disabled()"
        [(value)]="date"
      />
      <p class="text-[13px] text-muted-foreground">Valor: {{ date() ?? 'null' }}</p>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DatePickerDeliveryExample {
  readonly size = input<MimiSize>();
  readonly disabled = input(false);
  protected readonly today = toMimiDate(new Date());
  protected readonly date = signal<MimiDate | null>(null);
  /** Sábado (6) y domingo (7) no se pueden elegir. */
  protected readonly weekend = (date: MimiDate) => mimiWeekday(date) > 5;
}
